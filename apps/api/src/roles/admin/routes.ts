import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  getCompanySettings,
  updateCompanySettings,
  listMemberships,
  inviteUser,
  updateMembershipRole,
  updateMembershipStatus,
  getAuditLogs,
} from './controller';

export const adminRouter = Router();

adminRouter.use(authenticate, resolveContext, authorizeRole('admin'));

adminRouter.get('/company/settings', getCompanySettings);
adminRouter.put('/company/settings', updateCompanySettings);
adminRouter.get('/memberships', listMemberships);
adminRouter.post('/memberships/invite', inviteUser);
adminRouter.patch('/memberships/:id/role', updateMembershipRole);
adminRouter.patch('/memberships/:id/status', updateMembershipStatus);
adminRouter.get('/audit/logs', getAuditLogs);
