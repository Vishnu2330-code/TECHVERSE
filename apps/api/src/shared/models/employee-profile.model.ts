import { Schema, model, Document, Types } from 'mongoose';

export interface IEmployeeProfile extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  userId: Types.ObjectId;
  employeeCode: string;
  jobTitle: string;
  department: string;
  reportsTo?: Types.ObjectId;
  employmentStatus: 'PROBATION' | 'ACTIVE' | 'RESIGNED' | 'TERMINATED' | 'OFFBOARDED';
  joinedDate: Date;
  salaryStructure: {
    baseSalaryCents: number;
    allowanceCents: number;
    deductionsCents: number;
    currency: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const employeeProfileSchema = new Schema<IEmployeeProfile>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    employeeCode: { type: String, required: true, trim: true },
    jobTitle: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    reportsTo: { type: Schema.Types.ObjectId, ref: 'User' },
    employmentStatus: {
      type: String,
      enum: ['PROBATION', 'ACTIVE', 'RESIGNED', 'TERMINATED', 'OFFBOARDED'],
      default: 'PROBATION',
    },
    joinedDate: { type: Date, required: true },
    salaryStructure: {
      baseSalaryCents: { type: Number, default: 0 },
      allowanceCents: { type: Number, default: 0 },
      deductionsCents: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
  },
  { timestamps: true }
);

employeeProfileSchema.index({ companyId: 1, employeeCode: 1 }, { unique: true });
employeeProfileSchema.index({ companyId: 1, userId: 1 }, { unique: true });

export const EmployeeProfileModel = model<IEmployeeProfile>('EmployeeProfile', employeeProfileSchema);
