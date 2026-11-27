import { TimesheetWeekStatusType } from '../enums';

export interface TimesheetEntryDto {
  id: string;
  date: string; // YYYY-MM-DD
  projectId: string;
  projectName: string;
  taskId?: string;
  taskTitle?: string;
  durationMinutes: number;
  isBillable: boolean;
  description: string;
  invoiceId?: string;
}

export interface TimesheetWeekDto {
  id: string;
  companyId: string;
  userId: string;
  userName: string;
  weekStartDate: string; // YYYY-MM-DD
  status: TimesheetWeekStatusType;
  totalMinutes: number;
  approvedByUserId?: string;
  entries: TimesheetEntryDto[];
}

export interface LogTimeDto {
  date: string;
  projectId: string;
  taskId?: string;
  durationMinutes: number;
  isBillable: boolean;
  description: string;
}

export interface SubmitTimesheetWeekDto {
  weekStartDate: string;
}

export interface ReviewTimesheetDto {
  status: 'APPROVED' | 'REJECTED';
  reviewNote?: string;
}
