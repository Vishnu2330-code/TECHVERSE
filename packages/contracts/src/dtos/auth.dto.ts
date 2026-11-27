import { RoleSlug } from '../enums';

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface UserSummaryDto {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  isSystemAdmin: boolean;
}

export interface CompanySummaryDto {
  id: string;
  legalName: string;
  slug: string;
  currency: string;
  timezone: string;
}

export interface MembershipSummaryDto {
  id: string;
  companyId: string;
  companyName: string;
  role: RoleSlug;
  status: string;
  department?: string;
  clientOrgId?: string;
  assignedProjects?: string[];
  assignedTeams?: string[];
}

export interface LoginResponseDto {
  accessToken: string;
  user: UserSummaryDto;
  activeMembership: MembershipSummaryDto;
  availableMemberships: MembershipSummaryDto[];
  activeCompany: CompanySummaryDto;
}

export interface RefreshTokenResponseDto {
  accessToken: string;
}

export interface SwitchContextRequestDto {
  companyId: string;
  role: RoleSlug;
}

export interface SwitchContextResponseDto {
  accessToken: string;
  activeMembership: MembershipSummaryDto;
  activeCompany: CompanySummaryDto;
}

export interface SessionMeResponseDto {
  user: UserSummaryDto;
  activeMembership: MembershipSummaryDto;
  availableMemberships: MembershipSummaryDto[];
  activeCompany: CompanySummaryDto;
}
