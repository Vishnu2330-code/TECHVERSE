import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  listOpenings,
  createOpening,
  listApplications,
  scheduleInterview,
  prepareOffer,
} from './controller';

export const recruiterRouter = Router();

recruiterRouter.use(authenticate, resolveContext, authorizeRole('recruiter'));

recruiterRouter.get('/openings', listOpenings);
recruiterRouter.post('/openings', createOpening);
recruiterRouter.get('/applications', listApplications);
recruiterRouter.post('/interviews', scheduleInterview);
recruiterRouter.post('/offers', prepareOffer);
