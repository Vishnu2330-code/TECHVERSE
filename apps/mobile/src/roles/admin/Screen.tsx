import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const AdminScreen: React.FC = () => {
  const [settings, setSettings] = useState<any>(null);
  const [memberships, setMemberships] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const sRes = await mobileApiRequest<any>('/api/v1/admin/company/settings');
      if (sRes.success) setSettings(sRes.data);

      const mRes = await mobileApiRequest<any>('/api/v1/admin/memberships');
      if (mRes.success) setMemberships(mRes.data);
    }
    load();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Dedicated Admin Workspace</Text>
      <Text style={styles.subHeader}>Mobile Tenant Governance & Audit</Text>

      {settings && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Tenant Details</Text>
          <Text style={styles.infoRow}>Company: {settings.legalName}</Text>
          <Text style={styles.infoRow}>Timezone: {settings.timezone}</Text>
          <Text style={styles.infoRow}>Currency: {settings.currency}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Authorized Memberships ({memberships.length})</Text>
      {memberships.slice(0, 10).map((m) => (
        <View key={m._id} style={styles.memberCard}>
          <Text style={styles.memberName}>{m.userId?.fullName || 'User'}</Text>
          <Text style={styles.memberRole}>Role: {m.role} ({m.department || 'General'})</Text>
          <Text style={styles.memberStatus}>Status: {m.status}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  header: { fontSize: 22, fontWeight: 'bold', color: '#f8fafc', marginTop: 8 },
  subHeader: { fontSize: 13, color: '#94a3b8', marginBottom: 20 },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc', marginBottom: 12 },
  infoRow: { fontSize: 13, color: '#cbd5e1', marginBottom: 6 },
  memberCard: { backgroundColor: '#1e293b', padding: 14, borderRadius: 10, marginBottom: 10 },
  memberName: { fontSize: 14, fontWeight: 'bold', color: '#ffffff' },
  memberRole: { fontSize: 12, color: '#818cf8', marginTop: 2 },
  memberStatus: { fontSize: 11, color: '#34d399', marginTop: 2 },
});
