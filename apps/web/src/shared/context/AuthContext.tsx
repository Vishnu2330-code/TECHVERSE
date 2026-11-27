import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, setApiClientConfig } from '../api/client';
import {
  UserSummaryDto,
  MembershipSummaryDto,
  CompanySummaryDto,
  RoleSlug,
} from '@techverse/contracts';

interface AuthContextType {
  user: UserSummaryDto | null;
  activeMembership: MembershipSummaryDto | null;
  availableMemberships: MembershipSummaryDto[];
  activeCompany: CompanySummaryDto | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  switchRole: (role: RoleSlug) => Promise<void>;
  switchCompany: (companyId: string, role: RoleSlug) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSummaryDto | null>(null);
  const [activeMembership, setActiveMembership] = useState<MembershipSummaryDto | null>(null);
  const [availableMemberships, setAvailableMemberships] = useState<MembershipSummaryDto[]>([]);
  const [activeCompany, setActiveCompany] = useState<CompanySummaryDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadSession() {
      const token = localStorage.getItem('techverse_token');
      if (!token) {
        setLoading(false);
        return;
      }

      const res = await apiRequest<any>('/api/v1/session/me');
      if (res.success && res.data) {
        setUser(res.data.user);
        setActiveMembership(res.data.activeMembership);
        setAvailableMemberships(res.data.availableMemberships || []);
        setActiveCompany(res.data.activeCompany);
        setApiClientConfig({
          companyId: res.data.activeCompany?.id,
          activeRole: res.data.activeMembership?.role,
        });
      } else {
        // Clear invalid token
        setApiClientConfig({ token: null, companyId: null, activeRole: null });
      }
      setLoading(false);
    }
    loadSession();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    const res = await apiRequest<any>('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    if (res.success && res.data) {
      setUser(res.data.user);
      setActiveMembership(res.data.activeMembership);
      setAvailableMemberships(res.data.availableMemberships || []);
      setActiveCompany(res.data.activeCompany);
      setApiClientConfig({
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
    await apiRequest('/api/v1/auth/logout', { method: 'POST' });
    setUser(null);
    setActiveMembership(null);
    setAvailableMemberships([]);
    setActiveCompany(null);
    setApiClientConfig({ token: null, companyId: null, activeRole: null });
  };

  const switchRole = async (role: RoleSlug) => {
    if (!activeCompany) return;
    const res = await apiRequest<any>('/api/v1/session/switch-context', {
      method: 'POST',
      body: { companyId: activeCompany.id, role },
    });
    if (res.success && res.data) {
      setActiveMembership(res.data.activeMembership);
      setApiClientConfig({ activeRole: role });
    }
  };

  const switchCompany = async (companyId: string, role: RoleSlug) => {
    const res = await apiRequest<any>('/api/v1/session/switch-context', {
      method: 'POST',
      body: { companyId, role },
    });
    if (res.success && res.data) {
      setActiveCompany(res.data.activeCompany);
      setActiveMembership(res.data.activeMembership);
      setApiClientConfig({ companyId, activeRole: role });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeMembership,
        availableMemberships,
        activeCompany,
        loading,
        login,
        logout,
        switchRole,
        switchCompany,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
