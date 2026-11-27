import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  listEmployees,
  createEmployee,
  listOnboardingChecklists,
  updateOnboardingTask,
  listAttendanceCorrections,
  reviewAttendanceCorrection,
  offboardEmployee,
} from './controller';

export const hrRouter = Router();

hrRouter.use(authenticate, resolveContext, authorizeRole('hr'));

hrRouter.get('/employees', listEmployees);
hrRouter.post('/employees', createEmployee);
hrRouter.get('/onboarding/checklists', listOnboardingChecklists);
hrRouter.patch('/onboarding/checklists/:id', updateOnboardingTask);
hrRouter.get('/attendance/corrections', listAttendanceCorrections);
hrRouter.post('/attendance/corrections/:id/review', reviewAttendanceCorrection);
hrRouter.post('/employees/:id/offboard', offboardEmployee);
