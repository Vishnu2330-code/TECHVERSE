import { Schema, model, Document, Types } from 'mongoose';

export interface ICompany extends Document {
  _id: Types.ObjectId;
  legalName: string;
  slug: string;
  currency: string;
  timezone: string;
  billingSettings: {
    taxId?: string;
    invoicePrefix: string;
    paymentTermsDays: number;
    billingEmail: string;
  };
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: Date;
  updatedAt: Date;
}

const companySchema = new Schema<ICompany>(
  {
    legalName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    currency: { type: String, default: 'USD', uppercase: true },
    timezone: { type: String, default: 'UTC' },
    billingSettings: {
      taxId: { type: String },
      invoicePrefix: { type: String, default: 'INV-' },
      paymentTermsDays: { type: Number, default: 30 },
      billingEmail: { type: String, default: 'billing@techverse.local' },
    },
    status: { type: String, enum: ['ACTIVE', 'SUSPENDED'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

export const CompanyModel = model<ICompany>('Company', companySchema);
