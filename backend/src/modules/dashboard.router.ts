import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const orgId = req.user!.organizationId;
    const [invoices, payments, approvals, notifications, aiExtractions] = await Promise.all([
      prisma.invoice.findMany({
        where: { organizationId: orgId, deletedAt: null },
        include: { vendor: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.payment.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.approvalRequest.count({
        where: { invoice: { organizationId: orgId }, status: 'PENDING' },
      }),
      prisma.notification.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
      prisma.aIExtraction.findMany({
        where: { invoice: { organizationId: orgId } },
        select: { overallConfidence: true, processingTimeMs: true },
      }),
    ]);

    const now = new Date();
    const totalInvoices = invoices.length;
    const pendingInvoices = invoices.filter((i) => i.status === 'RECEIVED' || i.status === 'NEEDS_REVIEW').length;
    const processingInvoices = invoices.filter((i) => i.processingStatus === 'PROCESSING').length;
    const approvedInvoices = invoices.filter((i) => i.approvalStatus === 'APPROVED').length;
    const paidInvoices = invoices.filter((i) => i.paymentStatus === 'PAID').length;
    const overdueInvoices = invoices.filter((i) => i.paymentStatus !== 'PAID' && i.dueDate < now).length;

    const totalPayable = invoices
      .filter((i) => i.paymentStatus !== 'PAID')
      .reduce((acc, inv) => acc + Number(inv.totalAmount), 0);

    const avgConfidence =
      aiExtractions.length > 0
        ? aiExtractions.reduce((acc, e) => acc + e.overallConfidence, 0) / aiExtractions.length
        : 0.94;

    const avgProcessingMs =
      aiExtractions.length > 0
        ? aiExtractions.reduce((acc, e) => acc + (e.processingTimeMs || 1800), 0) / aiExtractions.length
        : 1800;

    return sendSuccess(res, 'Dashboard metrics retrieved', {
      kpis: {
        totalInvoices,
        pendingInvoices,
        processingInvoices,
        pendingApprovals: approvals,
        approvedInvoices,
        paidInvoices,
        totalPayable,
        overdueInvoices,
        avgProcessingTimeSec: Number((avgProcessingMs / 1000).toFixed(1)),
        aiExtractionAccuracy: Number((avgConfidence * 100).toFixed(1)),
      },
      recentInvoices: invoices.slice(0, 6),
      recentPayments: payments.slice(0, 5),
      recentNotifications: notifications,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
