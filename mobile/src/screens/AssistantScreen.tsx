import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import Markdown from 'react-native-markdown-display';
import { apiClient } from '../api/client';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  loading?: boolean;
}

function parseSSE(raw: string): string {
  let fullText = '';
  for (const line of raw.split('\n')) {
    if (!line.startsWith('data:')) continue;
    try {
      const json = JSON.parse(line.slice(5).trim());
      if (json.text) fullText += json.text;
    } catch {}
  }
  if (!fullText) {
    try {
      const json = JSON.parse(raw);
      fullText = json.content || json.message || json.text || '';
    } catch {}
  }
  return fullText || 'Ответ получен, но не удалось его отобразить.';
}

async function fetchAIResponse(message: string): Promise<string> {
  const response = await apiClient.post('/ai/chat/message', { message }, {
    responseType: 'text',
    timeout: 30000,
  });
  return parseSSE(response.data as string);
}

export default function AssistantScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: 'Привет! Я ваш ИИ-ассистент по фитнесу и питанию. Спросите меня о диетах, тренировках или подборе упражнений! 💪',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);

  const copyMessage = async (id: string, text: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    const botId = (Date.now() + 1).toString();
    const botMsg: Message = { id: botId, role: 'assistant', content: '', loading: true };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
    setSending(true);

    try {
      const reply = await fetchAIResponse(text);
      setMessages((prev) =>
        prev.map((m) => (m.id === botId ? { ...m, content: reply, loading: false } : m))
      );
    } catch (e: any) {
      const errMsg = e?.message?.includes('Network')
        ? 'Не удалось подключиться к серверу. Проверьте что бэкенд запущен.'
        : 'Ошибка получения ответа от ИИ.';
      setMessages((prev) =>
        prev.map((m) => (m.id === botId ? { ...m, content: errMsg, loading: false } : m))
      );
    }
    setSending(false);
  };

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    const copied = copiedId === item.id;
    return (
      <TouchableOpacity
        activeOpacity={isUser || item.loading ? 1 : 0.7}
        onLongPress={!isUser && !item.loading ? () => copyMessage(item.id, item.content) : undefined}
        delayLongPress={400}
      >
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
          {item.loading ? (
            <ActivityIndicator size="small" color="#666" />
          ) : isUser ? (
            <Text selectable={true} style={[styles.bubbleText, styles.userText]}>
              {item.content}
            </Text>
          ) : (
            <Markdown style={markdownStyles}>{item.content}</Markdown>
          )}
          {copied && (
            <Text style={styles.copiedHint}>Скопировано</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <Text style={styles.title}>🤖 ИИ-ассистент</Text>
        <Text style={styles.subtitle}>Powered by YandexGPT</Text>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Спросите что-нибудь..."
          value={input}
          onChangeText={setInput}
          multiline={true}
          maxLength={500}
          placeholderTextColor="#999"
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || sending) && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!input.trim() || sending}
        >
          {sending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.sendBtnText}>↑</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const markdownStyles = {
  body: { color: '#333', fontSize: 14, lineHeight: 20 },
  strong: { fontWeight: '700' as const },
  bullet_list_icon: { color: '#333', marginRight: 4 },
  code_inline: { backgroundColor: '#f0f0f0', borderRadius: 3, paddingHorizontal: 4, fontFamily: 'monospace' as const, fontSize: 13 },
  fence: { backgroundColor: '#f0f0f0', borderRadius: 6, padding: 8, marginVertical: 4 },
  heading1: { fontSize: 17, fontWeight: '700' as const, marginVertical: 6 },
  heading2: { fontSize: 15, fontWeight: '700' as const, marginVertical: 4 },
  heading3: { fontSize: 14, fontWeight: '600' as const, marginVertical: 4 },
  paragraph: { marginVertical: 2 },
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: { backgroundColor: '#fa8c16', padding: 20, paddingTop: 50 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  list: { padding: 12 },
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    elevation: 1,
  },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#1890ff' },
  botBubble: { alignSelf: 'flex-start', backgroundColor: '#fff' },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  userText: { color: '#fff' },
  botText: { color: '#333' },
  inputRow: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    color: '#333',
  },
  sendBtn: {
    backgroundColor: '#1890ff',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: { backgroundColor: '#d9d9d9' },
  sendBtnText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  copiedHint: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
});
