import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Progress, Typography, Spin, Empty } from 'antd';
import { FireOutlined, ThunderboltOutlined, TrophyOutlined } from '@ant-design/icons';
import { nutritionApi, workoutApi, profileApi } from '../../api';

const { Title } = Typography;

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [norm, setNorm] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    Promise.all([
      nutritionApi.getDailySummary(today).then(r => setSummary(r.data)).catch(() => {}),
      profileApi.get().then(r => setProfile(r.data)).catch(() => {}),
      workoutApi.getSessions().then(r => setSessions(r.data?.slice(0, 3) || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (profile?.weight && profile?.height && profile?.age) {
      nutritionApi.calculateNorm({
        weight: profile.weight, height: profile.height,
        age: profile.age, gender: profile.gender || 'male',
        activity: profile.activityLevel || 'MODERATE',
        goal: profile.goal || 'maintain',
      }).then(r => setNorm(r.data)).catch(() => {});
    }
  }, [profile]);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;

  const caloriesTarget = norm?.calories || 2000;
  const caloriesEaten = summary?.totalCalories || 0;
  const caloriesPct = Math.min(100, Math.round(caloriesEaten / caloriesTarget * 100));

  return (
    <div>
      <Title level={4}>Сегодня, {new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Калории" value={caloriesEaten} suffix={`/ ${caloriesTarget} ккал`} prefix={<FireOutlined style={{ color: '#ff4d4f' }} />} />
            <Progress percent={caloriesPct} strokeColor="#ff4d4f" style={{ marginTop: 8 }} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Белки" value={Math.round(summary?.totalProtein || 0)} suffix={`/ ${norm?.protein || 150} г`} valueStyle={{ color: '#52c41a' }} />
            <Progress percent={Math.min(100, Math.round((summary?.totalProtein || 0) / (norm?.protein || 150) * 100))} strokeColor="#52c41a" style={{ marginTop: 8 }} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Тренировок на этой неделе" value={sessions.filter(s => s.isCompleted).length} suffix="из 3 запланированных" prefix={<ThunderboltOutlined style={{ color: '#1890ff' }} />} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title={<><FireOutlined /> Питание сегодня</>}>
            {summary?.meals?.length ? (
              summary.meals.map((m: any) => (
                <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <span>{m.mealType === 'breakfast' ? 'Завтрак' : m.mealType === 'lunch' ? 'Обед' : m.mealType === 'dinner' ? 'Ужин' : 'Перекус'}</span>
                  <span style={{ color: '#ff4d4f' }}>{Math.round(m.totalCalories)} ккал</span>
                </div>
              ))
            ) : <Empty description="Нет записей о питании" image={Empty.PRESENTED_IMAGE_SIMPLE} />}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title={<><ThunderboltOutlined /> Последние тренировки</>}>
            {sessions.length ? (
              sessions.map((s: any) => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <span>{s.programName || 'Тренировка'}</span>
                  <span style={{ color: s.isCompleted ? '#52c41a' : '#faad14' }}>{s.isCompleted ? '✓ Выполнено' : '○ Запланировано'}</span>
                </div>
              ))
            ) : <Empty description="Нет тренировок" image={Empty.PRESENTED_IMAGE_SIMPLE} />}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
