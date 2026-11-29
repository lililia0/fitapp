import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Button, Input, List, Typography, Modal, Form, InputNumber, Select, Tag, message, Popconfirm } from 'antd';
import { PlusOutlined, SearchOutlined, FireOutlined, DeleteOutlined } from '@ant-design/icons';
import { nutritionApi } from '../../api';

const { Title, Text } = Typography;

const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Завтрак', lunch: 'Обед', dinner: 'Ужин', snack: 'Перекус'
};

export default function NutritionPage() {
  const today = new Date().toISOString().split('T')[0];
  const [summary, setSummary] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [addModal, setAddModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [form] = Form.useForm();

  const loadSummary = () =>
    nutritionApi.getDailySummary(today).then(r => setSummary(r.data));

  useEffect(() => { loadSummary(); }, []);

  const searchProducts = (val: string) => {
    setSearch(val);
    nutritionApi.getProducts(val).then(r => setProducts(r.data));
  };

  useEffect(() => { nutritionApi.getProducts().then(r => setProducts(r.data)); }, []);

  const handleRemove = async (logId: string, itemIndex: number) => {
    try {
      await nutritionApi.removeMealItem(logId, itemIndex);
      message.success('Удалено');
      loadSummary();
    } catch {
      message.error('Ошибка удаления');
    }
  };

  const handleAdd = async (values: any) => {
    if (!selected) return;
    try {
      await nutritionApi.addMealItem({
        date: today,
        mealType: values.mealType,
        productId: selected.id,
        productName: selected.name,
        grams: values.grams,
        caloriesPer100g: selected.caloriesPer100g,
        proteinPer100g: selected.proteinPer100g,
        fatPer100g: selected.fatPer100g,
        carbsPer100g: selected.carbsPer100g,
      });
      message.success('Добавлено!');
      setAddModal(false);
      form.resetFields();
      setSelected(null);
      loadSummary();
    } catch {
      message.error('Ошибка добавления');
    }
  };

  return (
    <div>
      <Title level={4}><FireOutlined /> Питание — {new Date().toLocaleDateString('ru-RU')}</Title>

      {summary && (
        <Card style={{ marginBottom: 16, background: 'linear-gradient(135deg, #52c41a11, #52c41a22)' }}>
          <Row gutter={32} justify="space-around">
            {[
              { label: 'Калории', val: Math.round(summary.totalCalories), unit: 'ккал', color: '#ff4d4f' },
              { label: 'Белки', val: Math.round(summary.totalProtein), unit: 'г', color: '#52c41a' },
              { label: 'Жиры', val: Math.round(summary.totalFat), unit: 'г', color: '#faad14' },
              { label: 'Углеводы', val: Math.round(summary.totalCarbs), unit: 'г', color: '#1890ff' },
            ].map(({ label, val, unit, color }) => (
              <Col key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 700, color }}>{val} {unit}</div>
                <Text type="secondary">{label}</Text>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      <Row gutter={16}>
        <Col xs={24} md={14}>
          <Card title="Приёмы пищи" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModal(true)} style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}>Добавить</Button>}>
            {Object.entries(MEAL_LABELS).map(([type, label]) => {
              const meal = summary?.meals?.find((m: any) => m.mealType === type);
              return (
                <Card key={type} type="inner" title={label} style={{ marginBottom: 8 }} extra={meal ? <Tag color="green">{Math.round(meal.totalCalories)} ккал</Tag> : null}>
                  {meal?.items?.length ? meal.items.map((item: any, i: number) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, padding: '3px 0' }}>
                      <span>{item.productName} {item.grams}г</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ color: '#888' }}>{item.calories} ккал</span>
                        <Popconfirm
                          title="Удалить этот продукт?"
                          onConfirm={() => handleRemove(meal.id, i)}
                          okText="Да"
                          cancelText="Нет"
                          okButtonProps={{ danger: true }}
                        >
                          <Button type="text" danger icon={<DeleteOutlined />} size="small" />
                        </Popconfirm>
                      </span>
                    </div>
                  )) : <Text type="secondary">Нет записей</Text>}
                </Card>
              );
            })}
          </Card>
        </Col>
        <Col xs={24} md={10}>
          <Card title="База продуктов">
            <Input prefix={<SearchOutlined />} placeholder="Поиск продукта..." value={search} onChange={e => searchProducts(e.target.value)} style={{ marginBottom: 8 }} />
            <List size="small" dataSource={products.slice(0, 15)} renderItem={(p: any) => (
              <List.Item
                style={{ cursor: 'pointer' }}
                onClick={() => { setSelected(p); setAddModal(true); }}
                extra={<Text type="secondary">{p.caloriesPer100g} ккал/100г</Text>}
              >
                <List.Item.Meta title={p.name} description={<Tag>{p.category}</Tag>} />
              </List.Item>
            )} />
          </Card>
        </Col>
      </Row>

      <Modal title="Добавить в дневник" open={addModal} onCancel={() => { setAddModal(false); setSelected(null); }} footer={null}>
        {selected && <Text strong>{selected.name}</Text>}
        <Form form={form} onFinish={handleAdd} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="mealType" label="Приём пищи" rules={[{ required: true }]}>
            <Select options={Object.entries(MEAL_LABELS).map(([v, l]) => ({ value: v, label: l }))} />
          </Form.Item>
          <Form.Item name="grams" label="Граммы" rules={[{ required: true }]} initialValue={100}>
            <InputNumber min={1} max={2000} addonAfter="г" style={{ width: '100%' }} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}>
            Добавить
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
