import { Schema, model, Document, Types } from 'mongoose';

export interface IPayrollPeriod extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  name: string;
  startDate: Date;
  endDate: Date;
  status: 'OPEN' | 'PROCESSING' | 'LOCKED';
  createdAt: Date;
  updatedAt: Date;
}

const payrollPeriodSchema = new Schema<IPayrollPeriod>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    name: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['OPEN', 'PROCESSING', 'LOCKED'], default: 'OPEN' },
  },
  { timestamps: true }
);

payrollPeriodSchema.index({ companyId: 1, name: 1 }, { unique: true });

export const PayrollPeriodModel = model<IPayrollPeriod>('PayrollPeriod', payrollPeriodSchema);
