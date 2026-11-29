import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Typography, Spin } from 'antd';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { RiseOutlined, ThunderboltOutlined, FireOutlined } from '@ant-design/icons';
import { nutritionApi, workoutApi } from '../../api';

const { Title } = Typography;

function getLast7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
}

function shortDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function ProgressPage() {
  const [nutritionData, setNutritionData] = useState<any[]>([]);
  const [workoutData, setWorkoutData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const days = getLast7Days();

    Promise.all([
      ...days.map(date =>
        nutritionApi.getDailySummary(date)
          .then(r => ({ date, ...r.data }))
          .catch(() => ({ date, totalCalories: 0, totalProtein: 0, totalFat: 0, totalCarbs: 0 }))
      ),
      workoutApi.getSessions().catch(() => ({ data: [] })),
    ]).then(results => {
      const nutrition = (results.slice(0, 7) as any[]).map((r, i) => ({
        date: shortDate(days[i]),
        calories: Math.round(r.totalCalories ?? r.calories ?? 0),
        protein:  Math.round(r.totalProtein  ?? r.protein  ?? 0),
        fat:      Math.round(r.totalFat      ?? r.fat      ?? 0),
        carbs:    Math.round(r.totalCarbs    ?? r.carbs    ?? 0),
      }));
      setNutritionData(nutrition);

      const sessionCountMap: Record<string, number> = {};
      days.forEach(d => { sessionCountMap[shortDate(d)] = 0; });
      const sessions: any[] = (results[7] as any).data ?? [];
      sessions.forEach(s => {
        const key = shortDate((s.sessionDate ?? s.date ?? '').split('T')[0]);
        if (key in sessionCountMap) sessionCountMap[key]++;
      });
      setWorkoutData(days.map(d => ({ date: shortDate(d), count: sessionCountMap[shortDate(d)] })));

      setLoading(false);
    });
  }, []);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;

  return (
    <div>
      <Title level={4}><RiseOutlined /> Прогресс</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title={<><FireOutlined /> Калории за 7 дней</>}>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={nutritionData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis unit=" ккал" width={80} />
                <Tooltip formatter={(v: any) => [`${v} ккал`, 'Калории']} />
                <Line
                  type="monotone" dataKey="calories" name="Калории"
                  stroke="#ff4d4f" strokeWidth={2} dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24}>
          <Card title="КБЖУ за 7 дней (г)">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={nutritionData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis unit=" г" width={60} />
                <Tooltip />
                <Legend />
                <Bar dataKey="protein" name="Белки"    fill="#52c41a" />
                <Bar dataKey="fat"     name="Жиры"     fill="#faad14" />
                <Bar dataKey="carbs"   name="Углеводы" fill="#1677ff" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24}>
          <Card title={<><ThunderboltOutlined /> Тренировки за 7 дней</>}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={workoutData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} width={40} />
                <Tooltip formatter={(v: any) => [`${v}`, 'Тренировок']} />
                <Bar dataKey="count" name="Тренировки" fill="#4CAF50" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
