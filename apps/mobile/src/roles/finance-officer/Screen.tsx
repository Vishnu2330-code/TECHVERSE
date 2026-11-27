import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const FinanceOfficerScreen: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);

  async function load() {
    const res = await mobileApiRequest<any>('/api/v1/finance-officer/invoices');
    if (res.success) setInvoices(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleRecordPayment(id: string, totalCents: number) {
    const res = await mobileApiRequest(`/api/v1/finance-officer/invoices/${id}/payments`, {
      method: 'POST',
      body: {
        amountCents: totalCents,
        currency: 'USD',
        method: 'LOCAL_WIRE',
        reference: `MOB-WIRE-${Date.now().toString().slice(-4)}`,
        paymentDate: new Date().toISOString().slice(0, 10),
      },
    });
    if (res.success) load();
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Finance & Invoicing Mobile</Text>
      <Text style={styles.subHeader}>Accounts Receivable & Payment Collection</Text>

      <Text style={styles.sectionTitle}>Client Invoices</Text>
      {invoices.map((inv) => (
        <View key={inv._id} style={styles.card}>
          <Text style={styles.cardTitle}>{inv.invoiceNumber} – {inv.clientOrgId?.name}</Text>
          <Text style={styles.cardAmount}>Total: ${(inv.totalCents / 100).toLocaleString()} USD</Text>
          <Text style={styles.cardStatus}>Status: {inv.status}</Text>
          {inv.status === 'ISSUED' && (
            <TouchableOpacity
              style={styles.btn}
              onPress={() => handleRecordPayment(inv._id, inv.totalCents)}
            >
              <Text style={styles.btnText}>Record Payment Received</Text>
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
  cardAmount: { fontSize: 14, color: '#38bdf8', fontWeight: 'bold', marginTop: 4 },
  cardStatus: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  btn: { backgroundColor: '#10b981', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
});
