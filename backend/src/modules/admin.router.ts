import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();
router.use(authenticate);

router.get('/notifications', async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { organizationId: req.user!.organizationId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return sendSuccess(res, 'Notifications retrieved', notifications);
  } catch (err) {
    next(err);
  }
});

router.post('/notifications/mark-all-read', async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { organizationId: req.user!.organizationId, isRead: false },
      data: { isRead: true },
    });
    return sendSuccess(res, 'All notifications marked as read', null);
  } catch (err) {
    next(err);
  }
});

router.get('/users', authorizeRoles('Administrator', 'Auditor'), async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { organizationId: req.user!.organizationId, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        lastLoginAt: true,
        userRoles: { select: { role: { select: { id: true, name: true } } } },
      },
    });
    return sendSuccess(res, 'Users retrieved', users);
  } catch (err) {
    next(err);
  }
});

router.get('/roles', authorizeRoles('Administrator', 'Auditor'), async (req, res, next) => {
  try {
    const roles = await prisma.role.findMany({
      where: { organizationId: req.user!.organizationId },
      include: { permissions: true, _count: { select: { userRoles: true } } },
    });
    return sendSuccess(res, 'Roles retrieved', roles);
  } catch (err) {
    next(err);
  }
});

router.get('/audit-logs', authorizeRoles('Administrator', 'Auditor'), async (req, res, next) => {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { organizationId: req.user!.organizationId },
      include: { user: { select: { email: true, firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return sendSuccess(res, 'Audit logs retrieved', logs);
  } catch (err) {
    next(err);
  }
});

router.get('/settings', async (req, res, next) => {
  try {
    const settings = await prisma.organizationSettings.findUnique({
      where: { organizationId: req.user!.organizationId },
    });
    return sendSuccess(res, 'Settings retrieved', settings);
  } catch (err) {
    next(err);
  }
});

export default router;
