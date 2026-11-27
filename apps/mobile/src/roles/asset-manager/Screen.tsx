import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const AssetManagerScreen: React.FC = () => {
  const [inventory, setInventory] = useState<any[]>([]);

  async function load() {
    const res = await mobileApiRequest<any>('/api/v1/asset-manager/inventory');
    if (res.success) setInventory(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleReturn(id: string) {
    const res = await mobileApiRequest(`/api/v1/asset-manager/inventory/${id}/return`, {
      method: 'POST',
      body: {
        conditionNotes: 'Mobile check-in return verification',
        needsMaintenance: false,
      },
    });
    if (res.success) load();
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Asset Manager Mobile</Text>
      <Text style={styles.subHeader}>Field Barcode & Hardware Check-in</Text>

      <Text style={styles.sectionTitle}>Hardware Inventory</Text>
      {inventory.map((ast) => (
        <View key={ast._id} style={styles.card}>
          <Text style={styles.cardTitle}>{ast.name}</Text>
          <Text style={styles.cardTag}>Tag: {ast.assetTag} | S/N: {ast.serialNumber}</Text>
          <Text style={styles.cardStatus}>
            Status: {ast.status} {ast.assignedToUserId ? `(Assigned: ${ast.assignedToUserId.fullName})` : ''}
          </Text>
          {ast.status === 'ASSIGNED' && (
            <TouchableOpacity style={styles.btn} onPress={() => handleReturn(ast._id)}>
              <Text style={styles.btnText}>Quick Check-in Return</Text>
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
  cardTag: { fontSize: 12, color: '#818cf8', marginTop: 2, fontFamily: 'monospace' },
  cardStatus: { fontSize: 12, color: '#cbd5e1', marginTop: 4 },
  btn: { backgroundColor: '#475569', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
});
