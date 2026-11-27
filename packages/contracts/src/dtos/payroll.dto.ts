import { PayrollRunStatusType, PayslipStatusType } from '../enums';

export interface SalaryStructureDto {
  id: string;
  companyId: string;
  employeeProfileId: string;
  baseSalaryCents: number;
  allowanceCents: number;
  deductionsCents: number;
  currency: string;
  effectiveFrom: string;
}

export interface ConfigureSalaryStructureDto {
  employeeProfileId: string;
  baseSalaryCents: number;
  allowanceCents: number;
  deductionsCents: number;
  currency: string;
}

export interface PayrollPeriodDto {
  id: string;
  companyId: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'OPEN' | 'PROCESSING' | 'LOCKED';
}

export interface PayrollRunDto {
  id: string;
  companyId: string;
  periodId: string;
  periodName: string;
  status: PayrollRunStatusType;
  totalGrossCents: number;
  totalDeductionsCents: number;
  totalNetCents: number;
  currency: string;
  initiatedByUserId: string;
  approvedByUserId?: string;
  version: number;
  createdAt: string;
}

export interface ExecutePayrollRunDto {
  periodId: string;
}

export interface PayslipDto {
  id: string;
  companyId: string;
  payrollRunId: string;
  userId: string;
  employeeName: string;
  employeeCode: string;
  periodName: string;
  grossSalaryCents: number;
  deductionsCents: number;
  netSalaryCents: number;
  currency: string;
  status: PayslipStatusType;
  issuedAt?: string;
  immutableSnapshot?: {
    daysWorked: number;
    baseCents: number;
    allowancesCents: number;
    taxCents: number;
  };
}

export interface ApprovePayrollRunDto {
  notes?: string;
}
