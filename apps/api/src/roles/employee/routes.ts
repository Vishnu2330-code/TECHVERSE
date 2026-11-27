import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  clockIn,
  clockOut,
  getMyAttendanceHistory,
  requestAttendanceCorrection,
  getMyPayslips,
  getMyAssets,
} from './controller';

export const employeeRouter = Router();

employeeRouter.use(authenticate, resolveContext, authorizeRole('employee'));

employeeRouter.post('/attendance/clock-in', clockIn);
employeeRouter.post('/attendance/clock-out', clockOut);
employeeRouter.get('/attendance/my-history', getMyAttendanceHistory);
employeeRouter.post('/attendance/correction', requestAttendanceCorrection);
employeeRouter.get('/my/payslips', getMyPayslips);
employeeRouter.get('/my/assets', getMyAssets);
