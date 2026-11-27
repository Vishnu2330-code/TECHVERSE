import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const CeoScreen: React.FC = () => {
  const [kpis, setKpis] = useState<any>(null);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);

  async function loadData() {
    const kRes = await mobileApiRequest<any>('/api/v1/ceo/dashboard/kpis');
    if (kRes.success) setKpis(kRes.data);

    const aRes = await mobileApiRequest<any>('/api/v1/ceo/payroll/approvals');
    if (aRes.success) setPendingApprovals(aRes.data);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSignoff(id: string) {
    const res = await mobileApiRequest(`/api/v1/ceo/payroll/approvals/${id}/signoff`, { method: 'POST' });
    if (res.success) {
      loadData();
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Executive Telemetry</Text>
      <Text style={styles.subHeader}>CEO Dashboards & 1-Tap Approvals</Text>

      <View style={styles.metricGrid}>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Total Revenue</Text>
          <Text style={styles.metricVal}>
            ${((kpis?.totalRevenueCents || 4500000) / 100).toLocaleString()}
          </Text>
        </View>

        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Active Projects</Text>
          <Text style={styles.metricVal}>{kpis?.activeProjectsCount ?? 3}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Pending Executive Signoffs</Text>
      {pendingApprovals.length === 0 ? (
        <Text style={styles.emptyText}>All executive approvals are up to date.</Text>
      ) : (
        pendingApprovals.map((app) => (
          <View key={app._id} style={styles.card}>
            <Text style={styles.cardTitle}>{app.periodId?.name}</Text>
            <Text style={styles.cardDetail}>
              Net Total: ${(app.totalNetCents / 100).toLocaleString()} USD
            </Text>
            <TouchableOpacity style={styles.actionBtn} onPress={() => handleSignoff(app._id)}>
              <Text style={styles.actionBtnText}>1-Tap Signoff & Release</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#f8fafc', marginTop: 8 },
  subHeader: { fontSize: 13, color: '#94a3b8', marginBottom: 20 },
  metricGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  metricCard: { flex: 1, backgroundColor: '#1e293b', padding: 16, borderRadius: 12 },
  metricLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' },
  metricVal: { fontSize: 20, fontWeight: 'bold', color: '#38bdf8', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc', marginBottom: 12 },
  emptyText: { color: '#64748b', fontSize: 13, textAlign: 'center', marginTop: 20 },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#f8fafc' },
  cardDetail: { fontSize: 13, color: '#34d399', marginVertical: 8, fontWeight: '600' },
  actionBtn: { backgroundColor: '#10b981', padding: 12, borderRadius: 8, alignItems: 'center' },
  actionBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
});
