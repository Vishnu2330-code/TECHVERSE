import { InvoiceStatusType, PaymentMethodType } from '../enums';

export interface InvoiceLineItemDto {
  id: string;
  description: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  timesheetEntryIds?: string[];
  milestoneId?: string;
}

export interface PaymentRecordDto {
  id: string;
  amountCents: number;
  currency: string;
  method: PaymentMethodType;
  reference: string;
  recordedByUserId: string;
  recordedByName?: string;
  paymentDate: string;
}

export interface InvoiceDto {
  id: string;
  companyId: string;
  clientOrgId: string;
  clientOrgName: string;
  projectId?: string;
  projectName?: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatusType;
  currency: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  balanceDueCents: number;
  lineItems: InvoiceLineItemDto[];
  paymentRecords: PaymentRecordDto[];
  version: number;
  createdAt: string;
}

export interface GenerateInvoiceDto {
  clientOrgId: string;
  projectId?: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  includeTimesheetEntryIds?: string[];
  includeMilestoneIds?: string[];
  customLineItems?: Array<{
    description: string;
    quantity: number;
    unitPriceCents: number;
  }>;
}

export interface RecordPaymentDto {
  amountCents: number;
  currency: string;
  method: PaymentMethodType;
  reference: string;
  paymentDate: string;
  notes?: string;
}
