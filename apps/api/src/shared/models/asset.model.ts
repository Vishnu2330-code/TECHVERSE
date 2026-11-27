import { Schema, model, Document, Types } from 'mongoose';
import { AssetCategoryType, AssetStatusType } from '@techverse/contracts';

export interface IAsset extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  assetTag: string;
  serialNumber: string;
  name: string;
  category: AssetCategoryType;
  status: AssetStatusType;
  assignedToUserId?: Types.ObjectId;
  assignedDate?: Date;
  conditionNotes?: string;
  purchaseCostCents: number;
  currency: string;
  maintenanceHistory: Array<{
    date: Date;
    description: string;
    costCents: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const assetSchema = new Schema<IAsset>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    assetTag: { type: String, required: true, uppercase: true, trim: true },
    serialNumber: { type: String, required: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['LAPTOP', 'MONITOR', 'MOBILE_DEVICE', 'PERIPHERAL', 'SERVER_HARDWARE'],
      required: true,
    },
    status: {
      type: String,
      enum: ['IN_STOCK', 'ASSIGNED', 'RETURN_PENDING', 'IN_MAINTENANCE', 'RETIRED'],
      default: 'IN_STOCK',
    },
    assignedToUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    assignedDate: { type: Date },
    conditionNotes: { type: String },
    purchaseCostCents: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    maintenanceHistory: [
      {
        date: { type: Date, required: true },
        description: { type: String, required: true },
        costCents: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

assetSchema.index({ companyId: 1, assetTag: 1 }, { unique: true });
assetSchema.index({ companyId: 1, serialNumber: 1 });
assetSchema.index({ companyId: 1, status: 1 });
assetSchema.index({ companyId: 1, assignedToUserId: 1 });

export const AssetModel = model<IAsset>('Asset', assetSchema);
