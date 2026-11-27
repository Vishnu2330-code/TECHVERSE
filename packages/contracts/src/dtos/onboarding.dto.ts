import { OnboardingChecklistStatusType, EmploymentStatusType } from '../enums';

export interface EmployeeProfileDto {
  id: string;
  companyId: string;
  userId: string;
  fullName: string;
  email: string;
  employeeCode: string;
  jobTitle: string;
  department: string;
  reportsToUserId?: string;
  reportsToName?: string;
  employmentStatus: EmploymentStatusType;
  joinedDate: string;
  createdAt: string;
}

export interface CreateEmployeeDto {
  userId: string;
  employeeCode: string;
  jobTitle: string;
  department: string;
  reportsToUserId?: string;
  joinedDate: string;
  baseSalaryCents: number;
  allowanceCents: number;
  currency: string;
}

export interface OnboardingChecklistDto {
  id: string;
  companyId: string;
  employeeProfileId: string;
  employeeName: string;
  status: OnboardingChecklistStatusType;
  tasks: Array<{
    id: string;
    title: string;
    category: 'IT' | 'HR' | 'FINANCE' | 'SECURITY';
    isCompleted: boolean;
    completedAt?: string;
    completedByUserId?: string;
  }>;
  createdAt: string;
}

export interface UpdateOnboardingTaskDto {
  taskId: string;
  isCompleted: boolean;
}

export interface OffboardEmployeeDto {
  terminationDate: string;
  reason: string;
  clearanceNotes?: string;
}
