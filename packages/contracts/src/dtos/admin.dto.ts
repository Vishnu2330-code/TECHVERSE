import { RoleSlug, MembershipStatusType } from '../enums';

export interface CompanySettingsDto {
  id: string;
  legalName: string;
  slug: string;
  currency: string;
  timezone: string;
  billingSettings: {
    taxId?: string;
    invoicePrefix: string;
    paymentTermsDays: number;
    billingEmail: string;
  };
  status: string;
}

export interface UpdateCompanySettingsDto {
  legalName?: string;
  currency?: string;
  timezone?: string;
  billingSettings?: {
    taxId?: string;
    invoicePrefix?: string;
    paymentTermsDays?: number;
    billingEmail?: string;
  };
}

export interface InviteUserRequestDto {
  email: string;
  fullName: string;
  role: RoleSlug;
  department?: string;
  clientOrgId?: string;
}

export interface UpdateMembershipRoleDto {
  role: RoleSlug;
  department?: string;
}

export interface UpdateMembershipStatusDto {
  status: MembershipStatusType;
}

export interface AuditLogDto {
  id: string;
  actorUserId: string;
  actorName: string;
  actorRole: RoleSlug;
  action: string;
  targetResource: string;
  targetId?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}
