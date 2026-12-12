import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();
router.use(authenticate);

router.get('/reports', async (req, res, next) => {
  try {
    const orgId = req.user!.organizationId;
    const invoices = await prisma.invoice.findMany({
      where: { organizationId: orgId, deletedAt: null },
      include: { vendor: { select: { name: true } } },
    });

    const vendorSpend: Record<string, number> = {};
    for (const inv of invoices) {
      const name = inv.vendor?.name || 'Unassigned';
      vendorSpend[name] = (vendorSpend[name] || 0) + Number(inv.totalAmount);
    }

    return sendSuccess(res, 'Reports generated', {
      totalInvoices: invoices.length,
      totalSpend: invoices.reduce((a, b) => a + Number(b.totalAmount), 0),
      totalTax: invoices.reduce((a, b) => a + Number(b.taxAmount), 0),
      vendorSpend: Object.entries(vendorSpend).map(([vendor, amount]) => ({ vendor, amount })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/ai-insights', async (req, res, next) => {
  try {
    const orgId = req.user!.organizationId;
    const [overdueCount, duplicateCount, mismatchCount] = await Promise.all([
      prisma.invoice.count({
        where: { organizationId: orgId, paymentStatus: { not: 'PAID' }, dueDate: { lt: new Date() } },
      }),
      prisma.duplicateCheck.count({
        where: { sourceInvoice: { organizationId: orgId }, status: 'PENDING_REVIEW' },
      }),
      prisma.matchingResult.count({
        where: { invoice: { organizationId: orgId }, status: 'MISMATCHED' },
      }),
    ]);

    const insights = [
      {
        id: 'ins-overdue',
        category: 'CASH_FLOW',
        severity: overdueCount > 0 ? 'HIGH' : 'LOW',
        title: `${overdueCount} Overdue Invoices Detected`,
        observation: 'Invoices past their due date may incur vendor late fees.',
        confidence: 1.0,
      },
      {
        id: 'ins-dup',
        category: 'DUPLICATE_RISK',
        severity: duplicateCount > 0 ? 'MEDIUM' : 'LOW',
        title: `${duplicateCount} Potential Duplicate Invoices Pending Review`,
        observation: 'Human review is required before approving flagged duplicates.',
        confidence: 0.92,
      },
      {
        id: 'ins-match',
        category: 'PROCUREMENT',
        severity: mismatchCount > 0 ? 'MEDIUM' : 'LOW',
        title: `${mismatchCount} Three-Way Match Exceptions`,
        observation: 'Discrepancies between PO, GRN, and Invoice totals.',
        confidence: 0.98,
      },
    ];

    return sendSuccess(res, 'AI insights retrieved', insights);
  } catch (err) {
    next(err);
  }
});

router.post('/assistant/chat', async (req, res, next) => {
  try {
    const { message } = req.body as { message: string };
    const orgId = req.user!.organizationId;
    const lower = (message || '').toLowerCase();

    let reply = 'I can help you query invoices, vendors, overdue payments, and matching exceptions.';
    const referencedRecords: Array<{ type: string; id: string; label: string }> = [];

    if (lower.includes('overdue')) {
      const overdue = await prisma.invoice.findMany({
        where: { organizationId: orgId, paymentStatus: { not: 'PAID' }, dueDate: { lt: new Date() } },
        take: 5,
      });
      reply = `Found ${overdue.length} overdue invoice(s) in your organization.`;
      overdue.forEach((i) => referencedRecords.push({ type: 'Invoice', id: i.id, label: i.invoiceNumber }));
    } else if (lower.includes('duplicate')) {
      const dups = await prisma.duplicateCheck.findMany({
        where: { sourceInvoice: { organizationId: orgId }, status: 'PENDING_REVIEW' },
        include: { sourceInvoice: true },
        take: 5,
      });
      reply = `There are ${dups.length} potential duplicate check(s) awaiting review.`;
      dups.forEach((d) => referencedRecords.push({ type: 'Invoice', id: d.sourceInvoiceId, label: d.sourceInvoice.invoiceNumber }));
    } else {
      const total = await prisma.invoice.count({ where: { organizationId: orgId } });
      reply = `Your organization currently has ${total} total invoices tracked in InvoiceAI.`;
    }

    return sendSuccess(res, 'Assistant response', { reply, referencedRecords });
  } catch (err) {
    next(err);
  }
});

router.get('/automations', async (req, res, next) => {
  try {
    const automations = await prisma.automation.findMany({
      where: { organizationId: req.user!.organizationId },
      include: { executions: { orderBy: { startedAt: 'desc' }, take: 5 } },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Automations retrieved', automations);
  } catch (err) {
    next(err);
  }
});

export default router;
