import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const CandidateScreen: React.FC = () => {
  const [offers, setOffers] = useState<any[]>([]);
  const [msg, setMsg] = useState('');

  async function load() {
    const res = await mobileApiRequest<any>('/api/v1/candidate/my/offers');
    if (res.success) setOffers(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAccept(id: string) {
    const res = await mobileApiRequest(`/api/v1/candidate/my/offers/${id}/accept`, {
      method: 'POST',
    });
    if (res.success) {
      setMsg('Offer accepted! Welcome to TECHVERSE!');
      load();
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Candidate Mobile Portal</Text>
      <Text style={styles.subHeader}>Digital Offer Signing & Application Tracking</Text>

      {msg ? <Text style={styles.toast}>{msg}</Text> : null}

      <Text style={styles.sectionTitle}>Employment Offers</Text>
      {offers.length === 0 ? (
        <Text style={styles.emptyText}>No pending employment offers found.</Text>
      ) : (
        offers.map((off) => (
          <View key={off._id} style={styles.offerCard}>
            <Text style={styles.roleTitle}>{off.jobOpeningId?.title}</Text>
            <Text style={styles.salaryText}>
              ${(off.offerDetails?.salaryCents / 100).toLocaleString()} USD / year
            </Text>
            <Text style={styles.cardStatus}>Status: {off.status.replace('_', ' ')}</Text>
            {off.status !== 'OFFER_ACCEPTED' && (
              <TouchableOpacity style={styles.signBtn} onPress={() => handleAccept(off._id)}>
                <Text style={styles.signBtnText}>Accept Offer & Sign</Text>
              </TouchableOpacity>
            )}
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
  toast: { backgroundColor: '#10b981', color: '#fff', padding: 12, borderRadius: 8, marginBottom: 16, textAlign: 'center', fontWeight: 'bold' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc', marginBottom: 12 },
  emptyText: { color: '#64748b', fontSize: 13, textAlign: 'center', marginTop: 20 },
  offerCard: { backgroundColor: '#1e1b4b', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#6366f1', marginBottom: 16 },
  roleTitle: { fontSize: 16, fontWeight: 'bold', color: '#ffffff' },
  salaryText: { fontSize: 20, fontWeight: 'bold', color: '#34d399', marginVertical: 6 },
  cardStatus: { fontSize: 12, color: '#a5b4fc', marginBottom: 12 },
  signBtn: { backgroundColor: '#10b981', padding: 14, borderRadius: 8, alignItems: 'center' },
  signBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
});
