import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const RecruiterScreen: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const res = await mobileApiRequest<any>('/api/v1/recruiter/applications');
      if (res.success) setApplications(res.data);
    }
    load();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Recruiter Mobile Hub</Text>
      <Text style={styles.subHeader}>Candidate Pipeline & Offers</Text>

      <Text style={styles.sectionTitle}>Recent Applications ({applications.length})</Text>
      {applications.map((app) => (
        <View key={app._id} style={styles.card}>
          <Text style={styles.cardTitle}>{app.candidateUserId?.fullName}</Text>
          <Text style={styles.cardSub}>Opening: {app.jobOpeningId?.title}</Text>
          <Text style={styles.stageTag}>Stage: {app.status}</Text>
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
  cardSub: { fontSize: 12, color: '#94a3b8', marginTop: 4 },
  stageTag: { fontSize: 12, color: '#818cf8', fontWeight: 'bold', marginTop: 6 },
});
