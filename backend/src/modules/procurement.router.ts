import { Router } from 'express';
import { z } from 'zod';
import { Decimal } from 'decimal.js';
import { prisma } from '../config/prisma.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { recordAuditLog } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

// Vendors
router.get('/vendors', async (req, res, next) => {
  try {
    const vendors = await prisma.vendor.findMany({
      where: { organizationId: req.user!.organizationId, deletedAt: null },
      include: { _count: { select: { invoices: true, purchaseOrders: true } } },
      orderBy: { name: 'asc' },
    });
    return sendSuccess(res, 'Vendors retrieved', vendors);
  } catch (err) {
    next(err);
  }
});

router.post('/vendors', authorizeRoles('Procurement Officer', 'Finance Manager'), async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2),
      category: z.string().default('General'),
      gstin: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      paymentTerms: z.string().default('Net 30'),
      bankName: z.string().optional(),
      accountNumberLast4: z.string().max(4).optional(),
      ifscCode: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const vendor = await prisma.vendor.create({
      data: { ...data, organizationId: req.user!.organizationId },
    });
    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      action: 'VENDOR_CREATED',
      entity: 'Vendor',
      entityId: vendor.id,
    });
    return sendSuccess(res, 'Vendor created', vendor, 201);
  } catch (err) {
    next(err);
  }
});

// Purchase Orders
router.get('/purchase-orders', async (req, res, next) => {
  try {
    const pos = await prisma.purchaseOrder.findMany({
      where: { organizationId: req.user!.organizationId },
      include: { vendor: { select: { id: true, name: true } }, items: true },
      orderBy: { orderDate: 'desc' },
    });
    return sendSuccess(res, 'Purchase orders retrieved', pos);
  } catch (err) {
    next(err);
  }
});

// Goods Received Notes
router.get('/goods-received', async (req, res, next) => {
  try {
    const grns = await prisma.goodsReceipt.findMany({
      where: { organizationId: req.user!.organizationId },
      include: {
        purchaseOrder: { select: { poNumber: true, vendor: { select: { name: true } } } },
        items: true,
      },
      orderBy: { receivedDate: 'desc' },
    });
    return sendSuccess(res, 'Goods receipts retrieved', grns);
  } catch (err) {
    next(err);
  }
});

// Deterministic Three-Way Matching
router.get('/matching', async (req, res, next) => {
  try {
    const results = await prisma.matchingResult.findMany({
      where: { invoice: { organizationId: req.user!.organizationId } },
      include: {
        invoice: { select: { id: true, invoiceNumber: true, totalAmount: true, vendor: { select: { name: true } } } },
        purchaseOrder: { select: { id: true, poNumber: true, totalAmount: true } },
        goodsReceipt: { select: { id: true, grnNumber: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Matching results retrieved', results);
  } catch (err) {
    next(err);
  }
});

router.post('/matching/:invoiceId/run', async (req, res, next) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: req.params.invoiceId, organizationId: req.user!.organizationId },
      include: { purchaseOrder: { include: { items: true, goodsReceipts: { include: { items: true } } } }, items: true },
    });
    if (!invoice) return sendError(res, 'Invoice not found', 404);

    if (!invoice.purchaseOrder) {
      const result = await prisma.matchingResult.create({
        data: {
          invoiceId: invoice.id,
          status: 'MISSING_DATA',
          matchScore: 0,
          discrepancies: [{ field: 'purchaseOrder', message: 'No Purchase Order linked to this invoice' }],
        },
      });
      return sendSuccess(res, 'Matching completed with missing PO', result);
    }

    const po = invoice.purchaseOrder;
    const grn = po.goodsReceipts[0] || null;
    const discrepancies: Array<{ field: string; poValue: string; invValue: string; severity: string }> = [];

    const poTotal = new Decimal(po.totalAmount.toString());
    const invTotal = new Decimal(invoice.totalAmount.toString());
    const diff = poTotal.minus(invTotal).abs();
    const tolerance = poTotal.times(0.02);

    if (diff.greaterThan(tolerance)) {
      discrepancies.push({
        field: 'totalAmount',
        poValue: poTotal.toFixed(2),
        invValue: invTotal.toFixed(2),
        severity: 'HIGH',
      });
    }

    if (!grn) {
      discrepancies.push({
        field: 'goodsReceipt',
        poValue: 'Expected GRN',
        invValue: 'Missing GRN',
        severity: 'MEDIUM',
      });
    }

    const status = discrepancies.length === 0 ? 'MATCHED' : discrepancies.some((d) => d.severity === 'HIGH') ? 'MISMATCHED' : 'PARTIALLY_MATCHED';
    const matchScore = discrepancies.length === 0 ? 100 : Math.max(40, 100 - discrepancies.length * 25);

    const result = await prisma.matchingResult.create({
      data: {
        invoiceId: invoice.id,
        purchaseOrderId: po.id,
        goodsReceiptId: grn?.id,
        status,
        matchScore,
        discrepancies,
      },
    });

    await prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: status === 'MATCHED' ? 'MATCHED' : 'NEEDS_REVIEW' },
    });

    return sendSuccess(res, 'Three-way matching completed', result);
  } catch (err) {
    next(err);
  }
});

export default router;
