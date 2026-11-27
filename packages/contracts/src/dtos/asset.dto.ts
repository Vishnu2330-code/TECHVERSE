import { AssetCategoryType, AssetStatusType } from '../enums';

export interface AssetDto {
  id: string;
  companyId: string;
  assetTag: string;
  serialNumber: string;
  name: string;
  category: AssetCategoryType;
  status: AssetStatusType;
  assignedToUserId?: string;
  assignedToName?: string;
  assignedDate?: string;
  conditionNotes?: string;
  purchaseCostCents: number;
  currency: string;
  maintenanceHistory: Array<{
    date: string;
    description: string;
    costCents: number;
  }>;
  createdAt: string;
}

export interface CreateAssetDto {
  assetTag: string;
  serialNumber: string;
  name: string;
  category: AssetCategoryType;
  purchaseCostCents: number;
  currency: string;
  conditionNotes?: string;
}

export interface AssignAssetDto {
  userId: string;
  conditionNotes?: string;
}

export interface ReturnAssetDto {
  conditionNotes: string;
  needsMaintenance: boolean;
}

export interface RecordMaintenanceDto {
  description: string;
  costCents: number;
  completed: boolean;
}
