import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  getBillingQueue,
  generateInvoice,
  listInvoices,
  issueInvoice,
  recordPayment,
  listPayrollReviews,
  approvePayrollReview,
} from './controller';

export const financeOfficerRouter = Router();

financeOfficerRouter.use(authenticate, resolveContext, authorizeRole('finance-officer'));

financeOfficerRouter.get('/billing/queue', getBillingQueue);
financeOfficerRouter.post('/invoices/generate', generateInvoice);
financeOfficerRouter.get('/invoices', listInvoices);
financeOfficerRouter.post('/invoices/:id/issue', issueInvoice);
financeOfficerRouter.post('/invoices/:id/payments', recordPayment);
financeOfficerRouter.get('/payroll/reviews', listPayrollReviews);
financeOfficerRouter.post('/payroll/reviews/:id/approve', approvePayrollReview);
