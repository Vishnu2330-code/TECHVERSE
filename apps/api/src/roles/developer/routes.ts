import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  getMyTasks,
  updateTaskStatus,
  logTime,
  getMyTimesheetWeeks,
  submitTimesheetWeek,
} from './controller';

export const developerRouter = Router();

developerRouter.use(authenticate, resolveContext, authorizeRole('developer'));

developerRouter.get('/my/tasks', getMyTasks);
developerRouter.patch('/my/tasks/:id/status', updateTaskStatus);
developerRouter.post('/timesheets/log', logTime);
developerRouter.get('/timesheets/my-weeks', getMyTimesheetWeeks);
developerRouter.post('/timesheets/submit', submitTimesheetWeek);
