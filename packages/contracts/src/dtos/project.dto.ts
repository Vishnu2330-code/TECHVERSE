import { ProjectStatusType, MilestoneStatusType, TaskStatusType, TaskPriorityType } from '../enums';

export interface ProjectDto {
  id: string;
  companyId: string;
  clientOrgId: string;
  clientOrgName: string;
  name: string;
  code: string;
  description?: string;
  budgetCents: number;
  currency: string;
  billingType: 'FIXED_FEE' | 'TIME_AND_MATERIALS';
  status: ProjectStatusType;
  projectManagerUserId: string;
  projectManagerName: string;
  teamMemberUserIds: string[];
  startDate: string;
  endDate?: string;
}

export interface CreateProjectDto {
  clientOrgId: string;
  name: string;
  code: string;
  description?: string;
  budgetCents: number;
  currency: string;
  billingType: 'FIXED_FEE' | 'TIME_AND_MATERIALS';
  projectManagerUserId: string;
  teamMemberUserIds?: string[];
  startDate: string;
  endDate?: string;
}

export interface StaffProjectDto {
  teamMemberUserIds: string[];
}

export interface MilestoneDto {
  id: string;
  companyId: string;
  projectId: string;
  projectName: string;
  title: string;
  description?: string;
  amountCents: number;
  currency: string;
  dueDate: string;
  status: MilestoneStatusType;
  clientSignoffAt?: string;
  clientSignoffNotes?: string;
}

export interface CreateMilestoneDto {
  projectId: string;
  title: string;
  description?: string;
  amountCents: number;
  currency: string;
  dueDate: string;
}

export interface TaskDto {
  id: string;
  companyId: string;
  projectId: string;
  projectName: string;
  milestoneId?: string;
  title: string;
  description?: string;
  assignedToUserId?: string;
  assignedToName?: string;
  reporterUserId: string;
  priority: TaskPriorityType;
  status: TaskStatusType;
  estimatedMinutes: number;
  loggedMinutes: number;
  createdAt: string;
}

export interface CreateTaskDto {
  projectId: string;
  milestoneId?: string;
  title: string;
  description?: string;
  assignedToUserId?: string;
  priority: TaskPriorityType;
  estimatedMinutes: number;
}

export interface UpdateTaskStatusDto {
  status: TaskStatusType;
  comment?: string;
}
