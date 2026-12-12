import React, { useEffect, useRef, useState } from 'react';
import { buildMarketContextSummary } from '../data/marketData';
import type { ChatMessage, Exchange, SignalDirection } from '../types/market';

interface AiAssistantPageProps {
  exchange: Exchange;
  messages: ChatMessage[];
  onAppendMessage: (msg: ChatMessage) => void;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
}

const SUGGESTED_PROMPTS = [
  'Which stocks have bullish signals today?',
  'Analyze RELIANCE stock.',
  'What is the market sentiment?',
  'Identify stocks with strong momentum.',
  "Explain today's NIFTY movement.",
];

function nowISTLabel(): string {
  try {
    return (
      new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date()) + ' IST'
    );
  } catch {
    return 'Now';
  }
}

export function AiAssistantPage({
  exchange,
  messages,
  onAppendMessage,
  pendingPrompt,
  onConsumePendingPrompt,
}: AiAssistantPageProps) {
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowISTLabel(),
    };
    onAppendMessage(userMsg);
    setIsSending(true);

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        text: m.text || (m.brief ? `${m.brief.title}: ${m.brief.summary}` : ''),
      }));

      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          exchange,
          marketContext: buildMarketContextSummary(exchange),
          history: historyPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get AI response.');
      }

      const b = data.brief;
      const validBias: SignalDirection =
        b?.bias === 'Bearish' || b?.bias === 'Neutral' ? b.bias : 'Bullish';

      onAppendMessage({
        id: `ai-${Date.now()}`,
        role: 'assistant',
        timestamp: nowISTLabel(),
        brief: {
          title: String(b?.title || `${exchange} Market · Structured AI Brief`),
          bias: validBias,
          confidence: Math.min(95, Math.max(50, Math.round(Number(b?.confidence) || 76))),
          summary: String(b?.summary || ''),
          technicalDrivers: Array.isArray(b?.technicalDrivers)
            ? b.technicalDrivers.map(String)
            : [],
          riskFactors: Array.isArray(b?.riskFactors) ? b.riskFactors.map(String) : [],
        },
      });
    } catch (err) {
      onAppendMessage({
        id: `ai-err-${Date.now()}`,
        role: 'assistant',
        timestamp: nowISTLabel(),
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach TradePilot AI service. Please try again.',
      });
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && !isSending) {
      const toSend = pendingPrompt;
      onConsumePendingPrompt();
      void sendPrompt(toSend);
    }
  }, [pendingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    const text = input;
    setInput('');
    void sendPrompt(text);
  };

  const getBiasBadgeClass = (bias: SignalDirection) => {
    if (bias === 'Bullish') {
      return 'bg-light-gain-container dark:bg-dark-gain-container text-light-on-gain-container dark:text-dark-on-gain-container';
    }
    if (bias === 'Bearish') {
      return 'bg-light-loss-container dark:bg-dark-loss-container text-light-on-loss-container dark:text-dark-on-loss-container';
    }
    return 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
  };

  return (
    <main className="flex-1 p-gutter-md lg:p-page-margin max-w-5xl w-full mx-auto flex flex-col gap-gutter-md">
      {/* Suggested Prompts */}
      <section aria-label="Suggested prompts" className="flex flex-wrap gap-gutter-sm">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isSending}
            onClick={() => void sendPrompt(prompt)}
            className="px-gutter-md py-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-purple disabled:opacity-60 font-label text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </section>

      {/* Chat Thread Container */}
      <section className="flex-1 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-sm flex flex-col justify-between min-h-[520px]">
        <div className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto max-h-[65vh]">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-xl bg-light-primary text-light-on-primary rounded-md px-gutter-md py-gutter-sm">
                    <p className="font-body text-body-md">{msg.text}</p>
                  </div>
                </div>
              );
            }

            if (msg.error) {
              return (
                <div key={msg.id} className="flex items-start gap-gutter-sm">
                  <span className="w-8 h-8 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      error
                    </span>
                  </span>
                  <div className="flex-1 bg-light-error-container/60 dark:bg-dark-error-container/40 border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
                    <p className="font-body text-body-md text-light-on-error-container dark:text-dark-on-error-container">
                      {msg.error}
                    </p>
                  </div>
                </div>
              );
            }

            const brief = msg.brief;
            if (!brief) return null;

            return (
              <div key={msg.id} className="flex items-start gap-gutter-sm">
                <span className="w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    smart_toy
                  </span>
                </span>
                <div className="flex-1 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {brief.title}
                    </h2>
                    <span
                      className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full whitespace-nowrap tabular-nums ${getBiasBadgeClass(
                        brief.bias
                      )}`}
                    >
                      {brief.bias} · {brief.confidence}% Conf.
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface max-w-prose">
                    {brief.summary}
                  </p>
                  {(brief.technicalDrivers.length > 0 || brief.riskFactors.length > 0) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                      <div className="p-gutter-sm rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Technical Drivers
                        </span>
                        <ul className="mt-1 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface flex flex-col gap-1">
                          {brief.technicalDrivers.map((d, i) => (
                            <li key={i}>• {d}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-gutter-sm rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                        <span className="font-label text-label-sm text-light-loss dark:text-dark-loss">
                          Risk Factors
                        </span>
                        <ul className="mt-1 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface flex flex-col gap-1">
                          {brief.riskFactors.map((r, i) => (
                            <li key={i}>• {r}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-start gap-gutter-sm">
              <span className="w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-md animate-spin" aria-hidden="true">
                  progress_activity
                </span>
              </span>
              <div className="flex-1 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-2">
                <div className="h-4 w-48 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high animate-pulse" />
                <div className="h-3 w-full rounded bg-light-surface-container-high dark:bg-dark-surface-container-high animate-pulse" />
                <div className="h-3 w-3/4 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high animate-pulse" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Prompt Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isSending}
            placeholder="Ask TradePilot AI about any NSE/BSE stock, NIFTY trend, or sector..."
            className="flex-1 px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline text-body-md font-body focus:bg-light-surface dark:focus:bg-dark-surface focus:border-brand-purple focus:outline-none focus:ring-1 focus:ring-brand-purple"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-brand-purple disabled:opacity-60 transition-colors duration-state-change shadow-sm whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              send
            </span>
            <span className="font-label text-label-lg">Ask AI</span>
          </button>
        </form>
      </section>
    </main>
  );
}
