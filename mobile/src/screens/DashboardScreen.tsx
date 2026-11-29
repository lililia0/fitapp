import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { logout } from '../store/authSlice';
import { nutritionApi } from '../api/nutrition';
import { workoutApi, WorkoutSession } from '../api/workout';

interface Summary {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

function MacroBar({ label, current, total, color }: { label: string; current: number; total: number; color: string }) {
  const pct = total > 0 ? Math.min((current / total) * 100, 100) : 0;
  return (
    <View style={styles.macroRow}>
      <Text style={styles.macroLabel}>{label}</Text>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.macroValue}>{Math.round(current)}/{Math.round(total)}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((s: RootState) => s.auth.user);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [norm, setNorm] = useState<Summary | null>(null);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const load = async () => {
    try {
      const [sumRes, sessRes] = await Promise.all([
        nutritionApi.getDailySummary(today),
        workoutApi.getSessions(),
      ]);
      const s = sumRes.data;
      setSummary({
        calories: Number(s?.totalCalories) || 0,
        protein: Number(s?.totalProtein) || 0,
        fat: Number(s?.totalFat) || 0,
        carbs: Number(s?.totalCarbs) || 0,
      });
      setSessions(sessRes.data.slice(0, 3));
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Привет, {(user?.name?.includes('@') ? user.name.split('@')[0] : user?.name?.split(' ')[0]) || 'пользователь'}!
          </Text>
          <Text style={styles.date}>{new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}</Text>
        </View>
        <TouchableOpacity onPress={() => dispatch(logout())} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Выйти</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🥗 Калории сегодня</Text>
        <Text style={styles.bigNumber}>
          {summary ? Math.round(summary.calories) : '—'} ккал
        </Text>
        {summary && (
          <>
            <MacroBar label="Белки" current={summary.protein} total={norm?.protein ?? 150} color="#52c41a" />
            <MacroBar label="Жиры" current={summary.fat} total={norm?.fat ?? 70} color="#faad14" />
            <MacroBar label="Углеводы" current={summary.carbs} total={norm?.carbs ?? 250} color="#1890ff" />
          </>
        )}
        {!summary && (
          <Text style={styles.empty}>Нет данных о питании за сегодня</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>💪 Последние тренировки</Text>
        {sessions.length === 0 && (
          <Text style={styles.empty}>Тренировок пока нет</Text>
        )}
        {sessions.map((s) => (
          <View key={s.id} style={styles.sessionRow}>
            <Text style={styles.sessionName}>{s.programName ?? 'Тренировка'}</Text>
            <Text style={[styles.sessionStatus, s.isCompleted ? styles.done : styles.active]}>
              {s.isCompleted ? '✓ Завершена' : '▶ Активна'}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 Быстрая статистика</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{sessions.filter(s => s.isCompleted).length}</Text>
            <Text style={styles.statLabel}>Тренировок</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{summary ? Math.round(summary.calories) : 0}</Text>
            <Text style={styles.statLabel}>Ккал сегодня</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{summary ? Math.round(summary.protein) : 0}г</Text>
            <Text style={styles.statLabel}>Белков</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: '#1890ff',
  },
  greeting: { fontSize: 17, fontWeight: '600', color: '#fff' },
  date: { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 },
  logoutText: { color: '#fff', fontSize: 12 },
  card: {
    backgroundColor: '#fff',
    margin: 12,
    marginBottom: 0,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  bigNumber: { fontSize: 36, fontWeight: 'bold', color: '#1890ff', marginBottom: 12 },
  macroRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  macroLabel: { width: 70, fontSize: 13, color: '#666' },
  barTrack: { flex: 1, height: 8, backgroundColor: '#f0f0f0', borderRadius: 4, marginHorizontal: 8 },
  barFill: { height: 8, borderRadius: 4 },
  macroValue: { fontSize: 12, color: '#999', width: 70, textAlign: 'right' },
  empty: { color: '#999', textAlign: 'center', paddingVertical: 12 },
  sessionRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  sessionName: { fontSize: 14, color: '#333' },
  sessionStatus: { fontSize: 13 },
  done: { color: '#52c41a' },
  active: { color: '#faad14' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statBox: { alignItems: 'center' },
  statNum: { fontSize: 24, fontWeight: 'bold', color: '#1890ff' },
  statLabel: { fontSize: 12, color: '#999', marginTop: 4 },
});
