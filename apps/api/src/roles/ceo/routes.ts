import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import { getCeoKpis, listPendingPayrollApprovals, signoffPayrollRun } from './controller';

export const ceoRouter = Router();

ceoRouter.use(authenticate, resolveContext, authorizeRole('ceo'));

ceoRouter.get('/dashboard/kpis', getCeoKpis);
ceoRouter.get('/payroll/approvals', listPendingPayrollApprovals);
ceoRouter.post('/payroll/approvals/:id/signoff', signoffPayrollRun);
