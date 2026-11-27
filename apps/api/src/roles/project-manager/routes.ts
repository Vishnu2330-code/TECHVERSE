import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  listProjects,
  createProject,
  staffProject,
  createMilestone,
  submitMilestoneForClientSignoff,
} from './controller';

export const projectManagerRouter = Router();

projectManagerRouter.use(authenticate, resolveContext, authorizeRole('project-manager'));

projectManagerRouter.get('/projects', listProjects);
projectManagerRouter.post('/projects', createProject);
projectManagerRouter.post('/projects/:id/staffing', staffProject);
projectManagerRouter.post('/milestones', createMilestone);
projectManagerRouter.post('/milestones/:id/submit-approval', submitMilestoneForClientSignoff);
