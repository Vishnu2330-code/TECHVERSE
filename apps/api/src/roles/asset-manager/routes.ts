import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  listInventory,
  createAsset,
  assignAsset,
  returnAsset,
  recordMaintenance,
} from './controller';

export const assetManagerRouter = Router();

assetManagerRouter.use(authenticate, resolveContext, authorizeRole('asset-manager'));

assetManagerRouter.get('/inventory', listInventory);
assetManagerRouter.post('/inventory', createAsset);
assetManagerRouter.post('/inventory/:id/assign', assignAsset);
assetManagerRouter.post('/inventory/:id/return', returnAsset);
assetManagerRouter.patch('/inventory/:id/maintenance', recordMaintenance);
