import { Schema, model, Document, Types } from 'mongoose';
import { JobOpeningStatusType } from '@techverse/contracts';

export interface IJobOpening extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  title: string;
  department: string;
  employmentType: string;
  status: JobOpeningStatusType;
  requirements: string[];
  minExperienceYears: number;
  salaryRange: {
    minCents: number;
    maxCents: number;
    currency: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const jobOpeningSchema = new Schema<IJobOpening>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    employmentType: { type: String, required: true },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED'],
      default: 'DRAFT',
    },
    requirements: [{ type: String }],
    minExperienceYears: { type: Number, default: 0 },
    salaryRange: {
      minCents: { type: Number, default: 0 },
      maxCents: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
  },
  { timestamps: true }
);

jobOpeningSchema.index({ companyId: 1, status: 1 });

export const JobOpeningModel = model<IJobOpening>('JobOpening', jobOpeningSchema);
