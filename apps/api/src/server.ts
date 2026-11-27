import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config';
import { connectDatabase } from './shared/services/database';
import { errorHandler } from './middleware/error-handler';

// Shared routes
import { authRouter } from './routes/auth.routes';
import { sessionRouter } from './routes/session.routes';

// 13 Role Routers
import { ceoRouter } from './roles/ceo/routes';
import { adminRouter } from './roles/admin/routes';
import { hrRouter } from './roles/hr/routes';
import { recruiterRouter } from './roles/recruiter/routes';
import { payrollOfficerRouter } from './roles/payroll-officer/routes';
import { financeOfficerRouter } from './roles/finance-officer/routes';
import { projectManagerRouter } from './roles/project-manager/routes';
import { teamLeadRouter } from './roles/team-lead/routes';
import { developerRouter } from './roles/developer/routes';
import { employeeRouter } from './roles/employee/routes';
import { assetManagerRouter } from './roles/asset-manager/routes';
import { clientRouter } from './roles/client/routes';
import { candidateRouter } from './roles/candidate/routes';

export const app = express();

app.use(
  cors({
    origin: (origin, callback) => callback(null, true), // Allow local dev origins
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Health Check
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'TECHVERSE API', time: new Date() });
});

// Shared routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/session', sessionRouter);

// Strict 13 Role Namespaces
app.use('/api/v1/ceo', ceoRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/hr', hrRouter);
app.use('/api/v1/recruiter', recruiterRouter);
app.use('/api/v1/payroll-officer', payrollOfficerRouter);
app.use('/api/v1/finance-officer', financeOfficerRouter);
app.use('/api/v1/project-manager', projectManagerRouter);
app.use('/api/v1/team-lead', teamLeadRouter);
app.use('/api/v1/developer', developerRouter);
app.use('/api/v1/employee', employeeRouter);
app.use('/api/v1/asset-manager', assetManagerRouter);
app.use('/api/v1/client', clientRouter);
app.use('/api/v1/candidate', candidateRouter);

// Central Error Handler
app.use(errorHandler);

export async function startServer(): Promise<void> {
  await connectDatabase();
  app.listen(config.port, () => {
    console.log(`[TECHVERSE API] Server running on http://localhost:${config.port}`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  startServer().catch((err) => {
    console.error('Fatal initialization error:', err);
    process.exit(1);
  });
}
