import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { nutritionApi, Product, MealLog } from '../api/nutrition';

const MEAL_TYPES = [
  { key: 'breakfast', label: 'Завтрак' },
  { key: 'lunch', label: 'Обед' },
  { key: 'dinner', label: 'Ужин' },
  { key: 'snack', label: 'Перекус' },
];

export default function NutritionScreen() {
  const [logs, setLogs] = useState<MealLog[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [mealType, setMealType] = useState('breakfast');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const loadLogs = async () => {
    try {
      const { data } = await nutritionApi.getMealLogs(today);
      setLogs(data);
    } catch {}
  };

  const searchProducts = async (q: string) => {
    try {
      const { data } = await nutritionApi.getProducts(q || undefined);
      setProducts(data);
    } catch {}
  };

  useEffect(() => { loadLogs(); searchProducts(''); }, []);

  useEffect(() => {
    const timer = setTimeout(() => { searchProducts(search); }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLogs();
    setRefreshing(false);
  };

  const openAddModal = (product: Product) => {
    setSelectedProduct(product);
    setQuantity('100');
    setModalVisible(true);
  };

  const removeItem = (logId: string, itemIndex: number, name: string) => {
    Alert.alert('Удалить', `Удалить "${name}" из приёма пищи?`, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить', style: 'destructive', onPress: async () => {
          setDeleting(true);
          try {
            await nutritionApi.removeMealItem(logId, itemIndex);
            await loadLogs();
          } catch {
            Alert.alert('Ошибка удаления');
          }
          setDeleting(false);
        },
      },
    ]);
  };

  const addMeal = async () => {
    if (!selectedProduct || !quantity) return;
    const grams = parseFloat(quantity);
    if (isNaN(grams) || grams <= 0) {
      Alert.alert('Введите корректное количество граммов');
      return;
    }
    setLoading(true);
    try {
      await nutritionApi.addMealLog({
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        grams,
        mealType,
        date: today,
        caloriesPer100g: selectedProduct.caloriesPer100g,
        proteinPer100g: selectedProduct.proteinPer100g,
        fatPer100g: selectedProduct.fatPer100g,
        carbsPer100g: selectedProduct.carbsPer100g,
      });
      setModalVisible(false);
      setSearch('');
      await loadLogs();
      Alert.alert('Добавлено!');
    } catch {
      Alert.alert('Ошибка добавления');
    }
    setLoading(false);
  };

  const totalCalories = logs.reduce((sum, l) => sum + (l.totalCalories || 0), 0);

  const grouped = MEAL_TYPES.map((mt) => ({
    ...mt,
    logs: logs.filter((l) => l.mealType === mt.key),
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🥗 Дневник питания</Text>
        <Text style={styles.subtitle}>{Math.round(totalCalories)} ккал сегодня</Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Поиск продуктов..."
        value={search}
        onChangeText={setSearch}
        placeholderTextColor="#999"
      />

      {search.length > 0 ? (
        <FlatList
          data={products}
          keyExtractor={(p) => String(p.id)}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.productRow} onPress={() => openAddModal(item)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productMeta}>
                  {Math.round(item.caloriesPer100g)} ккал · Б:{item.proteinPer100g}г · Ж:{item.fatPer100g}г · У:{item.carbsPer100g}г
                </Text>
              </View>
              <Text style={styles.tapHint}>Нажмите</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.empty}>Продукты не найдены</Text>}
        />
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={(g) => g.key}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item: group }) => (
            <View style={styles.group}>
              <Text style={styles.groupTitle}>{group.label}</Text>
              {group.logs.length === 0 && <Text style={styles.emptyGroup}>Пусто</Text>}
              {group.logs.flatMap((log) =>
                log.items.map((item, i) => (
                  <TouchableOpacity
                    key={`${log.id}-${i}`}
                    style={styles.logRow}
                    onLongPress={() => removeItem(log.id, i, item.productName)}
                    delayLongPress={400}
                  >
                    <Text style={styles.logName}>{item.productName}</Text>
                    <Text style={styles.logCal}>
                      {item.grams}г · {item.calories} ккал
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}
        />
      )}

      <Modal visible={modalVisible} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={0}
          >
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <Text style={styles.modalTitle}>{selectedProduct?.name}</Text>
              <Text style={styles.modalMeta}>
                {selectedProduct ? Math.round(selectedProduct.caloriesPer100g) : 0} ккал/100г ·{' '}
                Б:{selectedProduct?.proteinPer100g}г · Ж:{selectedProduct?.fatPer100g}г · У:{selectedProduct?.carbsPer100g}г
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Количество (г)"
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              <View style={styles.mealTypeRow}>
                {MEAL_TYPES.map((mt) => (
                  <TouchableOpacity
                    key={mt.key}
                    style={[styles.mealTypeBtn, mealType === mt.key && styles.mealTypeActive]}
                    onPress={() => setMealType(mt.key)}
                  >
                    <Text style={[styles.mealTypeText, mealType === mt.key && styles.mealTypeTextActive]}>
                      {mt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelText}>Отмена</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.confirmBtn} onPress={addMeal} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.confirmText}>Добавить</Text>}
                </TouchableOpacity>
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: { backgroundColor: '#52c41a', padding: 20, paddingTop: 50 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  search: {
    margin: 12,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    elevation: 2,
    color: '#333',
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 10,
    padding: 12,
    elevation: 1,
  },
  productName: { fontSize: 14, fontWeight: '500', color: '#333' },
  productMeta: { fontSize: 12, color: '#999', marginTop: 2 },
  tapHint: { color: '#52c41a', fontWeight: '500', fontSize: 12, marginLeft: 8 },
  empty: { textAlign: 'center', color: '#999', marginTop: 20 },
  group: { backgroundColor: '#fff', margin: 12, marginBottom: 4, borderRadius: 12, padding: 12, elevation: 1 },
  groupTitle: { fontSize: 15, fontWeight: '600', color: '#333', marginBottom: 8 },
  emptyGroup: { fontSize: 13, color: '#ccc', fontStyle: 'italic' },
  logRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#f5f5f5' },
  logName: { fontSize: 14, color: '#333', flex: 1 },
  logCal: { fontSize: 13, color: '#999' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  modalMeta: { fontSize: 13, color: '#999', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#d9d9d9', borderRadius: 8, padding: 12, fontSize: 15, marginBottom: 12, color: '#333' },
  mealTypeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  mealTypeBtn: { borderWidth: 1, borderColor: '#d9d9d9', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  mealTypeActive: { backgroundColor: '#52c41a', borderColor: '#52c41a' },
  mealTypeText: { fontSize: 13, color: '#666' },
  mealTypeTextActive: { color: '#fff' },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: '#d9d9d9', borderRadius: 8, padding: 14, alignItems: 'center' },
  cancelText: { color: '#666', fontSize: 15 },
  confirmBtn: { flex: 1, backgroundColor: '#52c41a', borderRadius: 8, padding: 14, alignItems: 'center' },
  confirmText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
