import test from 'node:test';
import assert from 'node:assert/strict';
import { connectDatabase, disconnectDatabase } from '../src/shared/services/database';
import { app } from '../src/server';
import http from 'node:http';

let server: http.Server;
let baseUrl: string;

test.before(async () => {
  await connectDatabase();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address() as any;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    server.close();
  }
  await disconnectDatabase();
});

test('1. Authentication: Login with valid credentials returns JWT & memberships', async () => {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'dev@techverse.local',
      password: 'Password123!',
    }),
  });

  assert.equal(res.status, 200);
  const data = (await res.json()) as any;
  assert.equal(data.success, true);
  assert.ok(data.data.accessToken);
  assert.equal(data.data.user.email, 'dev@techverse.local');
  assert.equal(data.data.activeMembership.role, 'developer');
});

test('2. Authentication: Reject invalid password with 401', async () => {
  const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'dev@techverse.local',
      password: 'WrongPassword!',
    }),
  });

  assert.equal(res.status, 401);
  const data = (await res.json()) as any;
  assert.equal(data.success, false);
  assert.equal(data.error.code, 'INVALID_CREDENTIALS');
});

test('3. Role Boundary: Developer cannot access HR endpoints (403 Forbidden)', async () => {
  const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'dev@techverse.local',
      password: 'Password123!',
    }),
  });
  const loginData = (await loginRes.json()) as any;
  const token = loginData.data.accessToken;
  const companyId = loginData.data.activeCompany.id;

  // Try to access HR employees endpoint with Developer token
  const hrRes = await fetch(`${baseUrl}/api/v1/hr/employees`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Company-Id': companyId,
      'X-Active-Role': 'developer',
    },
  });

  assert.equal(hrRes.status, 403);
  const data = (await hrRes.json()) as any;
  assert.equal(data.success, false);
  assert.equal(data.error.code, 'ROLE_MISMATCH');
});

test('4. Tenant Isolation: User cannot use valid token against a company they do not belong to', async () => {
  const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@cloudpeak.local', // CloudPeak only
      password: 'Password123!',
    }),
  });
  const loginData = (await loginRes.json()) as any;
  const token = loginData.data.accessToken;

  // Try to query TechVerse solutions with CloudPeak user
  const devLoginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'dev@techverse.local',
      password: 'Password123!',
    }),
  });
  const devData = (await devLoginRes.json()) as any;
  const techverseCompanyId = devData.data.activeCompany.id;

  const res = await fetch(`${baseUrl}/api/v1/admin/company/settings`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Company-Id': techverseCompanyId,
      'X-Active-Role': 'admin',
    },
  });

  assert.equal(res.status, 403);
  const data = (await res.json()) as any;
  assert.equal(data.success, false);
  assert.equal(data.error.code, 'ROLE_MEMBERSHIP_NOT_FOUND');
});

test('5. Workflow: Developer logs time and submits timesheet', async () => {
  const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'dev@techverse.local',
      password: 'Password123!',
    }),
  });
  const loginData = (await loginRes.json()) as any;
  const token = loginData.data.accessToken;
  const companyId = loginData.data.activeCompany.id;

  const tasksRes = await fetch(`${baseUrl}/api/v1/developer/my/tasks`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Company-Id': companyId,
      'X-Active-Role': 'developer',
    },
  });
  const tasksData = (await tasksRes.json()) as any;
  assert.equal(tasksRes.status, 200);
  assert.ok(tasksData.data.length > 0);
  const task = tasksData.data[0];

  // Log 120 minutes of time
  const logRes = await fetch(`${baseUrl}/api/v1/developer/timesheets/log`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Company-Id': companyId,
      'X-Active-Role': 'developer',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      date: '2026-11-24',
      projectId: task.projectId._id,
      taskId: task._id,
      durationMinutes: 120,
      isBillable: true,
      description: 'Automated test time log for sprint feature',
    }),
  });

  assert.equal(logRes.status, 200);
  const logData = (await logRes.json()) as any;
  assert.equal(logData.success, true);
});

test('6. Workflow: Candidate accepts job offer', async () => {
  const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'candidate@gmail.com',
      password: 'Password123!',
    }),
  });
  const loginData = (await loginRes.json()) as any;
  const token = loginData.data.accessToken;

  const offersRes = await fetch(`${baseUrl}/api/v1/candidate/my/offers`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Active-Role': 'candidate',
    },
  });
  const offersData = (await offersRes.json()) as any;
  assert.equal(offersRes.status, 200);
  assert.ok(offersData.data.length > 0);
  const offer = offersData.data[0];

  // Ensure offer status is pending acceptance so test is idempotent
  const { JobApplicationModel } = await import('../src/shared/models/job-application.model');
  await JobApplicationModel.findByIdAndUpdate(offer._id, { status: 'OFFER_SENT' });

  const acceptRes = await fetch(`${baseUrl}/api/v1/candidate/my/offers/${offer._id}/accept`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Active-Role': 'candidate',
    },
  });

  assert.equal(acceptRes.status, 200);
  const acceptData = (await acceptRes.json()) as any;
  assert.equal(acceptData.data.status, 'OFFER_ACCEPTED');
});
