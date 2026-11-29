import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Button, List, Tag, Typography, Modal, Form, Input, InputNumber, Select, message, Space, Collapse } from 'antd';
import { PlusOutlined, ThunderboltOutlined, PlayCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { workoutApi } from '../../api';

const { Title, Text } = Typography;

export default function WorkoutPage() {
  const [programs, setPrograms] = useState<any[]>([]);
  const [exercises, setExercises] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [createModal, setCreateModal] = useState(false);
  const [form] = Form.useForm();

  const loadAll = () => {
    workoutApi.getPrograms().then(r => setPrograms(r.data || [])).catch(() => {});
    workoutApi.getExercises().then(r => setExercises(r.data || [])).catch(() => {});
    workoutApi.getSessions().then(r => setSessions(r.data?.slice(0, 5) || [])).catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);

  const startSession = async (program: any) => {
    const today = new Date().toISOString().split('T')[0];
    try {
      await workoutApi.createSession({ programId: program.id, programName: program.name, date: today });
      message.success('Тренировка начата!');
      loadAll();
    } catch { message.error('Ошибка'); }
  };

  const createProgram = async (values: any) => {
    try {
      await workoutApi.createProgram({ name: values.name, goal: values.goal, daysPerWeek: values.daysPerWeek, days: [] });
      message.success('Программа создана!');
      setCreateModal(false);
      form.resetFields();
      loadAll();
    } catch { message.error('Ошибка'); }
  };

  const muscleGroups = [...new Set(exercises.map((e: any) => e.muscleGroup))];

  return (
    <div>
      <Title level={4}><ThunderboltOutlined /> Тренировки</Title>
      <Row gutter={16}>
        <Col xs={24} md={14}>
          <Card title="Мои программы" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModal(true)} style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}>Создать</Button>}>
            {programs.length ? programs.map(p => (
              <Card key={p.id} type="inner" style={{ marginBottom: 8 }}
                extra={<Button icon={<PlayCircleOutlined />} type="primary" size="small" onClick={() => startSession(p)}>Начать</Button>}>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <Space style={{ marginTop: 4 }}>
                  {p.goal && <Tag color="blue">{p.goal}</Tag>}
                  {p.daysPerWeek && <Tag>{p.daysPerWeek} дн/нед</Tag>}
                </Space>
                {p.days?.length > 0 && (
                  <Collapse ghost style={{ marginTop: 8 }} items={p.days.map((d: any) => ({
                    key: d.dayNumber,
                    label: `День ${d.dayNumber}: ${d.name}`,
                    children: d.exercises?.map((e: any, i: number) => (
                      <div key={i} style={{ fontSize: 13, padding: '2px 0' }}>
                        {e.exerciseName} — {e.sets} × {e.reps}
                      </div>
                    )),
                  }))} />
                )}
              </Card>
            )) : <Text type="secondary">Нет программ. Создайте первую!</Text>}
          </Card>

          <Card title="История тренировок" style={{ marginTop: 16 }}>
            {sessions.length ? sessions.map(s => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f0f0f0' }}>
                <span>{s.programName || 'Тренировка'} — {s.date}</span>
                {s.isCompleted ? <Tag icon={<CheckCircleOutlined />} color="success">Выполнено</Tag> : <Tag color="warning">В процессе</Tag>}
              </div>
            )) : <Text type="secondary">Нет тренировок</Text>}
          </Card>
        </Col>

        <Col xs={24} md={10}>
          <Card title="База упражнений">
            {muscleGroups.map(group => (
              <div key={group} style={{ marginBottom: 8 }}>
                <Text strong style={{ color: '#1890ff' }}>{group}</Text>
                {exercises.filter((e: any) => e.muscleGroup === group).map((e: any) => (
                  <div key={e.id} style={{ fontSize: 13, padding: '2px 0 2px 12px', color: '#555' }}>
                    • {e.name} <Tag style={{ fontSize: 11 }}>{e.difficulty}</Tag>
                  </div>
                ))}
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      <Modal title="Создать программу" open={createModal} onCancel={() => setCreateModal(false)} footer={null}>
        <Form form={form} onFinish={createProgram} layout="vertical">
          <Form.Item name="name" label="Название" rules={[{ required: true }]}>
            <Input placeholder="Например: Набор массы 3×5" />
          </Form.Item>
          <Form.Item name="goal" label="Цель">
            <Select options={[{ value: 'Набор массы', label: 'Набор массы' }, { value: 'Похудение', label: 'Похудение' }, { value: 'Поддержание формы', label: 'Поддержание формы' }]} />
          </Form.Item>
          <Form.Item name="daysPerWeek" label="Дней в неделю" initialValue={3}>
            <InputNumber min={1} max={7} style={{ width: '100%' }} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>Создать</Button>
        </Form>
      </Modal>
    </div>
  );
}
