import React from 'react';
import { Form, Input, Button, Card, Typography, Alert } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../../store/slices/authSlice';
import type { RootState } from '../../store';

const { Title } = Typography;

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s: RootState) => s.auth);

  const onFinish = async (values: any) => {
    const result = await dispatch(login(values) as any);
    if (result.type.endsWith('/fulfilled')) navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
      <Card style={{ width: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 40 }}>🏋️</div>
          <Title level={3} style={{ margin: 0, color: '#4CAF50' }}>FitApp</Title>
          <Typography.Text type="secondary">Войдите в свой аккаунт</Typography.Text>
        </div>
        {error && <Alert message={error} type="error" style={{ marginBottom: 16 }} />}
        <Form onFinish={onFinish} layout="vertical">
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input size="large" placeholder="email@example.com" />
          </Form.Item>
          <Form.Item name="password" label="Пароль" rules={[{ required: true }]}>
            <Input.Password size="large" placeholder="Пароль" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={loading} style={{ backgroundColor: '#4CAF50', borderColor: '#4CAF50' }}>
            Войти
          </Button>
        </Form>
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Typography.Text>Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></Typography.Text>
        </div>
      </Card>
    </div>
  );
}
