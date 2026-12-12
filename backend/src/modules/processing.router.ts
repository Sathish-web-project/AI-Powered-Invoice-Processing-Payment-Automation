import { Router } from 'express';
import { Decimal } from 'decimal.js';
import { prisma } from '../config/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { recordAuditLog } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

// AI Processing Center
router.get('/ai-processing', async (req, res, next) => {
  try {
    const extractions = await prisma.aIExtraction.findMany({
      where: { invoice: { organizationId: req.user!.organizationId } },
      include: { invoice: { select: { id: true, invoiceNumber: true, status: true, totalAmount: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'AI extractions retrieved', extractions);
  } catch (err) {
    next(err);
  }
});

// Rule-based Validation Engine (Decimal-safe)
router.post('/validation/:invoiceId/run', async (req, res, next) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: req.params.invoiceId, organizationId: req.user!.organizationId },
      include: { vendor: true, items: true },
    });
    if (!invoice) return sendError(res, 'Invoice not found', 404);

    const rules: Array<{ ruleCode: string; ruleName: string; status: string; message: string; suggestion?: string }> = [];

    rules.push({
      ruleCode: 'INV_NUM_REQUIRED',
      ruleName: 'Invoice Number Present',
      status: invoice.invoiceNumber ? 'PASSED' : 'FAILED',
      message: invoice.invoiceNumber ? `Invoice number ${invoice.invoiceNumber} verified` : 'Missing invoice number',
    });

    rules.push({
      ruleCode: 'VENDOR_EXISTS',
      ruleName: 'Vendor Linked',
      status: invoice.vendorId ? 'PASSED' : 'WARNING',
      message: invoice.vendor ? `Matched vendor ${invoice.vendor.name}` : 'Vendor not linked yet',
      suggestion: invoice.vendorId ? undefined : 'Link a verified vendor from Vendors directory',
    });

    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    const gstinValid = invoice.vendor?.gstin ? gstinRegex.test(invoice.vendor.gstin) : false;
    rules.push({
      ruleCode: 'GSTIN_FORMAT',
      ruleName: 'Supplier GSTIN Format',
      status: gstinValid ? 'PASSED' : 'WARNING',
      message: gstinValid ? `Valid GSTIN ${invoice.vendor?.gstin}` : 'GSTIN missing or invalid format',
    });

    let calcSubtotal = new Decimal(0);
    let calcTax = new Decimal(0);
    for (const item of invoice.items) {
      const lineSub = new Decimal(item.quantity.toString()).times(item.unitPrice.toString());
      const lineTax = lineSub.times(item.taxRate.toString()).dividedBy(100);
      calcSubtotal = calcSubtotal.plus(lineSub);
      calcTax = calcTax.plus(lineTax);
    }

    const totalDiff = calcSubtotal.plus(calcTax).minus(invoice.totalAmount.toString()).abs();
    const mathValid = invoice.items.length === 0 || totalDiff.lessThanOrEqualTo(0.05);
    rules.push({
      ruleCode: 'TOTAL_ARITHMETIC',
      ruleName: 'Decimal-Safe Total Verification',
      status: mathValid ? 'PASSED' : 'FAILED',
      message: mathValid
        ? 'Line items, tax, and total match within ₹0.05'
        : `Calculated total differs by ₹${totalDiff.toFixed(2)}`,
    });

    await prisma.validationResult.deleteMany({ where: { invoiceId: invoice.id } });
    await prisma.validationResult.createMany({
      data: rules.map((r) => ({ invoiceId: invoice.id, ...r })),
    });

    const hasFailure = rules.some((r) => r.status === 'FAILED');
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: hasFailure ? 'NEEDS_REVIEW' : 'VALIDATED' },
    });

    return sendSuccess(res, 'Validation completed', { invoiceId: invoice.id, rules, passed: !hasFailure });
  } catch (err) {
    next(err);
  }
});

router.get('/validation', async (req, res, next) => {
  try {
    const results = await prisma.validationResult.findMany({
      where: { invoice: { organizationId: req.user!.organizationId } },
      include: { invoice: { select: { id: true, invoiceNumber: true, status: true } } },
      orderBy: { checkedAt: 'desc' },
      take: 100,
    });
    return sendSuccess(res, 'Validation results retrieved', results);
  } catch (err) {
    next(err);
  }
});

// Duplicate Detection
router.get('/duplicates', async (req, res, next) => {
  try {
    const checks = await prisma.duplicateCheck.findMany({
      where: { sourceInvoice: { organizationId: req.user!.organizationId } },
      include: {
        sourceInvoice: { select: { id: true, invoiceNumber: true, totalAmount: true, invoiceDate: true } },
        matchedInvoice: { select: { id: true, invoiceNumber: true, totalAmount: true, invoiceDate: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Duplicate checks retrieved', checks);
  } catch (err) {
    next(err);
  }
});

router.post('/duplicates/:id/resolve', async (req, res, next) => {
  try {
    const { status } = req.body as { status: 'MARKED_UNIQUE' | 'CONFIRMED_DUPLICATE' };
    const updated = await prisma.duplicateCheck.update({
      where: { id: req.params.id },
      data: { status, resolvedBy: req.user!.userId, resolvedAt: new Date() },
    });
    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      action: 'DUPLICATE_RESOLVED',
      entity: 'DuplicateCheck',
      entityId: updated.id,
      updatedValues: { status },
    });
    return sendSuccess(res, 'Duplicate check resolved', updated);
  } catch (err) {
    next(err);
  }
});

export default router;
