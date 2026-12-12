import { prisma } from '../config/prisma.js';

export async function recordAuditLog(params: {
  organizationId: string;
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  previousValues?: unknown;
  updatedValues?: unknown;
  result?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        organizationId: params.organizationId,
        userId: params.userId,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        previousValues: params.previousValues ? (params.previousValues as object) : undefined,
        updatedValues: params.updatedValues ? (params.updatedValues as object) : undefined,
        result: params.result || 'SUCCESS',
      },
    });
  } catch (err) {
    console.error('[AuditLog] Failed to write audit log:', err);
  }
}
