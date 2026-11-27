import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const ProjectManagerScreen: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const res = await mobileApiRequest<any>('/api/v1/project-manager/projects');
      if (res.success) setProjects(res.data);
    }
    load();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Delivery Lead Mobile</Text>
      <Text style={styles.subHeader}>Project Status & Team Staffing</Text>

      <Text style={styles.sectionTitle}>Active Projects ({projects.length})</Text>
      {projects.map((proj) => (
        <View key={proj._id} style={styles.card}>
          <Text style={styles.cardTitle}>{proj.name}</Text>
          <Text style={styles.cardCode}>Code: {proj.code} | Client: {proj.clientOrgId?.name}</Text>
          <Text style={styles.cardBudget}>Budget: ${(proj.budgetCents / 100).toLocaleString()} USD</Text>
          <Text style={styles.cardStatus}>Status: {proj.status}</Text>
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
  cardCode: { fontSize: 12, color: '#818cf8', marginTop: 2 },
  cardBudget: { fontSize: 13, color: '#38bdf8', fontWeight: 'bold', marginTop: 4 },
  cardStatus: { fontSize: 11, color: '#34d399', marginTop: 2 },
});
