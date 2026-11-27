import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  listTeamTasks,
  assignTask,
  reviewTask,
  listTeamTimesheets,
  approveTeamTimesheet,
} from './controller';

export const teamLeadRouter = Router();

teamLeadRouter.use(authenticate, resolveContext, authorizeRole('team-lead'));

teamLeadRouter.get('/team/tasks', listTeamTasks);
teamLeadRouter.post('/team/tasks', assignTask);
teamLeadRouter.patch('/team/tasks/:id/review', reviewTask);
teamLeadRouter.get('/team/timesheets', listTeamTimesheets);
teamLeadRouter.post('/team/timesheets/:id/approve', approveTeamTimesheet);
