import { Schema, model, Document, Types } from 'mongoose';
import { RoleSlug, RoleSlugs } from '@techverse/contracts';

export interface IAuditLog extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  actorUserId: Types.ObjectId;
  actorRole: RoleSlug;
  action: string;
  targetResource: string;
  targetId?: Types.ObjectId;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    actorUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    actorRole: { type: String, enum: RoleSlugs, required: true },
    action: { type: String, required: true },
    targetResource: { type: String, required: true },
    targetId: { type: Schema.Types.ObjectId },
    ipAddress: { type: String },
    userAgent: { type: String },
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

auditLogSchema.index({ companyId: 1, timestamp: -1 });
auditLogSchema.index({ companyId: 1, actorUserId: 1 });
auditLogSchema.index({ companyId: 1, targetResource: 1 });

export const AuditLogModel = model<IAuditLog>('AuditLog', auditLogSchema);
