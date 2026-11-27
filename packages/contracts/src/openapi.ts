export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'TECHVERSE IT Company ERP API',
    version: '1.0.0',
    description:
      'Enterprise REST API contract for TECHVERSE. Enforces strict role isolation with dedicated namespaces for 13 enterprise roles.',
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local development server',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      CompanyHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Company-Id',
      },
      ActiveRoleHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Active-Role',
      },
    },
  },
  paths: {
    '/api/v1/auth/login': {
      post: {
        operationId: 'auth_login',
        summary: 'Authenticate user credentials',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          '200': { description: 'Authenticated successfully' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/v1/session/me': {
      get: {
        operationId: 'session_me',
        summary: 'Retrieve active user and membership context',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Session details' },
        },
      },
    },
    '/api/v1/session/switch-context': {
      post: {
        operationId: 'session_switch_context',
        summary: 'Switch active company or active role',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  companyId: { type: 'string' },
                  role: { type: 'string' },
                },
                required: ['companyId', 'role'],
              },
            },
          },
        },
        responses: {
          '200': { description: 'Switched context successfully' },
        },
      },
    },
    '/api/v1/ceo/dashboard/kpis': {
      get: {
        operationId: 'ceo_get_kpis',
        summary: 'Get CEO executive KPIs',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Company executive metrics' } },
      },
    },
    '/api/v1/admin/company/settings': {
      get: {
        operationId: 'admin_get_settings',
        summary: 'Get company settings',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Company settings' } },
      },
      put: {
        operationId: 'admin_update_settings',
        summary: 'Update company settings',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Updated company settings' } },
      },
    },
    '/api/v1/hr/employees': {
      get: {
        operationId: 'hr_list_employees',
        summary: 'List all company employees',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Employee directory' } },
      },
      post: {
        operationId: 'hr_create_employee',
        summary: 'Create employee profile',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '201': { description: 'Created employee' } },
      },
    },
    '/api/v1/recruiter/openings': {
      get: {
        operationId: 'recruiter_list_openings',
        summary: 'List job openings',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Job openings' } },
      },
      post: {
        operationId: 'recruiter_create_opening',
        summary: 'Create job opening',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '201': { description: 'Created opening' } },
      },
    },
    '/api/v1/payroll-officer/runs/execute': {
      post: {
        operationId: 'payroll_execute_run',
        summary: 'Generate payroll calculation snapshot',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '201': { description: 'Draft payroll run' } },
      },
    },
    '/api/v1/finance-officer/invoices/generate': {
      post: {
        operationId: 'finance_generate_invoice',
        summary: 'Generate invoice from billable records',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '201': { description: 'Generated invoice' } },
      },
    },
    '/api/v1/project-manager/projects': {
      get: {
        operationId: 'pm_list_projects',
        summary: 'List managed projects',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Project list' } },
      },
    },
    '/api/v1/team-lead/team/tasks': {
      get: {
        operationId: 'lead_list_tasks',
        summary: 'List team sprint tasks',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Team task board' } },
      },
    },
    '/api/v1/developer/my/tasks': {
      get: {
        operationId: 'dev_list_my_tasks',
        summary: 'List tasks assigned to active developer',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Assigned tasks' } },
      },
    },
    '/api/v1/employee/attendance/clock-in': {
      post: {
        operationId: 'emp_clock_in',
        summary: 'Clock in for daily work',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Clocked in' } },
      },
    },
    '/api/v1/asset-manager/inventory': {
      get: {
        operationId: 'asset_list_inventory',
        summary: 'List company hardware assets',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Asset inventory' } },
      },
    },
    '/api/v1/client/portal/projects': {
      get: {
        operationId: 'client_list_projects',
        summary: 'List active client projects',
        security: [{ BearerAuth: [], CompanyHeader: [], ActiveRoleHeader: [] }],
        responses: { '200': { description: 'Client project list' } },
      },
    },
    '/api/v1/candidate/my/applications': {
      get: {
        operationId: 'candidate_list_applications',
        summary: 'List candidate applications',
        security: [{ BearerAuth: [] }],
        responses: { '200': { description: 'Candidate applications' } },
      },
    },
  },
};
