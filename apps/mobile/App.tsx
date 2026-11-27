import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { MobileAuthProvider, useMobileAuth } from './src/shared/context/MobileAuthContext';
import { RoleNavigatorDispatcher } from './src/navigation/RoleNavigatorDispatcher';

const MobileMain: React.FC = () => {
  const { user, activeMembership, login, loading } = useMobileAuth();
  const [email, setEmail] = useState('dev@techverse.local');
  const [password, setPassword] = useState('Password123!');
  const [err, setErr] = useState('');

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Connecting to TECHVERSE...</Text>
      </View>
    );
  }

  if (!user || !activeMembership) {
    const presets = [
      { role: 'Developer', email: 'dev@techverse.local' },
      { role: 'Employee', email: 'employee@techverse.local' },
      { role: 'Team Lead', email: 'lead@techverse.local' },
      { role: 'CEO', email: 'ceo@techverse.local' },
      { role: 'HR', email: 'hr@techverse.local' },
      { role: 'Recruiter', email: 'recruiter@techverse.local' },
      { role: 'Payroll', email: 'payroll.officer@techverse.local' },
      { role: 'Finance', email: 'finance.officer@techverse.local' },
      { role: 'PM', email: 'pm@techverse.local' },
      { role: 'Asset Mgr', email: 'asset.manager@techverse.local' },
      { role: 'Client', email: 'client@acmeretail.com' },
      { role: 'Candidate', email: 'candidate@gmail.com' },
      { role: 'Admin', email: 'admin@techverse.local' },
    ];

    const handleLogin = async () => {
      setErr('');
      const ok = await login(email, password);
      if (!ok) {
        setErr('Invalid credentials or network unreachable');
      }
    };

    return (
      <ScrollView contentContainerStyle={styles.loginContainer}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>TV</Text>
        </View>
        <Text style={styles.title}>TECHVERSE MOBILE</Text>
        <Text style={styles.subTitle}>IT Company ERP Mobile Client</Text>

        {err ? <Text style={styles.errorText}>{err}</Text> : null}

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Corporate Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
          <Text style={styles.loginBtnText}>Authenticate & Launch</Text>
        </TouchableOpacity>

        <Text style={styles.presetsHeader}>QUICK ROLE PRESETS</Text>
        <View style={styles.presetsGrid}>
          {presets.map((p) => (
            <TouchableOpacity
              key={p.role}
              style={styles.presetBtn}
              onPress={() => {
                setEmail(p.email);
                setPassword('Password123!');
              }}
            >
              <Text style={styles.presetBtnText}>{p.role}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  return <RoleNavigatorDispatcher />;
};

export default function App() {
  return (
    <MobileAuthProvider>
      <MobileMain />
    </MobileAuthProvider>
  );
}

const styles = StyleSheet.create({
  centerContainer: { flex: 1, backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },
  loginContainer: { flexGrow: 1, backgroundColor: '#0f172a', padding: 24, justifyContent: 'center' },
  logoBadge: {
    width: 56,
    height: 56,
    backgroundColor: '#4f46e5',
    borderRadius: 14,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoText: { color: '#ffffff', fontSize: 24, fontWeight: 'bold' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#ffffff', textAlign: 'center' },
  subTitle: { fontSize: 12, color: '#94a3b8', textAlign: 'center', marginBottom: 24 },
  errorText: { color: '#f87171', backgroundColor: '#450a0a', padding: 10, borderRadius: 8, textAlign: 'center', marginBottom: 14, fontSize: 12 },
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 12, color: '#94a3b8', marginBottom: 4 },
  input: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 14,
  },
  loginBtn: {
    backgroundColor: '#4f46e5',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  loginBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
  presetsHeader: { fontSize: 11, fontWeight: 'bold', color: '#64748b', textAlign: 'center', letterSpacing: 1, marginBottom: 10 },
  presetsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  presetBtn: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  presetBtnText: { color: '#cbd5e1', fontSize: 11, fontWeight: '500' },
});
