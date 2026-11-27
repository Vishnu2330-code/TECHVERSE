import React, { createContext, useContext, useState } from 'react';
import { mobileApiRequest, setMobileApiConfig } from '../api/mobile-client';
import {
  UserSummaryDto,
  MembershipSummaryDto,
  CompanySummaryDto,
  RoleSlug,
} from '@techverse/contracts';

interface MobileAuthContextType {
  user: UserSummaryDto | null;
  activeMembership: MembershipSummaryDto | null;
  availableMemberships: MembershipSummaryDto[];
  activeCompany: CompanySummaryDto | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  switchRole: (role: RoleSlug) => Promise<void>;
}

const MobileAuthContext = createContext<MobileAuthContextType | undefined>(undefined);

export const MobileAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSummaryDto | null>(null);
  const [activeMembership, setActiveMembership] = useState<MembershipSummaryDto | null>(null);
  const [availableMemberships, setAvailableMemberships] = useState<MembershipSummaryDto[]>([]);
  const [activeCompany, setActiveCompany] = useState<CompanySummaryDto | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    const res = await mobileApiRequest<any>('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    if (res.success && res.data) {
      setUser(res.data.user);
      setActiveMembership(res.data.activeMembership);
      setAvailableMemberships(res.data.availableMemberships || []);
      setActiveCompany(res.data.activeCompany);
      setMobileApiConfig({
        token: res.data.accessToken,
        companyId: res.data.activeCompany?.id,
        activeRole: res.data.activeMembership?.role,
      });
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const logout = async () => {
    await mobileApiRequest('/api/v1/auth/logout', { method: 'POST' });
    setUser(null);
    setActiveMembership(null);
    setAvailableMemberships([]);
    setActiveCompany(null);
    setMobileApiConfig({ token: null, companyId: null, activeRole: null });
  };

  const switchRole = async (role: RoleSlug) => {
    if (!activeCompany) return;
    const res = await mobileApiRequest<any>('/api/v1/session/switch-context', {
      method: 'POST',
      body: { companyId: activeCompany.id, role },
    });
    if (res.success && res.data) {
      setActiveMembership(res.data.activeMembership);
      setMobileApiConfig({ activeRole: role });
    }
  };

  return (
    <MobileAuthContext.Provider
      value={{
        user,
        activeMembership,
        availableMemberships,
        activeCompany,
        loading,
        login,
        logout,
        switchRole,
      }}
    >
      {children}
    </MobileAuthContext.Provider>
  );
};

export function useMobileAuth() {
  const context = useContext(MobileAuthContext);
  if (!context) {
    throw new Error('useMobileAuth must be used within MobileAuthProvider');
  }
  return context;
}
