import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const ClientScreen: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [msg, setMsg] = useState('');

  async function load() {
    const pRes = await mobileApiRequest<any>('/api/v1/client/portal/projects');
    if (pRes.success) setProjects(pRes.data);

    const iRes = await mobileApiRequest<any>('/api/v1/client/portal/invoices');
    if (iRes.success) setInvoices(iRes.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleNotifyPayment(id: string) {
    const res = await mobileApiRequest(`/api/v1/client/portal/invoices/${id}/confirm-pay`, {
      method: 'POST',
      body: { reference: `MOB-PAY-${Date.now()}` },
    });
    if (res.success) {
      setMsg('Payment confirmation transmitted to Finance!');
      setTimeout(() => setMsg(''), 3000);
      load();
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Client Organization Portal</Text>
      <Text style={styles.subHeader}>Delivery Progress & Invoices</Text>

      {msg ? <Text style={styles.toast}>{msg}</Text> : null}

      <Text style={styles.sectionTitle}>Active Projects</Text>
      {projects.map((p) => (
        <View key={p._id} style={styles.card}>
          <Text style={styles.cardTitle}>{p.name}</Text>
          <Text style={styles.cardSub}>Status: {p.status}</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Organization Invoices</Text>
      {invoices.map((inv) => (
        <View key={inv._id} style={styles.card}>
          <Text style={styles.cardTitle}>{inv.invoiceNumber}</Text>
          <Text style={styles.cardAmount}>Total: ${(inv.totalCents / 100).toLocaleString()} USD</Text>
          <Text style={styles.cardStatus}>Status: {inv.status}</Text>
          {inv.status === 'ISSUED' && (
            <TouchableOpacity style={styles.btn} onPress={() => handleNotifyPayment(inv._id)}>
              <Text style={styles.btnText}>Notify Wire Payment Sent</Text>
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
  toast: { backgroundColor: '#10b981', color: '#fff', padding: 10, borderRadius: 8, marginBottom: 16, textAlign: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc', marginBottom: 12 },
  card: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#f8fafc' },
  cardSub: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  cardAmount: { fontSize: 14, color: '#38bdf8', fontWeight: 'bold', marginTop: 4 },
  cardStatus: { fontSize: 12, color: '#cbd5e1', marginTop: 2 },
  btn: { backgroundColor: '#6366f1', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
});
