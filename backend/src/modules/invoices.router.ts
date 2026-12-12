import { Router } from 'express';
import { z } from 'zod';
import { Decimal } from 'decimal.js';
import { prisma } from '../config/prisma.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { recordAuditLog } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

const invoiceItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  taxRate: z.number().min(0).max(100).default(18),
});

const createInvoiceSchema = z.object({
  vendorId: z.string().optional(),
  departmentId: z.string().optional(),
  purchaseOrderId: z.string().optional(),
  invoiceNumber: z.string().min(1),
  invoiceDate: z.string(),
  dueDate: z.string(),
  currency: z.string().default('INR'),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1),
});

router.get('/', async (req, res, next) => {
  try {
    const orgId = req.user!.organizationId;
    const { status, search, page = '1', limit = '20' } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const where: Record<string, unknown> = { organizationId: orgId, deletedAt: null };
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { vendor: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, invoices] = await Promise.all([
      prisma.invoice.count({ where }),
      prisma.invoice.findMany({
        where,
        include: {
          vendor: { select: { id: true, name: true, gstin: true } },
          purchaseOrder: { select: { id: true, poNumber: true } },
          items: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
    ]);

    return sendSuccess(res, 'Invoices retrieved', invoices, 200, {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const invoice = await prisma.invoice.findFirst({
      where: { id: req.params.id, organizationId: req.user!.organizationId, deletedAt: null },
      include: {
        vendor: true,
        purchaseOrder: { include: { items: true } },
        items: true,
        documents: true,
        comments: { include: { user: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } },
        versions: { orderBy: { version: 'desc' } },
        aiExtraction: true,
        validationResults: true,
        duplicateChecks: { include: { matchedInvoice: { select: { id: true, invoiceNumber: true, totalAmount: true } } } },
        matchingResults: true,
        approvalRequests: { include: { approver: { select: { firstName: true, lastName: true } } } },
        payments: true,
      },
    });
    if (!invoice) return sendError(res, 'Invoice not found', 404);
    return sendSuccess(res, 'Invoice retrieved', invoice);
  } catch (err) {
    next(err);
  }
});

router.post('/', authorizeRoles('Finance Officer', 'Finance Manager', 'Procurement Officer'), async (req, res, next) => {
  try {
    const data = createInvoiceSchema.parse(req.body);
    let subtotal = new Decimal(0);
    let taxAmount = new Decimal(0);

    const computedItems = data.items.map((item) => {
      const qty = new Decimal(item.quantity);
      const price = new Decimal(item.unitPrice);
      const rate = new Decimal(item.taxRate);
      const lineSub = qty.times(price);
      const lineTax = lineSub.times(rate).dividedBy(100);
      const lineTotal = lineSub.plus(lineTax);

      subtotal = subtotal.plus(lineSub);
      taxAmount = taxAmount.plus(lineTax);

      return {
        description: item.description,
        quantity: qty.toNumber(),
        unitPrice: price.toNumber(),
        taxRate: rate.toNumber(),
        taxAmount: lineTax.toDecimalPlaces(2).toNumber(),
        totalAmount: lineTotal.toDecimalPlaces(2).toNumber(),
      };
    });

    const totalAmount = subtotal.plus(taxAmount);

    const invoice = await prisma.invoice.create({
      data: {
        organizationId: req.user!.organizationId,
        vendorId: data.vendorId,
        departmentId: data.departmentId,
        purchaseOrderId: data.purchaseOrderId,
        invoiceNumber: data.invoiceNumber,
        invoiceDate: new Date(data.invoiceDate),
        dueDate: new Date(data.dueDate),
        currency: data.currency,
        subtotal: subtotal.toDecimalPlaces(2).toNumber(),
        taxAmount: taxAmount.toDecimalPlaces(2).toNumber(),
        totalAmount: totalAmount.toDecimalPlaces(2).toNumber(),
        notes: data.notes,
        items: { create: computedItems },
      },
      include: { items: true, vendor: true },
    });

    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      action: 'INVOICE_CREATED',
      entity: 'Invoice',
      entityId: invoice.id,
      updatedValues: { invoiceNumber: invoice.invoiceNumber, totalAmount: invoice.totalAmount },
    });

    return sendSuccess(res, 'Invoice created', invoice, 201);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/comments', async (req, res, next) => {
  try {
    const { content } = z.object({ content: z.string().min(1) }).parse(req.body);
    const comment = await prisma.invoiceComment.create({
      data: {
        invoiceId: req.params.id,
        userId: req.user!.userId,
        content,
      },
      include: { user: { select: { firstName: true, lastName: true } } },
    });
    return sendSuccess(res, 'Comment added', comment, 201);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authorizeRoles('Finance Manager'), async (req, res, next) => {
  try {
    const updated = await prisma.invoice.updateMany({
      where: { id: req.params.id, organizationId: req.user!.organizationId },
      data: { deletedAt: new Date(), status: 'ARCHIVED' },
    });
    if (updated.count === 0) return sendError(res, 'Invoice not found', 404);
    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      action: 'INVOICE_ARCHIVED',
      entity: 'Invoice',
      entityId: req.params.id,
    });
    return sendSuccess(res, 'Invoice archived', null);
  } catch (err) {
    next(err);
  }
});

export default router;
