from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from typing import List, Optional
import time
from rapidfuzz import fuzz
import numpy as np
from sklearn.ensemble import IsolationForest

from app.services.ocr_service import (
    extract_text_from_bytes,
    deterministic_extract,
    optional_ollama_enhance,
)

app = FastAPI(title="InvoiceAI Python AI & OCR Service", version="1.0.0")


class DuplicateCheckRequest(BaseModel):
    invoice_number: str
    vendor_name: str
    total_amount: float
    existing_invoices: List[dict]


class AnomalyRequest(BaseModel):
    amounts: List[float]


@app.get("/health")
def health():
    return {"status": "ok", "service": "invoiceai-ai-service"}


@app.post("/extract")
async def extract_invoice(file: UploadFile = File(...), use_ollama: bool = False):
    start = time.time()
    content = await file.read()
    raw_text = extract_text_from_bytes(content, file.filename or "document.pdf")
    result = deterministic_extract(raw_text)
    summary: Optional[str] = None
    if use_ollama and raw_text.strip():
        summary = await optional_ollama_enhance(raw_text)

    elapsed_ms = int((time.time() - start) * 1000)
    return {
        "ocrEngine": "tesseract",
        "rawText": raw_text[:4000],
        "extracted": result["extracted"],
        "fieldConfidences": result["confidences"],
        "overallConfidence": result["overallConfidence"],
        "aiSummary": summary,
        "processingTimeMs": elapsed_ms,
    }


@app.post("/duplicates/check")
def check_duplicates(req: DuplicateCheckRequest):
    matches = []
    for inv in req.existing_invoices:
        num_score = fuzz.ratio(req.invoice_number.lower(), str(inv.get("invoiceNumber", "")).lower()) / 100.0
        vendor_score = fuzz.token_sort_ratio(req.vendor_name.lower(), str(inv.get("vendorName", "")).lower()) / 100.0
        amt_diff = abs(req.total_amount - float(inv.get("totalAmount", 0)))
        amt_score = 1.0 if amt_diff < 1.0 else max(0.0, 1.0 - (amt_diff / max(req.total_amount, 1.0)))
        combined = round((num_score * 0.45) + (vendor_score * 0.30) + (amt_score * 0.25), 3)
        if combined >= 0.75:
            matches.append({
                "matchedInvoiceId": inv.get("id"),
                "matchedInvoiceNumber": inv.get("invoiceNumber"),
                "similarityScore": combined,
            })
    return {"matches": sorted(matches, key=lambda x: x["similarityScore"], reverse=True)}


@app.post("/insights/anomalies")
def detect_anomalies(req: AnomalyRequest):
    if len(req.amounts) < 4:
        return {"anomalies": [], "note": "Need at least 4 data points for IsolationForest"}
    arr = np.array(req.amounts).reshape(-1, 1)
    model = IsolationForest(contamination=0.15, random_state=42)
    preds = model.fit_predict(arr)
    anomalies = [{"index": i, "amount": req.amounts[i]} for i, p in enumerate(preds) if p == -1]
    return {"anomalies": anomalies}
