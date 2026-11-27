import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const PayrollOfficerScreen: React.FC = () => {
  const [runs, setRuns] = useState<any[]>([]);

  async function load() {
    const res = await mobileApiRequest<any>('/api/v1/payroll-officer/runs');
    if (res.success) setRuns(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(id: string) {
    const res = await mobileApiRequest(`/api/v1/payroll-officer/runs/${id}/submit`, { method: 'POST' });
    if (res.success) load();
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Payroll Officer Mobile</Text>
      <Text style={styles.subHeader}>Compensation Batches & Approvals</Text>

      <Text style={styles.sectionTitle}>Payroll Runs</Text>
      {runs.map((r) => (
        <View key={r._id} style={styles.card}>
          <Text style={styles.cardTitle}>{r.periodId?.name}</Text>
          <Text style={styles.cardAmount}>Net Take-Home: ${(r.totalNetCents / 100).toLocaleString()} USD</Text>
          <Text style={styles.cardStatus}>Status: {r.status}</Text>
          {r.status === 'DRAFT' && (
            <TouchableOpacity style={styles.btn} onPress={() => handleSubmit(r._id)}>
              <Text style={styles.btnText}>Submit for Finance Review</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#f8fafc', marginTop: 8 },
  subHeader: { fontSize: 13, color: '#94a3b8', marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc', marginBottom: 12 },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#f8fafc' },
  cardAmount: { fontSize: 14, color: '#34d399', fontWeight: 'bold', marginTop: 4 },
  cardStatus: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  btn: { backgroundColor: '#6366f1', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
});
