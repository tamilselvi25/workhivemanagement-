import React, { useRef, useState } from 'react';
import { Bot, RotateCcw, Send, Sparkles, User as UserIcon } from 'lucide-react';
import { chatbotService } from '../../services';
import { Button, Card } from '../../components/ui';
import { extractApiError } from '../../utils/formatters';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  error?: boolean;
  retryQuery?: string;
}

const SUGGESTIONS = [
  'How do I apply for leave?',
  'Where can I view my tasks?',
  'How do I check my projects?',
  'How do I update my profile?',
  'Salary inquiry',
  'How to contact support?',
];

export function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hello! I am the WorkHive AI Assistant. Ask me about leaves, tasks, projects, profile updates, or support.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const sendQuery = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await chatbotService.ask(query);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: res.response,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: 'bot',
          text: extractApiError(err, 'Unable to reach WorkHive AI Assistant.'),
          error: true,
          retryQuery: query,
        },
      ]);
    } finally {
      setSending(false);
      window.setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121] flex items-center gap-2">
          <Bot className="h-6 w-6 text-[#FFA000]" />
          WorkHive AI Assistant
        </h1>
        <p className="text-sm text-[#757575]">
          Powered by your existing WorkHive RAG knowledge-base endpoint.
        </p>
      </div>

      <Card className="p-0 overflow-hidden flex flex-col h-[calc(100vh-14rem)] min-h-[440px]">
        <div className="border-b border-amber-100 bg-[#FFFDE7] px-4 py-3 flex items-center gap-2 overflow-x-auto">
          <Sparkles className="h-4 w-4 text-[#FFA000] shrink-0" />
          <div className="flex items-center gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => sendQuery(s)}
                disabled={sending}
                className="whitespace-nowrap rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-medium text-[#212121] hover:bg-[#FFF9C4] transition-colors cursor-pointer disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-neutral-50/40">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  m.sender === 'user'
                    ? 'bg-[#FFC107] text-[#212121]'
                    : 'bg-[#212121] text-[#FFC107]'
                }`}
              >
                {m.sender === 'user' ? (
                  <UserIcon className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-[#FFC107] text-[#212121] font-medium'
                    : m.error
                      ? 'bg-red-50 border border-red-200 text-red-800'
                      : 'bg-white border border-amber-100 text-[#212121] shadow-xs'
                }`}
              >
                <p className="whitespace-pre-line">{m.text}</p>
                {m.error && m.retryQuery && (
                  <button
                    type="button"
                    onClick={() => sendQuery(m.retryQuery!)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red-700 underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retry
                  </button>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#212121] text-[#FFC107]">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl border border-amber-100 bg-white px-4 py-3 text-sm text-[#757575]">
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-amber-100 bg-white p-3 sm:p-4 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask WorkHive AI about leaves, tasks, projects, or profile..."
            className="flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-[#212121] focus:border-[#FFA000] focus:bg-white focus:outline-none"
          />
          <Button type="submit" loading={sending} icon={<Send className="h-4 w-4" />}>
            Send
          </Button>
        </form>
      </Card>
    </div>
  );
}
