import { Schema, model, Document, Types } from 'mongoose';

export interface IClientOrganization extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  name: string;
  billingEmail: string;
  taxNumber?: string;
  currency: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}

const clientOrgSchema = new Schema<IClientOrganization>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    name: { type: String, required: true, trim: true },
    billingEmail: { type: String, required: true, trim: true, lowercase: true },
    taxNumber: { type: String },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

clientOrgSchema.index({ companyId: 1, name: 1 }, { unique: true });

export const ClientOrgModel = model<IClientOrganization>('ClientOrganization', clientOrgSchema);
