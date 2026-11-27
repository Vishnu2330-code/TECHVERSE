import { Schema, model, Document, Types } from 'mongoose';
import { MilestoneStatusType } from '@techverse/contracts';

export interface IMilestone extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  projectId: Types.ObjectId;
  title: string;
  description?: string;
  amountCents: number;
  currency: string;
  dueDate: Date;
  status: MilestoneStatusType;
  clientSignoffAt?: Date;
  clientSignoffNotes?: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const milestoneSchema = new Schema<IMilestone>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    amountCents: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: [
        'PENDING',
        'IN_PROGRESS',
        'READY_FOR_REVIEW',
        'SUBMITTED_TO_CLIENT',
        'CLIENT_APPROVED',
        'CLIENT_DISPUTED',
        'INVOICED',
      ],
      default: 'PENDING',
    },
    clientSignoffAt: { type: Date },
    clientSignoffNotes: { type: String },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

milestoneSchema.index({ companyId: 1, projectId: 1, status: 1 });

export const MilestoneModel = model<IMilestone>('Milestone', milestoneSchema);
