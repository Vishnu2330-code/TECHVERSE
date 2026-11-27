import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { AssetModel } from '../../shared/models/asset.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import {
  CreateAssetSchema,
  AssignAssetSchema,
  ReturnAssetSchema,
} from '@techverse/contracts';

export async function listInventory(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assets = await AssetModel.find({
      companyId: req.activeCompany!._id,
    })
      .populate('assignedToUserId', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: assets });
  } catch (error) {
    next(error);
  }
}

export async function createAsset(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = CreateAssetSchema.parse(req.body);
    const companyId = req.activeCompany!._id;

    const asset = await AssetModel.create({
      companyId,
      assetTag: parsed.assetTag,
      serialNumber: parsed.serialNumber,
      name: parsed.name,
      category: parsed.category,
      purchaseCostCents: parsed.purchaseCostCents,
      currency: parsed.currency,
      conditionNotes: parsed.conditionNotes,
      status: 'IN_STOCK',
      maintenanceHistory: [],
    });

    await logAuditEvent(req, 'CREATE_ASSET', 'Asset', asset._id, {
      assetTag: parsed.assetTag,
    });

    res.status(201).json({ success: true, data: asset });
  } catch (error) {
    next(error);
  }
}

export async function assignAsset(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assetId = req.params.id;
    const { userId, conditionNotes } = AssignAssetSchema.parse(req.body);

    const asset = await AssetModel.findOneAndUpdate(
      { _id: assetId, companyId: req.activeCompany!._id, status: 'IN_STOCK' },
      {
        $set: {
          status: 'ASSIGNED',
          assignedToUserId: userId,
          assignedDate: new Date(),
          conditionNotes,
        },
      },
      { new: true }
    ).populate('assignedToUserId', 'fullName email');

    if (!asset) {
      res.status(404).json({
        success: false,
        error: {
          code: 'ASSET_NOT_AVAILABLE',
          message: 'Asset not found or not in stock',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'ASSIGN_ASSET', 'Asset', asset._id, {
      assignedToUserId: userId,
    });

    res.status(200).json({ success: true, data: asset });
  } catch (error) {
    next(error);
  }
}

export async function returnAsset(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assetId = req.params.id;
    const { conditionNotes, needsMaintenance } = ReturnAssetSchema.parse(req.body);

    const asset = await AssetModel.findOneAndUpdate(
      { _id: assetId, companyId: req.activeCompany!._id, status: 'ASSIGNED' },
      {
        $set: {
          status: needsMaintenance ? 'IN_MAINTENANCE' : 'IN_STOCK',
          assignedToUserId: undefined,
          assignedDate: undefined,
          conditionNotes,
        },
      },
      { new: true }
    );

    if (!asset) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Assigned asset not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'RETURN_ASSET', 'Asset', asset._id, {
      needsMaintenance,
    });

    res.status(200).json({ success: true, data: asset });
  } catch (error) {
    next(error);
  }
}

export async function recordMaintenance(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assetId = req.params.id;
    const { description, costCents, completed } = req.body;

    const asset = await AssetModel.findOne({
      _id: assetId,
      companyId: req.activeCompany!._id,
    });

    if (!asset) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Asset not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    asset.maintenanceHistory.push({
      date: new Date(),
      description,
      costCents: costCents || 0,
    });

    if (completed) {
      asset.status = 'IN_STOCK';
    }

    await asset.save();

    await logAuditEvent(req, 'RECORD_MAINTENANCE', 'Asset', asset._id, { description });

    res.status(200).json({ success: true, data: asset });
  } catch (error) {
    next(error);
  }
}
