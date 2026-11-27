import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  listPeriods,
  createPeriod,
  executePayrollRun,
  listRuns,
  listRunPayslips,
  submitRunForReview,
} from './controller';

export const payrollOfficerRouter = Router();

payrollOfficerRouter.use(authenticate, resolveContext, authorizeRole('payroll-officer'));

payrollOfficerRouter.get('/periods', listPeriods);
payrollOfficerRouter.post('/periods', createPeriod);
payrollOfficerRouter.post('/runs/execute', executePayrollRun);
payrollOfficerRouter.get('/runs', listRuns);
payrollOfficerRouter.get('/runs/:id/payslips', listRunPayslips);
payrollOfficerRouter.post('/runs/:id/submit', submitRunForReview);
