import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { mobileApiRequest } from '../../shared/api/mobile-client';

export const DeveloperScreen: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [msg, setMsg] = useState('');

  async function load() {
    const res = await mobileApiRequest<any>('/api/v1/developer/my/tasks');
    if (res.success) setTasks(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleQuickLog(task: any) {
    const res = await mobileApiRequest('/api/v1/developer/timesheets/log', {
      method: 'POST',
      body: {
        date: new Date().toISOString().slice(0, 10),
        projectId: task.projectId?._id,
        taskId: task._id,
        durationMinutes: 60,
        isBillable: true,
        description: 'Mobile quick log: sprint progress',
      },
    });
    if (res.success) {
      setMsg(`Logged 1 hour to ${task.title}!`);
      setTimeout(() => setMsg(''), 3000);
      load();
    }
  }

  async function handleStatusChange(taskId: string, status: string) {
    const res = await mobileApiRequest(`/api/v1/developer/my/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: { status },
    });
    if (res.success) load();
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Developer Mobile Hub</Text>
      <Text style={styles.subHeader}>Sprint Tasks & Instant Time Logging</Text>

      {msg ? <Text style={styles.toast}>{msg}</Text> : null}

      <Text style={styles.sectionTitle}>My Assigned Sprint Tasks</Text>
      {tasks.map((t) => (
        <View key={t._id} style={styles.card}>
          <Text style={styles.cardTitle}>{t.title}</Text>
          <Text style={styles.cardSub}>{t.projectId?.name}</Text>
          <Text style={styles.cardMeta}>
            Status: {t.status} | Logged: {Math.round(t.loggedMinutes / 60)} hrs
          </Text>

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.logBtn} onPress={() => handleQuickLog(t)}>
              <Text style={styles.btnText}>+1 hr Quick Log</Text>
            </TouchableOpacity>
            {t.status === 'TODO' && (
              <TouchableOpacity
                style={styles.statusBtn}
                onPress={() => handleStatusChange(t._id, 'IN_PROGRESS')}
              >
                <Text style={styles.btnText}>Start</Text>
              </TouchableOpacity>
            )}
            {t.status === 'IN_PROGRESS' && (
              <TouchableOpacity
                style={styles.prBtn}
                onPress={() => handleStatusChange(t._id, 'IN_REVIEW')}
              >
                <Text style={styles.btnText}>Submit PR</Text>
              </TouchableOpacity>
            )}
          </View>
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
  cardMeta: { fontSize: 12, color: '#cbd5e1', marginTop: 4 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  logBtn: { flex: 1, backgroundColor: '#6366f1', padding: 10, borderRadius: 8, alignItems: 'center' },
  statusBtn: { flex: 1, backgroundColor: '#475569', padding: 10, borderRadius: 8, alignItems: 'center' },
  prBtn: { flex: 1, backgroundColor: '#f59e0b', padding: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
});
