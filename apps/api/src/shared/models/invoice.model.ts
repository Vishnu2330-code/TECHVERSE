import { Schema, model, Document, Types } from 'mongoose';
import { InvoiceStatusType, PaymentMethodType } from '@techverse/contracts';

export interface IInvoiceLineItem {
  _id: Types.ObjectId;
  description: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  timesheetEntryIds: Types.ObjectId[];
  milestoneId?: Types.ObjectId;
}

export interface IPaymentRecord {
  _id: Types.ObjectId;
  amountCents: number;
  currency: string;
  method: PaymentMethodType;
  reference: string;
  recordedByUserId: Types.ObjectId;
  paymentDate: Date;
}

export interface IInvoice extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  clientOrgId: Types.ObjectId;
  projectId?: Types.ObjectId;
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date;
  status: InvoiceStatusType;
  currency: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  lineItems: IInvoiceLineItem[];
  paymentRecords: IPaymentRecord[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const invoiceSchema = new Schema<IInvoice>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    clientOrgId: { type: Schema.Types.ObjectId, ref: 'ClientOrganization', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    invoiceNumber: { type: String, required: true, trim: true },
    issueDate: { type: Date, required: true },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['DRAFT', 'ISSUED', 'PAID', 'OVERDUE', 'CANCELLED'],
      default: 'DRAFT',
    },
    currency: { type: String, default: 'USD' },
    subtotalCents: { type: Number, required: true },
    taxCents: { type: Number, default: 0 },
    totalCents: { type: Number, required: true },
    lineItems: [
      {
        description: { type: String, required: true },
        quantity: { type: Number, required: true },
        unitPriceCents: { type: Number, required: true },
        totalCents: { type: Number, required: true },
        timesheetEntryIds: [{ type: Schema.Types.ObjectId }],
        milestoneId: { type: Schema.Types.ObjectId, ref: 'Milestone' },
      },
    ],
    paymentRecords: [
      {
        amountCents: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        method: {
          type: String,
          enum: ['BANK_TRANSFER', 'STRIPE', 'CREDIT_CARD', 'CHECK', 'LOCAL_WIRE'],
          required: true,
        },
        reference: { type: String, required: true },
        recordedByUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        paymentDate: { type: Date, required: true },
      },
    ],
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

invoiceSchema.index({ companyId: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ companyId: 1, clientOrgId: 1 });
invoiceSchema.index({ companyId: 1, status: 1 });

export const InvoiceModel = model<IInvoice>('Invoice', invoiceSchema);
