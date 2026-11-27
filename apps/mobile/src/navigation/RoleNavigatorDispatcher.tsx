import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useMobileAuth } from '../shared/context/MobileAuthContext';
import { RoleSlug } from '@techverse/contracts';

// 13 Role Screens
import { CeoScreen } from '../roles/ceo/Screen';
import { AdminScreen } from '../roles/admin/Screen';
import { HrScreen } from '../roles/hr/Screen';
import { RecruiterScreen } from '../roles/recruiter/Screen';
import { PayrollOfficerScreen } from '../roles/payroll-officer/Screen';
import { FinanceOfficerScreen } from '../roles/finance-officer/Screen';
import { ProjectManagerScreen } from '../roles/project-manager/Screen';
import { TeamLeadScreen } from '../roles/team-lead/Screen';
import { DeveloperScreen } from '../roles/developer/Screen';
import { EmployeeScreen } from '../roles/employee/Screen';
import { AssetManagerScreen } from '../roles/asset-manager/Screen';
import { ClientScreen } from '../roles/client/Screen';
import { CandidateScreen } from '../roles/candidate/Screen';

export const RoleNavigatorDispatcher: React.FC = () => {
  const { activeMembership, availableMemberships, activeCompany, switchRole, logout } =
    useMobileAuth();

  function renderScreen() {
    switch (activeMembership?.role) {
      case 'ceo':
        return <CeoScreen />;
      case 'admin':
        return <AdminScreen />;
      case 'hr':
        return <HrScreen />;
      case 'recruiter':
        return <RecruiterScreen />;
      case 'payroll-officer':
        return <PayrollOfficerScreen />;
      case 'finance-officer':
        return <FinanceOfficerScreen />;
      case 'project-manager':
        return <ProjectManagerScreen />;
      case 'team-lead':
        return <TeamLeadScreen />;
      case 'developer':
        return <DeveloperScreen />;
      case 'employee':
        return <EmployeeScreen />;
      case 'asset-manager':
        return <AssetManagerScreen />;
      case 'client':
        return <ClientScreen />;
      case 'candidate':
        return <CandidateScreen />;
      default:
        return (
          <View style={styles.center}>
            <Text style={styles.text}>Unrecognized role: {activeMembership?.role}</Text>
          </View>
        );
    }
  }

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.brandTitle}>TECHVERSE</Text>
          <Text style={styles.companySub}>{activeCompany?.legalName || 'Enterprise'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Role Switcher Pills Bar */}
      {availableMemberships.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsBar}>
          {availableMemberships.map((m) => {
            const isActive = m.role === activeMembership?.role;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => switchRole(m.role as RoleSlug)}
                style={[styles.pill, isActive && styles.activePill]}
              >
                <Text style={[styles.pillText, isActive && styles.activePillText]}>
                  {m.role}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Active Screen */}
      <View style={styles.screenWrapper}>{renderScreen()}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  headerBar: {
    paddingTop: 48,
    paddingBottom: 14,
    paddingHorizontal: 16,
    backgroundColor: '#1e293b',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  brandTitle: { fontSize: 16, fontWeight: 'bold', color: '#ffffff', letterSpacing: 0.5 },
  companySub: { fontSize: 11, color: '#818cf8', fontWeight: '500' },
  logoutBtn: { backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  logoutText: { color: '#fca5a5', fontSize: 11, fontWeight: 'bold' },
  pillsBar: { maxHeight: 42, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#0f172a' },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: '#1e293b',
    marginRight: 8,
  },
  activePill: { backgroundColor: '#6366f1' },
  pillText: { color: '#94a3b8', fontSize: 11, fontWeight: '600' },
  activePillText: { color: '#ffffff' },
  screenWrapper: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { color: '#ffffff' },
});
