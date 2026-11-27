import { AuthenticatedRequest } from './authenticate';
import { AuditLogModel } from '../shared/models/audit-log.model';
import { Types } from 'mongoose';

export async function logAuditEvent(
  req: AuthenticatedRequest,
  action: string,
  targetResource: string,
  targetId?: string | Types.ObjectId,
  metadata?: Record<string, unknown>
): Promise<void> {
  try {
    if (!req.user || !req.activeCompany || !req.activeRole) {
      return;
    }

    await AuditLogModel.create({
      companyId: req.activeCompany._id,
      actorUserId: req.user._id,
      actorRole: req.activeRole,
      action,
      targetResource,
      targetId: targetId ? new Types.ObjectId(targetId.toString()) : undefined,
      ipAddress: req.ip || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
      metadata,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('[AuditLog] Failed to record audit log:', error);
  }
}
