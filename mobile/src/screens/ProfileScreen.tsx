import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { userApi, UserProfile } from '../api/user';
import { nutritionApi } from '../api/nutrition';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const ACTIVITY_OPTIONS = [
  { key: 'sedentary', label: 'Сидячий (нет тренировок)' },
  { key: 'light', label: 'Лёгкий (1-3 раза/нед)' },
  { key: 'moderate', label: 'Умеренный (3-5 раз/нед)' },
  { key: 'active', label: 'Активный (6-7 раз/нед)' },
  { key: 'very_active', label: 'Очень активный' },
];

const GOAL_OPTIONS = [
  { key: 'lose_weight', label: 'Похудение' },
  { key: 'maintain', label: 'Поддержание веса' },
  { key: 'gain_muscle', label: 'Набор мышечной массы' },
];

export default function ProfileScreen() {
  const user = useSelector((s: RootState) => s.auth.user);
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    weight: 70,
    height: 175,
    age: 25,
    gender: 'male',
    activityLevel: 'moderate',
    goal: 'maintain',
  });
  const [norm, setNorm] = useState<{ calories: number; protein: number; fat: number; carbs: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const { data } = await userApi.getProfile();
      setProfile(data);
      await calcNorm(data);
    } catch {}
    setLoading(false);
  };

  const calcNorm = async (p: Partial<UserProfile>) => {
    if (!p.weight || !p.height || !p.age || !p.gender || !p.activityLevel || !p.goal) return;
    try {
      const { data } = await nutritionApi.getDailyNorm({
        weight: p.weight,
        height: p.height,
        age: p.age,
        gender: p.gender,
        activityLevel: p.activityLevel,
        goal: p.goal,
      });
      setNorm(data);
    } catch {}
  };

  useEffect(() => { loadProfile(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      await userApi.updateProfile(profile);
      await calcNorm(profile);
      Alert.alert('Профиль сохранён!');
    } catch {
      Alert.alert('Ошибка сохранения');
    }
    setSaving(false);
  };

  const update = (key: keyof UserProfile, value: any) => {
    const updated = { ...profile, [key]: value };
    setProfile(updated);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1890ff" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.avatar}>👤</Text>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {norm && (
        <View style={styles.normCard}>
          <Text style={styles.normTitle}>Ваша суточная норма</Text>
          <View style={styles.normRow}>
            <View style={styles.normItem}><Text style={styles.normNum}>{Math.round(norm.calories)}</Text><Text style={styles.normLabel}>ккал</Text></View>
            <View style={styles.normItem}><Text style={[styles.normNum, { color: '#52c41a' }]}>{Math.round(norm.protein)}г</Text><Text style={styles.normLabel}>белки</Text></View>
            <View style={styles.normItem}><Text style={[styles.normNum, { color: '#faad14' }]}>{Math.round(norm.fat)}г</Text><Text style={styles.normLabel}>жиры</Text></View>
            <View style={styles.normItem}><Text style={[styles.normNum, { color: '#1890ff' }]}>{Math.round(norm.carbs)}г</Text><Text style={styles.normLabel}>углеводы</Text></View>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Антропометрия</Text>

        <Text style={styles.label}>Вес (кг)</Text>
        <TextInput
          style={styles.input}
          value={String(profile.weight ?? '')}
          onChangeText={(v) => update('weight', parseFloat(v) || 0)}
          keyboardType="numeric"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Рост (см)</Text>
        <TextInput
          style={styles.input}
          value={String(profile.height ?? '')}
          onChangeText={(v) => update('height', parseFloat(v) || 0)}
          keyboardType="numeric"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Возраст</Text>
        <TextInput
          style={styles.input}
          value={String(profile.age ?? '')}
          onChangeText={(v) => update('age', parseInt(v) || 0)}
          keyboardType="numeric"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Пол</Text>
        <View style={styles.optionRow}>
          {(['male', 'female'] as const).map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.optionBtn, profile.gender === g && styles.optionActive]}
              onPress={() => update('gender', g)}
            >
              <Text style={[styles.optionText, profile.gender === g && styles.optionTextActive]}>
                {g === 'male' ? '♂ Мужской' : '♀ Женский'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Уровень активности</Text>
        {ACTIVITY_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.key}
            style={[styles.radioBtn, profile.activityLevel === o.key && styles.radioActive]}
            onPress={() => update('activityLevel', o.key)}
          >
            <View style={[styles.radio, profile.activityLevel === o.key && styles.radioFilled]} />
            <Text style={styles.radioText}>{o.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Цель</Text>
        {GOAL_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.key}
            style={[styles.radioBtn, profile.goal === o.key && styles.radioActive]}
            onPress={() => update('goal', o.key)}
          >
            <View style={[styles.radio, profile.goal === o.key && styles.radioFilled]} />
            <Text style={styles.radioText}>{o.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={save} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Сохранить профиль</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: '#1890ff', padding: 24, paddingTop: 50, alignItems: 'center' },
  avatar: { fontSize: 60 },
  name: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginTop: 8 },
  email: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  normCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  normTitle: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 12 },
  normRow: { flexDirection: 'row', justifyContent: 'space-around' },
  normItem: { alignItems: 'center' },
  normNum: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  normLabel: { fontSize: 11, color: '#999', marginTop: 2 },
  section: { backgroundColor: '#fff', margin: 12, marginBottom: 4, borderRadius: 12, padding: 16, elevation: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  label: { fontSize: 13, color: '#666', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    marginBottom: 12,
    color: '#333',
  },
  optionRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  optionBtn: { flex: 1, borderWidth: 1, borderColor: '#d9d9d9', borderRadius: 8, padding: 10, alignItems: 'center' },
  optionActive: { backgroundColor: '#1890ff', borderColor: '#1890ff' },
  optionText: { color: '#666', fontSize: 14 },
  optionTextActive: { color: '#fff' },
  radioBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  radioActive: {},
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#d9d9d9', marginRight: 10 },
  radioFilled: { backgroundColor: '#1890ff', borderColor: '#1890ff' },
  radioText: { fontSize: 14, color: '#333' },
  saveBtn: {
    backgroundColor: '#1890ff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
