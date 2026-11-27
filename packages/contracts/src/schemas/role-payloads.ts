import { z } from 'zod';
import { RoleSlugs, TaskPriority, PaymentMethod, AssetCategory } from '../enums';

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const SwitchContextSchema = z.object({
  companyId: z.string().min(1),
  role: z.enum(RoleSlugs),
});

export const UpdateCompanySettingsSchema = z.object({
  legalName: z.string().min(1).optional(),
  currency: z.string().length(3).optional(),
  timezone: z.string().min(1).optional(),
  billingSettings: z
    .object({
      taxId: z.string().optional(),
      invoicePrefix: z.string().optional(),
      paymentTermsDays: z.number().int().min(0).optional(),
      billingEmail: z.string().email().optional(),
    })
    .optional(),
});

export const InviteUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(1),
  role: z.enum(RoleSlugs),
  department: z.string().optional(),
  clientOrgId: z.string().optional(),
});

export const CreateJobOpeningSchema = z.object({
  title: z.string().min(1),
  department: z.string().min(1),
  employmentType: z.string().min(1),
  requirements: z.array(z.string()).default([]),
  minExperienceYears: z.number().min(0).default(0),
  salaryMinCents: z.number().int().min(0),
  salaryMaxCents: z.number().int().min(0),
  currency: z.string().length(3).default('USD'),
});

export const ScheduleInterviewSchema = z.object({
  applicationId: z.string().min(1),
  scheduledAt: z.string().datetime(),
  interviewerUserId: z.string().min(1),
  meetingLink: z.string().url(),
  roundName: z.string().min(1),
});

export const PrepareOfferSchema = z.object({
  applicationId: z.string().min(1),
  salaryCents: z.number().int().positive(),
  currency: z.string().length(3).default('USD'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().optional(),
});

export const CreateEmployeeSchema = z.object({
  userId: z.string().min(1),
  employeeCode: z.string().min(1),
  jobTitle: z.string().min(1),
  department: z.string().min(1),
  reportsToUserId: z.string().optional(),
  joinedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  baseSalaryCents: z.number().int().min(0),
  allowanceCents: z.number().int().min(0).default(0),
  currency: z.string().length(3).default('USD'),
});

export const ClockInOutSchema = z.object({
  location: z
    .object({
      latitude: z.number(),
      longitude: z.number(),
    })
    .optional(),
  notes: z.string().optional(),
});

export const RequestAttendanceCorrectionSchema = z.object({
  attendanceRecordId: z.string().min(1),
  requestedCheckIn: z.string().datetime(),
  requestedCheckOut: z.string().datetime(),
  reason: z.string().min(5),
});

export const ReviewAttendanceCorrectionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z.string().optional(),
});

export const ConfigureSalaryStructureSchema = z.object({
  employeeProfileId: z.string().min(1),
  baseSalaryCents: z.number().int().min(0),
  allowanceCents: z.number().int().min(0),
  deductionsCents: z.number().int().min(0),
  currency: z.string().length(3).default('USD'),
});

export const ExecutePayrollRunSchema = z.object({
  periodId: z.string().min(1),
});

export const CreateProjectSchema = z.object({
  clientOrgId: z.string().min(1),
  name: z.string().min(1),
  code: z.string().min(1),
  description: z.string().optional(),
  budgetCents: z.number().int().min(0),
  currency: z.string().length(3).default('USD'),
  billingType: z.enum(['FIXED_FEE', 'TIME_AND_MATERIALS']),
  projectManagerUserId: z.string().min(1),
  teamMemberUserIds: z.array(z.string()).default([]),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const StaffProjectSchema = z.object({
  teamMemberUserIds: z.array(z.string()),
});

export const CreateMilestoneSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  amountCents: z.number().int().min(0),
  currency: z.string().length(3).default('USD'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const CreateTaskSchema = z.object({
  projectId: z.string().min(1),
  milestoneId: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  assignedToUserId: z.string().optional(),
  priority: z.enum(Object.values(TaskPriority) as [string, ...string[]]),
  estimatedMinutes: z.number().int().min(0),
});

export const LogTimeSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  projectId: z.string().min(1),
  taskId: z.string().optional(),
  durationMinutes: z.number().int().positive(),
  isBillable: z.boolean().default(true),
  description: z.string().min(1),
});

export const GenerateInvoiceSchema = z.object({
  clientOrgId: z.string().min(1),
  projectId: z.string().optional(),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  currency: z.string().length(3).default('USD'),
  includeTimesheetEntryIds: z.array(z.string()).optional(),
  includeMilestoneIds: z.array(z.string()).optional(),
  customLineItems: z
    .array(
      z.object({
        description: z.string().min(1),
        quantity: z.number().positive(),
        unitPriceCents: z.number().int().min(0),
      })
    )
    .optional(),
});

export const RecordPaymentSchema = z.object({
  amountCents: z.number().int().positive(),
  currency: z.string().length(3).default('USD'),
  method: z.enum(Object.values(PaymentMethod) as [string, ...string[]]),
  reference: z.string().min(1),
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().optional(),
});

export const CreateAssetSchema = z.object({
  assetTag: z.string().min(1),
  serialNumber: z.string().min(1),
  name: z.string().min(1),
  category: z.enum(Object.values(AssetCategory) as [string, ...string[]]),
  purchaseCostCents: z.number().int().min(0),
  currency: z.string().length(3).default('USD'),
  conditionNotes: z.string().optional(),
});

export const AssignAssetSchema = z.object({
  userId: z.string().min(1),
  conditionNotes: z.string().optional(),
});

export const ReturnAssetSchema = z.object({
  conditionNotes: z.string().min(1),
  needsMaintenance: z.boolean().default(false),
});
