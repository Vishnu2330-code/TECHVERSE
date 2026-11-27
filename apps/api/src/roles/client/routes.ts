import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  getClientProjects,
  signoffMilestone,
  getClientInvoices,
  confirmInvoicePayment,
} from './controller';

export const clientRouter = Router();

clientRouter.use(authenticate, resolveContext, authorizeRole('client'));

clientRouter.get('/portal/projects', getClientProjects);
clientRouter.post('/portal/milestones/:id/signoff', signoffMilestone);
clientRouter.get('/portal/invoices', getClientInvoices);
clientRouter.post('/portal/invoices/:id/confirm-pay', confirmInvoicePayment);
