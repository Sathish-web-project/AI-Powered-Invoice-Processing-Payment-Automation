import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../ai-service')))

from app.services.ocr_service import deterministic_extract


def test_deterministic_extract_parses_invoice_fields():
    sample_text = """
    TAX INVOICE
    Invoice Number: INV-2026-1001
    GSTIN: 27AABCA1234B1Z5
    PO Number: PO-2026-041
    Date: 2026-12-01
    Total Amount: ₹1,00,300.00
    """
    result = deterministic_extract(sample_text)
    assert result["extracted"]["invoiceNumber"] == "INV-2026-1001"
    assert result["extracted"]["supplierGstin"] == "27AABCA1234B1Z5"
    assert result["extracted"]["poNumber"] == "PO-2026-041"
    assert result["extracted"]["totalAmount"] == 100300.0
    assert result["overallConfidence"] > 0.8
