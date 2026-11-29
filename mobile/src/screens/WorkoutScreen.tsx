import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, ActivityIndicator, RefreshControl, ScrollView,
} from 'react-native';
import { workoutApi, WorkoutProgram, WorkoutSession } from '../api/workout';

export default function WorkoutScreen() {
  const [programs, setPrograms] = useState<WorkoutProgram[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [tab, setTab] = useState<'programs' | 'history'>('programs');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedProgram, setExpandedProgram] = useState<string | null>(null);
  const [loadError, setLoadError] = useState('');

  const load = async () => {
    setLoadError('');
    try {
      const [pRes, sRes] = await Promise.all([
        workoutApi.getPrograms(),
        workoutApi.getSessions(),
      ]);
      setPrograms(Array.isArray(pRes.data) ? pRes.data : []);
      setSessions(Array.isArray(sRes.data) ? sRes.data : []);
    } catch (e: any) {
      const msg = e?.response?.status
        ? `Ошибка ${e.response.status}: ${JSON.stringify(e.response.data)}`
        : String(e?.message || e);
      console.error('WorkoutScreen load error:', msg);
      setLoadError(msg);
    }
  };

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const startWorkout = async (program: WorkoutProgram) => {
    setLoading(true);
    try {
      await workoutApi.startSession({
        programId: program.id,
        programName: program.name,
        date: new Date().toISOString().split('T')[0],
      });
      await load();
      Alert.alert('Тренировка начата!', `${program.name} — удачи! 💪`);
    } catch {
      Alert.alert('Ошибка запуска тренировки');
    }
    setLoading(false);
  };

  const completeWorkout = async (sessionId: string) => {
    setLoading(true);
    try {
      await workoutApi.completeSession(sessionId);
      await load();
      Alert.alert('Отличная работа! 🎉', 'Тренировка завершена');
    } catch {
      Alert.alert('Ошибка');
    }
    setLoading(false);
  };

  const activeSession = sessions.find((s) => !s.isCompleted);

  const totalExercises = (program: WorkoutProgram) =>
    program.days.reduce((sum, d) => sum + d.exercises.length, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>💪 Тренировки</Text>
        {activeSession && (
          <View style={styles.activeBanner}>
            <Text style={styles.activeBannerText}>
              Активна: {activeSession.programName ?? 'Тренировка'}
            </Text>
            <TouchableOpacity
              style={styles.completeBtn}
              onPress={() => completeWorkout(activeSession.id)}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.completeBtnText}>Завершить</Text>
              }
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'programs' && styles.tabActive]}
          onPress={() => setTab('programs')}
        >
          <Text style={[styles.tabText, tab === 'programs' && styles.tabTextActive]}>Программы</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'history' && styles.tabActive]}
          onPress={() => setTab('history')}
        >
          <Text style={[styles.tabText, tab === 'history' && styles.tabTextActive]}>История</Text>
        </TouchableOpacity>
      </View>

      {tab === 'programs' ? (
        <FlatList
          data={programs}
          keyExtractor={(p) => String(p.id)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  {item.goal && <Text style={styles.cardGoal}>{item.goal}</Text>}
                </View>
                <TouchableOpacity
                  onPress={() => setExpandedProgram(expandedProgram === item.id ? null : item.id)}
                >
                  <Text style={styles.expandBtn}>
                    {expandedProgram === item.id ? '▲' : '▼'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.cardMeta}>
                {item.daysPerWeek != null && (
                  <Text style={styles.metaTag}>{item.daysPerWeek} дн/нед</Text>
                )}
                {item.durationWeeks != null && (
                  <Text style={styles.metaTag}>{item.durationWeeks} нед</Text>
                )}
                <Text style={styles.metaTag}>{totalExercises(item)} упражнений</Text>
              </View>

              {expandedProgram === item.id && (
                <View style={styles.daysContainer}>
                  {item.days.map((day) => (
                    <View key={day.dayNumber} style={styles.dayBlock}>
                      <Text style={styles.dayTitle}>{day.name}</Text>
                      {day.exercises.map((ex, i) => (
                        <Text key={i} style={styles.exerciseLine}>
                          • {ex.exerciseName} — {ex.sets}×{ex.reps}
                        </Text>
                      ))}
                    </View>
                  ))}
                </View>
              )}

              <TouchableOpacity
                style={[styles.startBtn, !!activeSession && styles.startBtnDisabled]}
                onPress={() => startWorkout(item)}
                disabled={!!activeSession || loading}
              >
                <Text style={styles.startBtnText}>
                  {activeSession ? 'Завершите текущую тренировку' : '▶ Начать тренировку'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {loadError ? `Ошибка загрузки:\n${loadError}` : 'Загрузка программ...'}
            </Text>
          }
        />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(s) => String(s.id)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.sessionCard}>
              <View>
                <Text style={styles.sessionName}>{item.programName ?? 'Тренировка'}</Text>
                <Text style={styles.sessionDate}>
                  {new Date(item.date).toLocaleDateString('ru-RU', {
                    day: 'numeric', month: 'long',
                  })}
                </Text>
              </View>
              <View style={[styles.badge, item.isCompleted ? styles.badgeDone : styles.badgeActive]}>
                <Text style={[styles.badgeText, item.isCompleted ? styles.badgeTextDone : styles.badgeTextActive]}>
                  {item.isCompleted ? '✓ Завершена' : '▶ Активна'}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>История тренировок пуста</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: { backgroundColor: '#722ed1', padding: 20, paddingTop: 50 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  activeBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
    padding: 10,
  },
  activeBannerText: { color: '#fff', fontSize: 13, flex: 1, marginRight: 8 },
  completeBtn: { backgroundColor: '#52c41a', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 },
  completeBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  tabs: { flexDirection: 'row', margin: 12, backgroundColor: '#fff', borderRadius: 10, elevation: 1 },
  tab: { flex: 1, padding: 12, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: '#722ed1' },
  tabText: { color: '#999', fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  list: { padding: 12, paddingBottom: 24 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  cardGoal: { fontSize: 13, color: '#722ed1', marginTop: 2 },
  expandBtn: { fontSize: 16, color: '#999', paddingLeft: 8 },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  metaTag: {
    backgroundColor: '#f0e6ff',
    color: '#722ed1',
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  daysContainer: { marginBottom: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10 },
  dayBlock: { marginBottom: 10 },
  dayTitle: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 4 },
  exerciseLine: { fontSize: 13, color: '#666', paddingLeft: 4, lineHeight: 20 },
  startBtn: { backgroundColor: '#722ed1', borderRadius: 8, padding: 12, alignItems: 'center' },
  startBtnDisabled: { backgroundColor: '#d9d9d9' },
  startBtnText: { color: '#fff', fontWeight: '600' },
  sessionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    elevation: 1,
  },
  sessionName: { fontSize: 14, fontWeight: '500', color: '#333' },
  sessionDate: { fontSize: 12, color: '#999', marginTop: 2 },
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDone: { backgroundColor: '#f6ffed' },
  badgeActive: { backgroundColor: '#fff7e6' },
  badgeText: { fontSize: 12, fontWeight: '500' },
  badgeTextDone: { color: '#52c41a' },
  badgeTextActive: { color: '#faad14' },
  empty: { textAlign: 'center', color: '#999', marginTop: 40 },
});
