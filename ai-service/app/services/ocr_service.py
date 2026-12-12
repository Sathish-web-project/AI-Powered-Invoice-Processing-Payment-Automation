import io
import re
import time
import os
from typing import Dict, Any, Optional
from PIL import Image, ImageOps
import pytesseract
import httpx

try:
    import fitz  # PyMuPDF
except ImportError:
    fitz = None


def extract_text_from_bytes(file_bytes: bytes, filename: str) -> str:
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf" and fitz is not None:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        text_parts = [page.get_text("text") for page in doc]
        combined = "\n".join(text_parts).strip()
        if combined:
            return combined
        # Fallback to OCR on first page if scanned PDF
        pix = doc[0].get_pixmap(dpi=200)
        img = Image.open(io.BytesIO(pix.tobytes("png")))
        return pytesseract.image_to_string(ImageOps.grayscale(img))
    else:
        img = Image.open(io.BytesIO(file_bytes))
        gray = ImageOps.grayscale(img)
        return pytesseract.image_to_string(gray)


def deterministic_extract(raw_text: str) -> Dict[str, Any]:
    inv_match = re.search(r"(?:Invoice\s*(?:No|Number|#)[:\s]*)([A-Z0-9\-/]+)", raw_text, re.I)
    gstin_match = re.search(r"\b([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1})\b", raw_text)
    po_match = re.search(r"(?:PO\s*(?:No|Number|#)[:\s]*)([A-Z0-9\-/]+)", raw_text, re.I)
    total_match = re.search(r"(?:Total\s*(?:Amount)?[:\s₹$]*)([0-9,]+\.?[0-9]{0,2})", raw_text, re.I)
    date_match = re.search(r"(\d{4}-\d{2}-\d{2}|\d{2}/\d{2}/\d{4})", raw_text)

    extracted = {
        "invoiceNumber": inv_match.group(1) if inv_match else None,
        "supplierGstin": gstin_match.group(1) if gstin_match else None,
        "poNumber": po_match.group(1) if po_match else None,
        "totalAmount": float(total_match.group(1).replace(",", "")) if total_match else 0.0,
        "invoiceDate": date_match.group(1) if date_match else None,
        "currency": "INR",
    }

    confidences = {
        "invoiceNumber": 0.94 if extracted["invoiceNumber"] else 0.25,
        "supplierGstin": 0.96 if extracted["supplierGstin"] else 0.30,
        "poNumber": 0.90 if extracted["poNumber"] else 0.40,
        "totalAmount": 0.92 if extracted["totalAmount"] > 0 else 0.20,
        "invoiceDate": 0.88 if extracted["invoiceDate"] else 0.30,
    }
    overall = round(sum(confidences.values()) / len(confidences), 3)
    return {"extracted": extracted, "confidences": confidences, "overallConfidence": overall}


async def optional_ollama_enhance(raw_text: str, model: str = "llama3.2") -> Optional[str]:
    ollama_url = os.getenv("OLLAMA_URL", "http://localhost:11434")
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.post(
                f"{ollama_url}/api/generate",
                json={
                    "model": model,
                    "prompt": f"Summarize this invoice in 2 concise sentences:\n{raw_text[:1500]}",
                    "stream": False,
                },
            )
            if resp.status_code == 200:
                return resp.json().get("response")
    except Exception:
        return None
    return None
