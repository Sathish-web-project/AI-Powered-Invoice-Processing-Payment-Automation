import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { recordAuditLog } from '../utils/audit.js';

const router = Router();
router.use(authenticate);

// Approvals
router.get('/approvals', async (req, res, next) => {
  try {
    const requests = await prisma.approvalRequest.findMany({
      where: { invoice: { organizationId: req.user!.organizationId } },
      include: {
        invoice: { select: { id: true, invoiceNumber: true, totalAmount: true, vendor: { select: { name: true } } } },
        approver: { select: { id: true, firstName: true, lastName: true } },
        history: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Approval requests retrieved', requests);
  } catch (err) {
    next(err);
  }
});

router.post('/approvals/:id/decide', authorizeRoles('Approver', 'Finance Manager'), async (req, res, next) => {
  try {
    const { decision, comments } = z.object({
      decision: z.enum(['APPROVED', 'REJECTED']),
      comments: z.string().optional(),
    }).parse(req.body);

    const request = await prisma.approvalRequest.findUnique({
      where: { id: req.params.id },
      include: { invoice: true },
    });
    if (!request || request.invoice.organizationId !== req.user!.organizationId) {
      return sendError(res, 'Approval request not found', 404);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const reqUpdate = await tx.approvalRequest.update({
        where: { id: request.id },
        data: { status: decision, comments, approverId: req.user!.userId, decidedAt: new Date() },
      });
      await tx.approvalHistory.create({
        data: { approvalRequestId: request.id, actorId: req.user!.userId, action: decision, comment: comments },
      });
      await tx.invoice.update({
        where: { id: request.invoiceId },
        data: { approvalStatus: decision, status: decision === 'APPROVED' ? 'APPROVED' : 'REJECTED' },
      });
      return reqUpdate;
    });

    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      action: `INVOICE_${decision}`,
      entity: 'ApprovalRequest',
      entityId: request.id,
    });

    return sendSuccess(res, `Invoice ${decision.toLowerCase()}`, updated);
  } catch (err) {
    next(err);
  }
});

// Payment Schedules
router.get('/payment-schedules', async (req, res, next) => {
  try {
    const schedules = await prisma.paymentSchedule.findMany({
      where: { organizationId: req.user!.organizationId },
      include: { invoice: { select: { invoiceNumber: true, vendor: { select: { name: true } } } } },
      orderBy: { scheduledDate: 'asc' },
    });
    return sendSuccess(res, 'Payment schedules retrieved', schedules);
  } catch (err) {
    next(err);
  }
});

router.post('/payment-schedules', authorizeRoles('Finance Officer', 'Finance Manager'), async (req, res, next) => {
  try {
    const data = z.object({
      invoiceId: z.string(),
      scheduledDate: z.string(),
      amount: z.number().positive(),
      paymentMethod: z.string().default('NEFT'),
      priority: z.string().default('NORMAL'),
    }).parse(req.body);

    const invoice = await prisma.invoice.findFirst({
      where: { id: data.invoiceId, organizationId: req.user!.organizationId },
    });
    if (!invoice) return sendError(res, 'Invoice not found', 404);
    if (invoice.approvalStatus !== 'APPROVED') {
      return sendError(res, 'Only approved invoices can be scheduled for payment', 400);
    }

    const schedule = await prisma.paymentSchedule.create({
      data: {
        organizationId: req.user!.organizationId,
        invoiceId: invoice.id,
        scheduledDate: new Date(data.scheduledDate),
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        priority: data.priority,
      },
    });
    await prisma.invoice.update({ where: { id: invoice.id }, data: { paymentStatus: 'SCHEDULED', status: 'SCHEDULED' } });

    return sendSuccess(res, 'Payment scheduled', schedule, 201);
  } catch (err) {
    next(err);
  }
});

// Local Payment Simulation Engine
router.get('/payments', async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { organizationId: req.user!.organizationId },
      include: { invoice: { select: { invoiceNumber: true, vendor: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Payments retrieved', payments);
  } catch (err) {
    next(err);
  }
});

router.post('/payments/simulate', authorizeRoles('Finance Officer', 'Finance Manager'), async (req, res, next) => {
  try {
    const { invoiceId, amount, paymentMethod = 'NEFT', simulateFailure = false } = req.body as {
      invoiceId: string;
      amount: number;
      paymentMethod?: string;
      simulateFailure?: boolean;
    };

    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, organizationId: req.user!.organizationId },
    });
    if (!invoice) return sendError(res, 'Invoice not found', 404);

    const paymentRef = `SIM-PAY-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const status = simulateFailure ? 'FAILED' : 'SUCCESSFUL';

    const payment = await prisma.$transaction(async (tx) => {
      const p = await tx.payment.create({
        data: {
          organizationId: req.user!.organizationId,
          invoiceId: invoice.id,
          paymentRef,
          amount,
          paymentMethod,
          status,
          isSimulated: true,
          processedAt: new Date(),
          failureReason: simulateFailure ? 'Simulated bank timeout' : null,
        },
      });
      if (!simulateFailure) {
        await tx.invoice.update({
          where: { id: invoice.id },
          data: { paymentStatus: 'PAID', status: 'PAID' },
        });
      }
      return p;
    });

    await recordAuditLog({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      action: 'SIMULATED_PAYMENT_PROCESSED',
      entity: 'Payment',
      entityId: payment.id,
      updatedValues: { paymentRef, status, amount },
    });

    return sendSuccess(res, `Simulated payment ${status.toLowerCase()}`, payment, 201);
  } catch (err) {
    next(err);
  }
});

// Bank Reconciliation
router.get('/reconciliation', async (req, res, next) => {
  try {
    const [transactions, reconciliations] = await Promise.all([
      prisma.bankTransaction.findMany({
        where: { organizationId: req.user!.organizationId },
        orderBy: { txDate: 'desc' },
      }),
      prisma.reconciliation.findMany({
        where: { organizationId: req.user!.organizationId },
        include: { bankTransaction: true, payment: true },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return sendSuccess(res, 'Reconciliation data retrieved', { transactions, reconciliations });
  } catch (err) {
    next(err);
  }
});

export default router;
