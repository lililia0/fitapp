import React from 'react';
import { Layout, Menu, Avatar, Dropdown } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  DashboardOutlined, FireOutlined, ThunderboltOutlined,
  RobotOutlined, UserOutlined, LogoutOutlined, RiseOutlined
} from '@ant-design/icons';
import { logout } from '../../store/slices/authSlice';
import type { RootState } from '../../store';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Дашборд' },
  { key: '/nutrition', icon: <FireOutlined />, label: 'Питание' },
  { key: '/workout', icon: <ThunderboltOutlined />, label: 'Тренировки' },
  { key: '/assistant', icon: <RobotOutlined />, label: 'ИИ-ассистент' },
  { key: '/progress', icon: <RiseOutlined />, label: 'Прогресс' },
  { key: '/profile', icon: <UserOutlined />, label: 'Профиль' },
];

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);

  const userMenu = {
    items: [{ key: 'logout', icon: <LogoutOutlined />, label: 'Выйти' }],
    onClick: () => dispatch(logout() as any),
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
        <div style={{ padding: '16px', fontSize: 18, fontWeight: 700, color: '#4CAF50' }}>
          🏋️ FitApp
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '0 24px' }}>
          <Dropdown menu={userMenu}>
            <Avatar icon={<UserOutlined />} style={{ cursor: 'pointer', backgroundColor: '#4CAF50' }} />
          </Dropdown>
        </Header>
        <Content style={{ padding: 24, background: '#f5f5f5' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
