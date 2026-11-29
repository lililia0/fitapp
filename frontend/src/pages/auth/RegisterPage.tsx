import React from 'react';
import { Form, Input, Button, Card, Typography, Alert } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../store/slices/authSlice';
import type { RootState } from '../../store';

const { Title } = Typography;

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s: RootState) => s.auth);

  const onFinish = async (values: any) => {
    const result = await dispatch(register(values) as any);
    if (result.type.endsWith('/fulfilled')) navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
      <Card style={{ width: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 40 }}>🏋️</div>
          <Title level={3} style={{ margin: 0, color: '#4CAF50' }}>Регистрация</Title>
        </div>
        {error && <Alert message={error} type="error" style={{ marginBottom: 16 }} />}
        <Form onFinish={onFinish} layout="vertical">
          <Form.Item name="firstName" label="Имя">
            <Input size="large" placeholder="Иван" />
          </Form.Item>
          <Form.Item name="lastName" label="Фамилия">
            <Input size="large" placeholder="Иванов" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input size="large" placeholder="email@example.com" />
          </Form.Item>
          <Form.Item name="password" label="Пароль" rules={[{ required: true, min: 6 }]}>
            <Input.Password size="large" placeholder="Минимум 6 символов" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={loading} style={{ backgroundColor: '#4CAF50', borderColor: '#4CAF50' }}>
            Создать аккаунт
          </Button>
        </Form>
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Typography.Text>Уже есть аккаунт? <Link to="/login">Войти</Link></Typography.Text>
        </div>
      </Card>
    </div>
  );
}
