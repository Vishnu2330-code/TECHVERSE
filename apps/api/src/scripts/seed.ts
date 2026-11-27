import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../shared/services/database';
import {
  UserModel,
  CompanyModel,
  MembershipModel,
  ClientOrgModel,
  EmployeeProfileModel,
  JobOpeningModel,
  JobApplicationModel,
  OnboardingChecklistModel,
  AttendanceRecordModel,
  PayrollPeriodModel,
  PayrollRunModel,
  PayslipModel,
  ProjectModel,
  MilestoneModel,
  TaskModel,
  TimesheetWeekModel,
  InvoiceModel,
  AssetModel,
} from '../shared/models';

async function seed() {
  console.log('--- SEEDING TECHVERSE DATABASE ---');
  await connectDatabase();

  // Clear existing collections for a clean, deterministic seed
  await Promise.all([
    UserModel.deleteMany({}),
    CompanyModel.deleteMany({}),
    MembershipModel.deleteMany({}),
    ClientOrgModel.deleteMany({}),
    EmployeeProfileModel.deleteMany({}),
    JobOpeningModel.deleteMany({}),
    JobApplicationModel.deleteMany({}),
    OnboardingChecklistModel.deleteMany({}),
    AttendanceRecordModel.deleteMany({}),
    PayrollPeriodModel.deleteMany({}),
    PayrollRunModel.deleteMany({}),
    PayslipModel.deleteMany({}),
    ProjectModel.deleteMany({}),
    MilestoneModel.deleteMany({}),
    TaskModel.deleteMany({}),
    TimesheetWeekModel.deleteMany({}),
    InvoiceModel.deleteMany({}),
    AssetModel.deleteMany({}),
  ]);

  const defaultPassword = 'Password123!';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // 1. Create Companies (Multi-Tenant Isolation)
  const techverseCompany = await CompanyModel.create({
    legalName: 'TechVerse Solutions Inc.',
    slug: 'techverse-solutions',
    currency: 'USD',
    timezone: 'America/New_York',
    billingSettings: {
      taxId: 'US-849204192',
      invoicePrefix: 'TVS-',
      paymentTermsDays: 30,
      billingEmail: 'billing@techverse.local',
    },
    status: 'ACTIVE',
  });

  const cloudpeakCompany = await CompanyModel.create({
    legalName: 'CloudPeak Systems',
    slug: 'cloudpeak-systems',
    currency: 'USD',
    timezone: 'America/Chicago',
    billingSettings: {
      taxId: 'US-993820194',
      invoicePrefix: 'CPS-',
      paymentTermsDays: 15,
      billingEmail: 'finance@cloudpeak.local',
    },
    status: 'ACTIVE',
  });

  console.log(`[Seed] Created Companies: ${techverseCompany.legalName}, ${cloudpeakCompany.legalName}`);

  // 2. Create Client Organizations
  const acmeClientOrg = await ClientOrgModel.create({
    companyId: techverseCompany._id,
    name: 'Acme Retail Corp',
    billingEmail: 'ap@acmeretail.com',
    taxNumber: 'ACME-90210',
    currency: 'USD',
    status: 'ACTIVE',
  });

  const novaClientOrg = await ClientOrgModel.create({
    companyId: techverseCompany._id,
    name: 'Nova Dynamics Ltd',
    billingEmail: 'finance@novadynamics.com',
    currency: 'USD',
    status: 'ACTIVE',
  });

  // Client Org for Tenant 2 (Isolation Test)
  const skylineClientOrg = await ClientOrgModel.create({
    companyId: cloudpeakCompany._id,
    name: 'Skyline Media Group',
    billingEmail: 'accounts@skylinemedia.com',
    currency: 'USD',
    status: 'ACTIVE',
  });

  // 3. Create Seed Users for All 13 Roles
  const usersData = [
    { email: 'ceo@techverse.local', fullName: 'Elena Vance (CEO)', role: 'ceo', dept: 'Executive' },
    { email: 'admin@techverse.local', fullName: 'Arthur Vance (Admin)', role: 'admin', dept: 'Operations' },
    { email: 'hr@techverse.local', fullName: 'Hannah Reed (HR)', role: 'hr', dept: 'Human Resources' },
    { email: 'recruiter@techverse.local', fullName: 'Rachel Vance (Recruiter)', role: 'recruiter', dept: 'Talent' },
    { email: 'payroll.officer@techverse.local', fullName: 'Peter Owen (Payroll)', role: 'payroll-officer', dept: 'Payroll' },
    { email: 'finance.officer@techverse.local', fullName: 'Fiona O’Connor (Finance)', role: 'finance-officer', dept: 'Finance' },
    { email: 'pm@techverse.local', fullName: 'Paul Miller (Project Manager)', role: 'project-manager', dept: 'Delivery' },
    { email: 'lead@techverse.local', fullName: 'Liam Torres (Team Lead)', role: 'team-lead', dept: 'Engineering' },
    { email: 'dev@techverse.local', fullName: 'David Kim (Senior Developer)', role: 'developer', dept: 'Engineering' },
    { email: 'employee@techverse.local', fullName: 'Emma Clark (General Staff)', role: 'employee', dept: 'Customer Support' },
    { email: 'asset.manager@techverse.local', fullName: 'Alan Morris (Asset Manager)', role: 'asset-manager', dept: 'IT Infrastructure' },
    { email: 'client@acmeretail.com', fullName: 'Catherine Lowe (Client Representative)', role: 'client', dept: 'External Client', clientOrgId: acmeClientOrg._id },
    { email: 'candidate@gmail.com', fullName: 'Claire Adams (Candidate)', role: 'candidate', dept: 'Applicant' },
    // CloudPeak Admin (for testing multi-tenant isolation)
    { email: 'admin@cloudpeak.local', fullName: 'Cassandra Cole (CloudPeak Admin)', role: 'admin', dept: 'Executive', companyId: cloudpeakCompany._id },
  ];

  const userMap = new Map<string, any>();

  for (const u of usersData) {
    const user = await UserModel.create({
      email: u.email,
      fullName: u.fullName,
      passwordHash,
      isSystemAdmin: u.role === 'admin',
    });
    userMap.set(u.email, user);

    const targetCompanyId = u.companyId || techverseCompany._id;

    await MembershipModel.create({
      companyId: targetCompanyId,
      userId: user._id,
      role: u.role,
      department: u.dept,
      clientOrgId: u.clientOrgId,
      status: 'ACTIVE',
    });
  }

  console.log(`[Seed] Seeded ${userMap.size} users with strict role memberships.`);

  // 4. Create Employee Profiles
  const devUser = userMap.get('dev@techverse.local');
  const leadUser = userMap.get('lead@techverse.local');
  const empUser = userMap.get('employee@techverse.local');

  const devProfile = await EmployeeProfileModel.create({
    companyId: techverseCompany._id,
    userId: devUser._id,
    employeeCode: 'TV-00102',
    jobTitle: 'Senior Full Stack Developer',
    department: 'Engineering',
    reportsTo: leadUser._id,
    employmentStatus: 'ACTIVE',
    joinedDate: new Date('2024-01-15'),
    salaryStructure: {
      baseSalaryCents: 850000, // $8,500.00 / mo
      allowanceCents: 50000,
      deductionsCents: 0,
      currency: 'USD',
    },
  });

  const leadProfile = await EmployeeProfileModel.create({
    companyId: techverseCompany._id,
    userId: leadUser._id,
    employeeCode: 'TV-00045',
    jobTitle: 'Engineering Team Lead',
    department: 'Engineering',
    employmentStatus: 'ACTIVE',
    joinedDate: new Date('2023-03-01'),
    salaryStructure: {
      baseSalaryCents: 1050000, // $10,500.00 / mo
      allowanceCents: 75000,
      deductionsCents: 0,
      currency: 'USD',
    },
  });

  const empProfile = await EmployeeProfileModel.create({
    companyId: techverseCompany._id,
    userId: empUser._id,
    employeeCode: 'TV-00210',
    jobTitle: 'Customer Success Specialist',
    department: 'Customer Support',
    employmentStatus: 'ACTIVE',
    joinedDate: new Date('2024-06-01'),
    salaryStructure: {
      baseSalaryCents: 450000, // $4,500.00 / mo
      allowanceCents: 25000,
      deductionsCents: 0,
      currency: 'USD',
    },
  });

  // 5. Create Onboarding Checklist
  await OnboardingChecklistModel.create({
    companyId: techverseCompany._id,
    employeeProfileId: empProfile._id,
    status: 'IN_PROGRESS',
    tasks: [
      { title: 'Sign Employment Agreement & IP Assignment', category: 'HR', isCompleted: true, completedAt: new Date() },
      { title: 'Setup Google Workspace & GitHub 2FA', category: 'IT', isCompleted: true, completedAt: new Date() },
      { title: 'Submit W-4 and Direct Deposit Details', category: 'FINANCE', isCompleted: true, completedAt: new Date() },
      { title: 'Complete SOC2 Security Training', category: 'SECURITY', isCompleted: false },
    ],
  });

  // 6. Recruitment Pipeline: Job Opening & Application
  const jobOpening = await JobOpeningModel.create({
    companyId: techverseCompany._id,
    title: 'Senior React / React Native Architect',
    department: 'Engineering',
    employmentType: 'Full-Time',
    status: 'PUBLISHED',
    requirements: ['React 18', 'TypeScript', 'Expo SDK', 'TailwindCSS'],
    minExperienceYears: 5,
    salaryRange: {
      minCents: 11000000, // $110,000 / yr
      maxCents: 14500000, // $145,000 / yr
      currency: 'USD',
    },
  });

  const candidateUser = userMap.get('candidate@gmail.com');
  await JobApplicationModel.create({
    companyId: techverseCompany._id,
    jobOpeningId: jobOpening._id,
    candidateUserId: candidateUser._id,
    status: 'OFFER_SENT',
    resumeUrl: 'https://cdn.techverse.local/resumes/claire_adams.pdf',
    stageNotes: 'Exceptional system architecture knowledge and Expo experience.',
    interviews: [
      {
        scheduledAt: new Date('2026-11-20T14:00:00Z'),
        interviewerUserId: leadUser._id,
        meetingLink: 'https://meet.techverse.local/rec-982',
        roundName: 'Technical Architecture & Coding',
        feedback: 'Strong hire. Deep mastery of mobile workflows and state management.',
      },
    ],
    offerDetails: {
      salaryCents: 12500000, // $125,000
      currency: 'USD',
      startDate: new Date('2026-12-15'),
      expiryDate: new Date('2026-12-01'),
      notes: 'Standard 401(k) match and health coverage included.',
    },
  });

  // 7. Projects, Milestones & Tasks
  const pmUser = userMap.get('pm@techverse.local');
  const projectAlpha = await ProjectModel.create({
    companyId: techverseCompany._id,
    clientOrgId: acmeClientOrg._id,
    name: 'Acme Omnichannel E-Commerce Platform',
    code: 'ACME-OMNI',
    description: 'Next-generation web portal and Expo mobile shopping application.',
    budgetCents: 18000000, // $180,000.00
    currency: 'USD',
    billingType: 'TIME_AND_MATERIALS',
    status: 'ACTIVE',
    projectManagerUserId: pmUser._id,
    teamMemberUserIds: [leadUser._id, devUser._id],
    startDate: new Date('2026-09-01'),
  });

  const milestone1 = await MilestoneModel.create({
    companyId: techverseCompany._id,
    projectId: projectAlpha._id,
    title: 'Phase 1: Architecture & Auth Microservices',
    amountCents: 4500000,
    currency: 'USD',
    dueDate: new Date('2026-10-31'),
    status: 'CLIENT_APPROVED',
    clientSignoffAt: new Date('2026-11-02'),
    clientSignoffNotes: 'All auth flows verified on web and staging mobile build.',
  });

  const milestone2 = await MilestoneModel.create({
    companyId: techverseCompany._id,
    projectId: projectAlpha._id,
    title: 'Phase 2: Checkout Engine & Payment Gateway',
    amountCents: 6000000,
    currency: 'USD',
    dueDate: new Date('2026-12-15'),
    status: 'IN_PROGRESS',
  });

  const task1 = await TaskModel.create({
    companyId: techverseCompany._id,
    projectId: projectAlpha._id,
    milestoneId: milestone2._id,
    title: 'Implement Stripe Elements & Apple Pay Checkout',
    description: 'Integrate native payments SDK in mobile and web checkout sheets.',
    assignedToUserId: devUser._id,
    reporterUserId: leadUser._id,
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    estimatedMinutes: 1440,
    loggedMinutes: 960,
  });

  const task2 = await TaskModel.create({
    companyId: techverseCompany._id,
    projectId: projectAlpha._id,
    milestoneId: milestone2._id,
    title: 'Order Tracking Real-time WebSocket Service',
    assignedToUserId: devUser._id,
    reporterUserId: leadUser._id,
    priority: 'MEDIUM',
    status: 'TODO',
    estimatedMinutes: 720,
    loggedMinutes: 0,
  });

  // 8. Timesheets
  await TimesheetWeekModel.create({
    companyId: techverseCompany._id,
    userId: devUser._id,
    weekStartDate: '2026-11-17',
    status: 'APPROVED',
    totalMinutes: 2400,
    approvedByUserId: leadUser._id,
    entries: [
      {
        date: '2026-11-17',
        projectId: projectAlpha._id,
        taskId: task1._id,
        durationMinutes: 480,
        isBillable: true,
        description: 'Designed Stripe webhook listeners and idempotency handlers.',
      },
      {
        date: '2026-11-18',
        projectId: projectAlpha._id,
        taskId: task1._id,
        durationMinutes: 480,
        isBillable: true,
        description: 'Implemented 3D Secure fallback on mobile webview.',
      },
      {
        date: '2026-11-19',
        projectId: projectAlpha._id,
        taskId: task1._id,
        durationMinutes: 480,
        isBillable: true,
        description: 'Tested edge failure modes with sandbox test credit cards.',
      },
    ],
  });

  // 9. Invoices & Payments
  const financeUser = userMap.get('finance.officer@techverse.local');
  await InvoiceModel.create({
    companyId: techverseCompany._id,
    clientOrgId: acmeClientOrg._id,
    projectId: projectAlpha._id,
    invoiceNumber: 'TVS-00001',
    issueDate: new Date('2026-11-05'),
    dueDate: new Date('2026-12-05'),
    status: 'ISSUED',
    currency: 'USD',
    subtotalCents: 4500000,
    taxCents: 450000,
    totalCents: 4950000,
    lineItems: [
      {
        description: 'Milestone 1: Architecture & Auth Microservices',
        quantity: 1,
        unitPriceCents: 4500000,
        totalCents: 4500000,
        milestoneId: milestone1._id,
      },
    ],
    paymentRecords: [],
  });

  // 10. Attendance Records
  for (let d = 17; d <= 25; d++) {
    const dayStr = `2026-11-${String(d).padStart(2, '0')}`;
    await AttendanceRecordModel.create({
      companyId: techverseCompany._id,
      userId: devUser._id,
      date: dayStr,
      checkInTime: new Date(`${dayStr}T09:00:00Z`),
      checkOutTime: new Date(`${dayStr}T17:30:00Z`),
      totalMinutesWorked: 510,
      status: 'PRESENT',
      isApproved: true,
    });
  }

  // 11. Payroll Period, Run & Payslips
  const payrollPeriod = await PayrollPeriodModel.create({
    companyId: techverseCompany._id,
    name: 'November 2026 Monthly Payroll',
    startDate: new Date('2026-11-01'),
    endDate: new Date('2026-11-30'),
    status: 'PROCESSING',
  });

  const payrollUser = userMap.get('payroll.officer@techverse.local');
  const ceoUser = userMap.get('ceo@techverse.local');

  const payrollRun = await PayrollRunModel.create({
    companyId: techverseCompany._id,
    periodId: payrollPeriod._id,
    status: 'SUBMITTED_FOR_REVIEW',
    totalGrossCents: 2475000, // Total of dev + lead + emp
    totalDeductionsCents: 247500,
    totalNetCents: 2227500,
    currency: 'USD',
    initiatedByUserId: payrollUser._id,
    version: 1,
  });

  await PayslipModel.create({
    companyId: techverseCompany._id,
    payrollRunId: payrollRun._id,
    userId: devUser._id,
    employeeProfileId: devProfile._id,
    grossSalaryCents: 900000,
    deductionsCents: 90000,
    netSalaryCents: 810000,
    currency: 'USD',
    status: 'DRAFT',
    immutableSnapshot: {
      daysWorked: 22,
      baseCents: 850000,
      allowancesCents: 50000,
      taxCents: 90000,
      calculatedAt: new Date(),
    },
  });

  // 12. Asset Management
  await AssetModel.create({
    companyId: techverseCompany._id,
    assetTag: 'AST-MBP-001',
    serialNumber: 'C02G4109MD6T',
    name: 'Apple MacBook Pro 16" M3 Max 64GB',
    category: 'LAPTOP',
    status: 'ASSIGNED',
    assignedToUserId: devUser._id,
    assignedDate: new Date('2024-01-16'),
    purchaseCostCents: 399900,
    currency: 'USD',
    conditionNotes: 'Brand new, deployed with FileVault full disk encryption.',
    maintenanceHistory: [],
  });

  await AssetModel.create({
    companyId: techverseCompany._id,
    assetTag: 'AST-MON-012',
    serialNumber: 'DELL-U2723QE-881',
    name: 'Dell UltraSharp 27" 4K USB-C Hub Monitor',
    category: 'MONITOR',
    status: 'IN_STOCK',
    purchaseCostCents: 58000,
    currency: 'USD',
    maintenanceHistory: [],
  });

  console.log('\n--- SEEDING COMPLETED SUCCESSFULLY ---');
  console.log(`Company 1 (TechVerse): ${techverseCompany._id}`);
  console.log(`Company 2 (CloudPeak): ${cloudpeakCompany._id}`);
  console.log(`Default Seed Password: "${defaultPassword}" for all accounts.`);
  console.log('--------------------------------------\n');

  await disconnectDatabase();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
