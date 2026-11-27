import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const TeamLeadScreen: React.FC = () => {
  const [timesheets, setTimesheets] = useState<any[]>([]);

  async function load() {
    const res = await mobileApiRequest<any>('/api/v1/team-lead/team/timesheets');
    if (res.success) setTimesheets(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleApprove(id: string) {
    const res = await mobileApiRequest(`/api/v1/team-lead/team/timesheets/${id}/approve`, {
      method: 'POST',
      body: { status: 'APPROVED' },
    });
    if (res.success) load();
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Team Lead Mobile</Text>
      <Text style={styles.subHeader}>Sprint Timesheet Reviews</Text>

      <Text style={styles.sectionTitle}>Timesheet Approvals Queue</Text>
      {timesheets.filter((t) => t.status === 'SUBMITTED').length === 0 ? (
        <Text style={styles.emptyText}>All submitted timesheets are approved.</Text>
      ) : (
        timesheets
          .filter((t) => t.status === 'SUBMITTED')
          .map((ts) => (
            <View key={ts._id} style={styles.card}>
              <Text style={styles.cardTitle}>{ts.userId?.fullName}</Text>
              <Text style={styles.cardSub}>Week of {ts.weekStartDate}</Text>
              <Text style={styles.cardHours}>{Math.round(ts.totalMinutes / 60)} Logged Hours</Text>
              <TouchableOpacity style={styles.btn} onPress={() => handleApprove(ts._id)}>
                <Text style={styles.btnText}>1-Tap Lead Approval</Text>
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
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc', marginBottom: 12 },
  emptyText: { color: '#64748b', fontSize: 13, textAlign: 'center', marginTop: 20 },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#f8fafc' },
  cardSub: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  cardHours: { fontSize: 14, color: '#818cf8', fontWeight: 'bold', marginVertical: 6 },
  btn: { backgroundColor: '#10b981', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
});
