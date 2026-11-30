import React, { useState } from 'react';
import { Bot, Send, Sparkles, X, Loader2 } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { getAssistantResponse } from '@/services/aiService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils/helpers';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  disclaimer?: string;
  followUps?: string[];
}

export const SkillSetAssistant: React.FC = () => {
  const { state, aiAssistantOpen, setAiAssistantOpen } = useApp();
  const location = useLocation();
  const role = state.currentUser?.role ?? 'worker';

  const defaultPrompts =
    role === 'assessor'
      ? [
          'Guide me through 0–4 evaluation criteria',
          'When can I override an AI recommendation?',
          'Explain a qualification reference',
        ]
      : role === 'admin'
      ? [
          'Explain qualification pack structure',
          'How does AI confidence differ from certification?',
          'How is practical assessment scored?',
        ]
      : [
          'Help me describe my experience',
          'Explain a qualification reference',
          'Explain missing competencies',
        ];

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: `Hello${state.currentUser ? `, ${state.currentUser.fullName.split(' ')[0]}` : ''}! I am SkillSet AI Assistant. Ask me about RPL qualifications, experience descriptions, missing competencies, or the 0–4 assessment rubric.`,
      followUps: defaultPrompts,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!aiAssistantOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const reply = await getAssistantResponse({
        prompt: query,
        role,
        contextRoute: location.pathname,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: reply.answer,
          disclaimer: reply.disclaimer,
          followUps: reply.suggestedFollowUps,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-200 bg-[#142B4A] px-4 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D9488]">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold leading-tight">SkillSet AI Assistant</h3>
            <p className="text-[11px] text-slate-300">Contextual RPL Guidance (Prototype Simulation)</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAiAssistantOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          aria-label="Close AI Assistant"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-[11px] text-amber-900">
        Advisory helper only. AI guidance does not replace accredited assessor evaluation or official certification.
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 scrollbar-thin">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn('flex flex-col', msg.sender === 'user' ? 'items-end' : 'items-start')}
          >
            <div
              className={cn(
                'max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-line',
                msg.sender === 'user'
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-slate-200 bg-slate-50 text-[#1E293B]'
              )}
            >
              {msg.text}
              {msg.disclaimer && (
                <p className="mt-2 border-t border-slate-200 pt-1.5 text-[11px] text-slate-500">
                  {msg.disclaimer}
                </p>
              )}
            </div>
            {msg.followUps && msg.followUps.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {msg.followUps.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => handleSend(f)}
                    className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-medium text-[#2563EB] hover:bg-blue-100"
                  >
                    <Sparkles className="h-3 w-3" />
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#0D9488]" />
            <span>Generating contextual guidance...</span>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="border-t border-slate-200 bg-slate-50 p-3 flex items-center gap-2"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about skills, QP levels, or rubric..."
          className="bg-white"
        />
        <Button type="submit" size="icon" variant="secondary" disabled={loading || !input.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
};
