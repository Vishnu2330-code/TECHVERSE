import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { resolveContext } from '../../middleware/resolve-context';
import { authorizeRole } from '../../middleware/authorize-role';
import {
  getMyApplications,
  getMyInterviews,
  getMyOffers,
  acceptOffer,
} from './controller';

export const candidateRouter = Router();

candidateRouter.use(authenticate, resolveContext, authorizeRole('candidate'));

candidateRouter.get('/my/applications', getMyApplications);
candidateRouter.get('/my/interviews', getMyInterviews);
candidateRouter.get('/my/offers', getMyOffers);
candidateRouter.post('/my/offers/:id/accept', acceptOffer);
