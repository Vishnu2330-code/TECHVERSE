import { Schema, model, Document, Types } from 'mongoose';
import { ProjectStatusType } from '@techverse/contracts';

export interface IProject extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  clientOrgId: Types.ObjectId;
  name: string;
  code: string;
  description?: string;
  budgetCents: number;
  currency: string;
  billingType: 'FIXED_FEE' | 'TIME_AND_MATERIALS';
  status: ProjectStatusType;
  projectManagerUserId: Types.ObjectId;
  teamMemberUserIds: Types.ObjectId[];
  startDate: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    clientOrgId: { type: Schema.Types.ObjectId, ref: 'ClientOrganization', required: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    description: { type: String },
    budgetCents: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    billingType: {
      type: String,
      enum: ['FIXED_FEE', 'TIME_AND_MATERIALS'],
      default: 'TIME_AND_MATERIALS',
    },
    status: {
      type: String,
      enum: ['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'],
      default: 'PLANNING',
    },
    projectManagerUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    teamMemberUserIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    startDate: { type: Date, required: true },
    endDate: { type: Date },
  },
  { timestamps: true }
);

projectSchema.index({ companyId: 1, code: 1 }, { unique: true });
projectSchema.index({ companyId: 1, clientOrgId: 1 });
projectSchema.index({ companyId: 1, projectManagerUserId: 1 });

export const ProjectModel = model<IProject>('Project', projectSchema);
