import React, { useState, useRef, useEffect } from 'react';
import { Input, Button, Card, Typography, Spin, message } from 'antd';
import { SendOutlined, RobotOutlined, ClearOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import { api } from '../../api';

const { Title, Text } = Typography;

interface Msg { role: 'user' | 'assistant'; text: string; }

export default function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get('/ai/chat/history').then(r => {
      if (r.data?.length) setMessages(r.data.map((m: any) => ({ role: m.role, text: m.text })));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || streaming) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setStreaming(true);
    setMessages(prev => [...prev, { role: 'assistant', text: '' }]);

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('/api/ai/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: userMsg }),
      });

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.text) {
                setMessages(prev => {
                  const copy = [...prev];
                  copy[copy.length - 1] = { role: 'assistant', text: copy[copy.length - 1].text + data.text };
                  return copy;
                });
              }
            } catch {}
          }
        }
      }
    } catch {
      message.error('Ошибка соединения');
    } finally {
      setStreaming(false);
    }
  };

  const clearHistory = async () => {
    await api.delete('/ai/chat/history');
    setMessages([]);
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}><RobotOutlined /> ИИ-ассистент</Title>
        <Button icon={<ClearOutlined />} onClick={clearHistory} size="small">Очистить историю</Button>
      </div>

      <Card style={{ height: '60vh', overflowY: 'auto', background: '#fafafa' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', marginTop: 40, color: '#888' }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>🤖</div>
            <Text>Привет! Я ИИ-ассистент FitApp. Задайте мне вопрос о тренировках или питании.</Text>
            <div style={{ marginTop: 16 }}>
              {['Как рассчитать норму калорий?', 'Что лучше для похудения?', 'Составь план тренировок на неделю'].map(q => (
                <Button key={q} style={{ margin: 4 }} onClick={() => setInput(q)}>{q}</Button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
            <div style={{
              maxWidth: '75%', padding: '10px 14px', borderRadius: 12,
              background: m.role === 'user' ? '#4CAF50' : '#fff',
              color: m.role === 'user' ? '#fff' : '#333',
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            }}>
              {m.text
                ? m.role === 'user'
                  ? <span style={{ whiteSpace: 'pre-wrap' }}>{m.text}</span>
                  : <div style={{ fontSize: 14, lineHeight: 1.6 }}><ReactMarkdown>{m.text}</ReactMarkdown></div>
                : (m.role === 'assistant' && streaming ? <Spin size="small" /> : '')}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </Card>

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          onPressEnter={send}
          placeholder="Задайте вопрос о тренировках или питании..."
          size="large"
          disabled={streaming}
        />
        <Button type="primary" icon={<SendOutlined />} size="large" onClick={send} loading={streaming} style={{ backgroundColor: '#4CAF50', borderColor: '#4CAF50' }}>
          Отправить
        </Button>
      </div>
    </div>
  );
}
