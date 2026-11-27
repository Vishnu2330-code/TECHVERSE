import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const HrScreen: React.FC = () => {
  const [corrections, setCorrections] = useState<any[]>([]);

  async function loadData() {
    const res = await mobileApiRequest<any>('/api/v1/hr/attendance/corrections');
    if (res.success) setCorrections(res.data);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleReview(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await mobileApiRequest(`/api/v1/hr/attendance/corrections/${id}/review`, {
      method: 'POST',
      body: { status },
    });
    if (res.success) loadData();
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>HR Mobile Portal</Text>
      <Text style={styles.subHeader}>Attendance Overrides & Staff Verifications</Text>

      <Text style={styles.sectionTitle}>Attendance Correction Requests</Text>
      {corrections.filter((c) => c.status === 'PENDING').length === 0 ? (
        <Text style={styles.emptyText}>No pending attendance corrections.</Text>
      ) : (
        corrections
          .filter((c) => c.status === 'PENDING')
          .map((c) => (
            <View key={c._id} style={styles.card}>
              <Text style={styles.cardTitle}>{c.userId?.fullName}</Text>
              <Text style={styles.cardSub}>Date: {c.date}</Text>
              <Text style={styles.reasonText}>"{c.reason}"</Text>
              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.btn, styles.approveBtn]}
                  onPress={() => handleReview(c._id, 'APPROVED')}
                >
                  <Text style={styles.btnText}>Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, styles.rejectBtn]}
                  onPress={() => handleReview(c._id, 'REJECTED')}
                >
                  <Text style={styles.btnText}>Reject</Text>
                </TouchableOpacity>
              </View>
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
  reasonText: { fontSize: 13, color: '#cbd5e1', fontStyle: 'italic', marginVertical: 8 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  btn: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
  approveBtn: { backgroundColor: '#10b981' },
  rejectBtn: { backgroundColor: '#f43f5e' },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
});
