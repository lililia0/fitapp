import React, { useEffect, useState } from 'react';
import { Form, Input, InputNumber, Select, Button, Card, Typography, message, Row, Col, Statistic, Divider, Popconfirm } from 'antd';
import { UserOutlined, CalculatorOutlined, LogoutOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';
import { profileApi, nutritionApi } from '../../api';

const { Title, Text } = Typography;

export default function ProfilePage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [norm, setNorm] = useState<any>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  useEffect(() => {
    profileApi.get().then(r => {
      form.setFieldsValue(r.data);
      if (r.data.weight && r.data.height && r.data.age) calcNorm(r.data);
    });
  }, []);

  const calcNorm = (values: any) => {
    if (!values.weight || !values.height || !values.age) return;
    nutritionApi.calculateNorm({
      weight: values.weight, height: values.height, age: values.age,
      gender: values.gender || 'male',
      activity: values.activityLevel || 'MODERATE',
      goal: values.goal || 'maintain',
    }).then(r => setNorm(r.data)).catch(() => {});
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await profileApi.update(values);
      message.success('Профиль сохранён');
      calcNorm(values);
    } catch { message.error('Ошибка сохранения'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 700 }}>
      <Title level={4}><UserOutlined /> Мой профиль</Title>

      <Card title="Антропометрические данные">
        <Form form={form} onFinish={onFinish} layout="vertical" onValuesChange={(_, all) => calcNorm(all)}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="firstName" label="Имя"><Input /></Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="lastName" label="Фамилия"><Input /></Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Form.Item name="gender" label="Пол">
                <Select options={[{ value: 'male', label: 'Мужской' }, { value: 'female', label: 'Женский' }]} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="age" label="Возраст">
                <InputNumber min={10} max={120} addonAfter="лет" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="birthDate" label="Дата рождения">
                <Input type="date" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="weight" label="Вес">
                <InputNumber min={30} max={300} addonAfter="кг" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="height" label="Рост">
                <InputNumber min={100} max={250} addonAfter="см" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="goal" label="Цель">
                <Select options={[{ value: 'loss', label: 'Похудение' }, { value: 'maintain', label: 'Поддержание' }, { value: 'gain', label: 'Набор массы' }]} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="activityLevel" label="Уровень активности">
                <Select options={[
                  { value: 'SEDENTARY', label: 'Минимальная' },
                  { value: 'LIGHT', label: 'Слабая (1-3 раза/нед)' },
                  { value: 'MODERATE', label: 'Средняя (3-5 раз/нед)' },
                  { value: 'ACTIVE', label: 'Высокая (6-7 раз/нед)' },
                  { value: 'VERY_ACTIVE', label: 'Сверхвысокая' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Button type="primary" htmlType="submit" loading={loading} style={{ backgroundColor: '#4CAF50', borderColor: '#4CAF50' }}>
            Сохранить
          </Button>
        </Form>
      </Card>

      {norm && (
        <Card title={<><CalculatorOutlined /> Расчёт КБЖУ по формуле Миффлина–Сан Жеора</>} style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col xs={12} sm={6}><Statistic title="BMR" value={norm.bmr} suffix="ккал" /></Col>
            <Col xs={12} sm={6}><Statistic title="TDEE (калории)" value={norm.calories} suffix="ккал" valueStyle={{ color: '#ff4d4f' }} /></Col>
            <Col xs={12} sm={6}><Statistic title="Белки" value={norm.protein} suffix="г" valueStyle={{ color: '#52c41a' }} /></Col>
            <Col xs={12} sm={6}><Statistic title="Жиры" value={norm.fat} suffix="г" valueStyle={{ color: '#faad14' }} /></Col>
          </Row>
          <Divider />
          <Text type="secondary">BMR — базовый обмен веществ. TDEE — суточная норма калорий с учётом активности и цели.</Text>
        </Card>
      )}

      <Card title="Аккаунт" style={{ marginTop: 16 }}>
        <Popconfirm
          title="Выйти из аккаунта?"
          description="Вы будете перенаправлены на страницу входа."
          onConfirm={handleLogout}
          okText="Выйти"
          cancelText="Отмена"
          okButtonProps={{ danger: true }}
        >
          <Button icon={<LogoutOutlined />} danger>Выйти из аккаунта</Button>
        </Popconfirm>
      </Card>
    </div>
  );
}
