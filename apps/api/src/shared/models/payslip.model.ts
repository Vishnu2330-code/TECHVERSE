import { Schema, model, Document, Types } from 'mongoose';
import { PayslipStatusType } from '@techverse/contracts';

export interface IPayslip extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  payrollRunId: Types.ObjectId;
  userId: Types.ObjectId;
  employeeProfileId: Types.ObjectId;
  grossSalaryCents: number;
  deductionsCents: number;
  netSalaryCents: number;
  currency: string;
  status: PayslipStatusType;
  issuedAt?: Date;
  immutableSnapshot: {
    daysWorked: number;
    baseCents: number;
    allowancesCents: number;
    taxCents: number;
    hourlyRateCents?: number;
    calculatedAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const payslipSchema = new Schema<IPayslip>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    payrollRunId: { type: Schema.Types.ObjectId, ref: 'PayrollRun', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    employeeProfileId: { type: Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true },
    grossSalaryCents: { type: Number, required: true },
    deductionsCents: { type: Number, default: 0 },
    netSalaryCents: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['DRAFT', 'ISSUED', 'PAID'], default: 'DRAFT' },
    issuedAt: { type: Date },
    immutableSnapshot: {
      type: Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

payslipSchema.index({ companyId: 1, payrollRunId: 1, userId: 1 }, { unique: true });
payslipSchema.index({ companyId: 1, userId: 1 });

export const PayslipModel = model<IPayslip>('Payslip', payslipSchema);
