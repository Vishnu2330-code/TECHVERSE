import { Schema, model, Document, Types } from 'mongoose';
import { PayrollRunStatusType } from '@techverse/contracts';

export interface IPayrollRun extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  periodId: Types.ObjectId;
  status: PayrollRunStatusType;
  totalGrossCents: number;
  totalDeductionsCents: number;
  totalNetCents: number;
  currency: string;
  initiatedByUserId: Types.ObjectId;
  approvedByUserId?: Types.ObjectId;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const payrollRunSchema = new Schema<IPayrollRun>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    periodId: { type: Schema.Types.ObjectId, ref: 'PayrollPeriod', required: true },
    status: {
      type: String,
      enum: ['DRAFT', 'SUBMITTED_FOR_REVIEW', 'APPROVED', 'ISSUED', 'REJECTED'],
      default: 'DRAFT',
    },
    totalGrossCents: { type: Number, default: 0 },
    totalDeductionsCents: { type: Number, default: 0 },
    totalNetCents: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    initiatedByUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    approvedByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

payrollRunSchema.index({ companyId: 1, periodId: 1 }, { unique: true });

export const PayrollRunModel = model<IPayrollRun>('PayrollRun', payrollRunSchema);
