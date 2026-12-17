
'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Bot, Droplets, Loader2, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { chatbotService } from '@/services';
import { getErrorMessage } from '@/lib/utils';
import type { ChatMessage } from '@/types';

interface UiMessage extends ChatMessage {
  error?: boolean;
}

const SUGGESTIONS = [
  'Who can donate blood?',
  'How should I prepare?',
  'How often can I donate?',
];

export function ChatbotWidget() {
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages, sending, open]);

  async function send(text: string) {
    const content = text.trim();

    if (!content || sending) return;

    const next: UiMessage[] = [
      ...messages,
      { role: 'user', content },
    ];

    setMessages(next);
    setInput('');
    setSending(true);

    try {
      // Only successful turns are sent as context.
      const history = next
        .filter((m) => !m.error)
        .slice(-20)
        .map(({ role, content: c }) => ({
          role,
          content: c,
        }));

      const reply = await chatbotService.send(history);

      setMessages((m) => [
        ...m,
        { role: 'assistant', content: reply },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content: getErrorMessage(
            e,
            'The assistant could not answer right now.'
          ),
          error: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="Blood donation assistant"
          className="fixed bottom-24 right-4 z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl sm:right-6"
        >
          <header className="flex items-center gap-3 bg-brand-800 px-4 py-3 text-white">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
              <Droplets className="h-5 w-5" />
            </span>

            <div className="flex-1">
              <p className="text-sm font-semibold leading-tight">
                LifeFlow Assistant
              </p>
              <p className="text-xs text-brand-200">
                Blood donation questions, answered
              </p>
            </div>

            <button
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              className="rounded p-1 hover:bg-white/15"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <Bot className="h-10 w-10 text-brand-700" />

              <p className="text-sm text-muted-foreground">
                Log in to chat with the LifeFlow assistant about
                eligibility, preparation and aftercare.
              </p>

              <Button asChild>
                <Link href="/login">Log in</Link>
              </Button>
            </div>
          ) : (
            <>
              <div
                className="flex-1 space-y-3 overflow-y-auto bg-brand-50/40 p-4"
                aria-live="polite"
              >
                {messages.length === 0 && (
                  <div className="space-y-3">
                    <p className="rounded-xl rounded-tl-sm bg-white p-3 text-sm shadow-sm">
                      Hi {user.name.split(' ')[0]}! Ask me anything
                      about donating blood. I share general information
                      only, not medical advice.
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          onClick={() => void send(s)}
                          className="rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-medium text-brand-800 hover:bg-brand-50"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={
                      m.role === 'user'
                        ? 'flex justify-end'
                        : 'flex justify-start'
                    }
                  >
                    <p
                      className={
                        m.role === 'user'
                          ? 'max-w-[85%] whitespace-pre-wrap rounded-xl rounded-tr-sm bg-brand-700 px-3 py-2 text-sm text-white'
                          : m.error
                            ? 'max-w-[85%] rounded-xl rounded-tl-sm border border-destructive/30 bg-red-50 px-3 py-2 text-sm text-red-900'
                            : 'max-w-[85%] whitespace-pre-wrap rounded-xl rounded-tl-sm bg-white px-3 py-2 text-sm shadow-sm'
                      }
                    >
                      {m.content}
                    </p>
                  </div>
                ))}

                {sending && (
                  <div
                    className="flex justify-start"
                    aria-label="Assistant is typing"
                  >
                    <span className="flex gap-1 rounded-xl rounded-tl-sm bg-white px-3 py-3 shadow-sm">
                      {[0, 1, 2].map((d) => (
                        <span
                          key={d}
                          className="h-2 w-2 animate-pulse rounded-full bg-brand-400"
                        />
                      ))}
                    </span>
                  </div>
                )}

                <div ref={endRef} />
              </div>

              <form
                className="flex items-center gap-2 border-t bg-white p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void send(input);
                }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={2000}
                  placeholder="Type your question..."
                  aria-label="Your message"
                  className="h-10 flex-1 rounded-lg border border-input px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />

                <Button
                  type="submit"
                  size="icon"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </>
          )}
        </section>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={
          open ? 'Close assistant' : 'Open blood donation assistant'
        }
        className="fixed bottom-5 right-4 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-white shadow-lg transition-transform hover:scale-105 hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:right-6"
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <Bot className="h-6 w-6" />
        )}
      </button>
    </>
  );
}
