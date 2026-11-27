import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const EmployeeScreen: React.FC = () => {
  const [payslips, setPayslips] = useState<any[]>([]);
  const [msg, setMsg] = useState('');

  async function load() {
    const res = await mobileApiRequest<any>('/api/v1/employee/my/payslips');
    if (res.success) setPayslips(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleClockIn() {
    const res = await mobileApiRequest('/api/v1/employee/attendance/clock-in', { method: 'POST' });
    setMsg(res.success ? 'Clocked in successfully!' : res.error?.message || 'Clock in failed');
    setTimeout(() => setMsg(''), 3000);
  }

  async function handleClockOut() {
    const res = await mobileApiRequest('/api/v1/employee/attendance/clock-out', { method: 'POST' });
    setMsg(res.success ? 'Clocked out successfully!' : res.error?.message || 'Clock out failed');
    setTimeout(() => setMsg(''), 3000);
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Employee Self-Service</Text>
      <Text style={styles.subHeader}>Time Clock & Mobile Payslip Receipts</Text>

      {msg ? <Text style={styles.toast}>{msg}</Text> : null}

      <View style={styles.clockCard}>
        <Text style={styles.clockTitle}>Daily Attendance Time Clock</Text>
        <View style={styles.clockRow}>
          <TouchableOpacity style={[styles.clockBtn, styles.inBtn]} onPress={handleClockIn}>
            <Text style={styles.clockBtnText}>CHECK IN</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.clockBtn, styles.outBtn]} onPress={handleClockOut}>
            <Text style={styles.clockBtnText}>CHECK OUT</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionTitle}>My Mobile Payslips</Text>
      {payslips.map((ps) => (
        <View key={ps._id} style={styles.card}>
          <Text style={styles.cardTitle}>{ps.payrollRunId?.periodId?.name || 'Monthly Payroll'}</Text>
          <Text style={styles.netSalary}>Net: ${(ps.netSalaryCents / 100).toLocaleString()} USD</Text>
          <Text style={styles.grossDetail}>
            Gross: ${(ps.grossSalaryCents / 100).toLocaleString()} | Tax: -${(ps.deductionsCents / 100).toLocaleString()}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#f8fafc', marginTop: 8 },
  subHeader: { fontSize: 13, color: '#94a3b8', marginBottom: 20 },
  toast: { backgroundColor: '#6366f1', color: '#fff', padding: 10, borderRadius: 8, marginBottom: 16, textAlign: 'center' },
  clockCard: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 20 },
  clockTitle: { fontSize: 15, fontWeight: 'bold', color: '#f8fafc', textAlign: 'center', marginBottom: 12 },
  clockRow: { flexDirection: 'row', gap: 12 },
  clockBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  inBtn: { backgroundColor: '#10b981' },
  outBtn: { backgroundColor: '#f43f5e' },
  clockBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc', marginBottom: 12 },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#f8fafc' },
  netSalary: { fontSize: 18, color: '#34d399', fontWeight: 'bold', marginVertical: 4 },
  grossDetail: { fontSize: 12, color: '#94a3b8' },
});
