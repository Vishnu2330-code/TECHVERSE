export const RoleSlugs = [
  'ceo',
  'admin',
  'hr',
  'recruiter',
  'payroll-officer',
  'finance-officer',
  'project-manager',
  'team-lead',
  'developer',
  'employee',
  'asset-manager',
  'client',
  'candidate',
] as const;

export type RoleSlug = (typeof RoleSlugs)[number];

export const RecordScopes = [
  'company',
  'department',
  'project',
  'team',
  'client_org',
  'own_record',
  'assigned_record',
] as const;

export type RecordScope = (typeof RecordScopes)[number];

export const MembershipStatus = {
  INVITED: 'INVITED',
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  DEACTIVATED: 'DEACTIVATED',
} as const;
export type MembershipStatusType = (typeof MembershipStatus)[keyof typeof MembershipStatus];

// Module 1: Recruitment Workflow States
export const JobOpeningStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  CLOSED: 'CLOSED',
  ARCHIVED: 'ARCHIVED',
} as const;
export type JobOpeningStatusType = (typeof JobOpeningStatus)[keyof typeof JobOpeningStatus];

export const JobApplicationStatus = {
  SUBMITTED: 'SUBMITTED',
  SCREENING: 'SCREENING',
  INTERVIEW_SCHEDULED: 'INTERVIEW_SCHEDULED',
  INTERVIEW_COMPLETED: 'INTERVIEW_COMPLETED',
  OFFER_PREPARED: 'OFFER_PREPARED',
  OFFER_SENT: 'OFFER_SENT',
  OFFER_ACCEPTED: 'OFFER_ACCEPTED',
  OFFER_REJECTED: 'OFFER_REJECTED',
  HIRED: 'HIRED',
  REJECTED: 'REJECTED',
} as const;
export type JobApplicationStatusType = (typeof JobApplicationStatus)[keyof typeof JobApplicationStatus];

// Module 2: Onboarding & Offboarding States
export const OnboardingChecklistStatus = {
  PRE_ONBOARDING: 'PRE_ONBOARDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
} as const;
export type OnboardingChecklistStatusType = (typeof OnboardingChecklistStatus)[keyof typeof OnboardingChecklistStatus];

export const EmploymentStatus = {
  PROBATION: 'PROBATION',
  ACTIVE: 'ACTIVE',
  RESIGNED: 'RESIGNED',
  TERMINATED: 'TERMINATED',
  OFFBOARDED: 'OFFBOARDED',
} as const;
export type EmploymentStatusType = (typeof EmploymentStatus)[keyof typeof EmploymentStatus];

// Module 3: Attendance States
export const AttendanceStatus = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  HALF_DAY: 'HALF_DAY',
  HOLIDAY: 'HOLIDAY',
  ON_LEAVE: 'ON_LEAVE',
} as const;
export type AttendanceStatusType = (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export const AttendanceCorrectionStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;
export type AttendanceCorrectionStatusType = (typeof AttendanceCorrectionStatus)[keyof typeof AttendanceCorrectionStatus];

// Module 4: Payroll States
export const PayrollRunStatus = {
  DRAFT: 'DRAFT',
  SUBMITTED_FOR_REVIEW: 'SUBMITTED_FOR_REVIEW',
  APPROVED: 'APPROVED',
  ISSUED: 'ISSUED',
  REJECTED: 'REJECTED',
} as const;
export type PayrollRunStatusType = (typeof PayrollRunStatus)[keyof typeof PayrollRunStatus];

export const PayslipStatus = {
  DRAFT: 'DRAFT',
  ISSUED: 'ISSUED',
  PAID: 'PAID',
} as const;
export type PayslipStatusType = (typeof PayslipStatus)[keyof typeof PayslipStatus];

// Module 5 & 6: Project & Task States
export const ProjectStatus = {
  PLANNING: 'PLANNING',
  ACTIVE: 'ACTIVE',
  ON_HOLD: 'ON_HOLD',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type ProjectStatusType = (typeof ProjectStatus)[keyof typeof ProjectStatus];

export const MilestoneStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  READY_FOR_REVIEW: 'READY_FOR_REVIEW',
  SUBMITTED_TO_CLIENT: 'SUBMITTED_TO_CLIENT',
  CLIENT_APPROVED: 'CLIENT_APPROVED',
  CLIENT_DISPUTED: 'CLIENT_DISPUTED',
  INVOICED: 'INVOICED',
} as const;
export type MilestoneStatusType = (typeof MilestoneStatus)[keyof typeof MilestoneStatus];

export const TaskPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;
export type TaskPriorityType = (typeof TaskPriority)[keyof typeof TaskPriority];

export const TaskStatus = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  IN_REVIEW: 'IN_REVIEW',
  ACCEPTED: 'ACCEPTED',
  BLOCKED: 'BLOCKED',
} as const;
export type TaskStatusType = (typeof TaskStatus)[keyof typeof TaskStatus];

// Module 7: Timesheets
export const TimesheetWeekStatus = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;
export type TimesheetWeekStatusType = (typeof TimesheetWeekStatus)[keyof typeof TimesheetWeekStatus];

// Module 8 & 9: Invoicing & Billing
export const InvoiceStatus = {
  DRAFT: 'DRAFT',
  ISSUED: 'ISSUED',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE',
  CANCELLED: 'CANCELLED',
} as const;
export type InvoiceStatusType = (typeof InvoiceStatus)[keyof typeof InvoiceStatus];

export const PaymentMethod = {
  BANK_TRANSFER: 'BANK_TRANSFER',
  STRIPE: 'STRIPE',
  CREDIT_CARD: 'CREDIT_CARD',
  CHECK: 'CHECK',
  LOCAL_WIRE: 'LOCAL_WIRE',
} as const;
export type PaymentMethodType = (typeof PaymentMethod)[keyof typeof PaymentMethod];

// Module 10: Asset Management
export const AssetCategory = {
  LAPTOP: 'LAPTOP',
  MONITOR: 'MONITOR',
  MOBILE_DEVICE: 'MOBILE_DEVICE',
  PERIPHERAL: 'PERIPHERAL',
  SERVER_HARDWARE: 'SERVER_HARDWARE',
} as const;
export type AssetCategoryType = (typeof AssetCategory)[keyof typeof AssetCategory];

export const AssetStatus = {
  IN_STOCK: 'IN_STOCK',
  ASSIGNED: 'ASSIGNED',
  RETURN_PENDING: 'RETURN_PENDING',
  IN_MAINTENANCE: 'IN_MAINTENANCE',
  RETIRED: 'RETIRED',
} as const;
export type AssetStatusType = (typeof AssetStatus)[keyof typeof AssetStatus];

// Notifications & Audits
export const NotificationCategory = {
  PAYROLL: 'PAYROLL',
  APPROVAL: 'APPROVAL',
  TASK: 'TASK',
  SECURITY: 'SECURITY',
  SYSTEM: 'SYSTEM',
} as const;
export type NotificationCategoryType = (typeof NotificationCategory)[keyof typeof NotificationCategory];
