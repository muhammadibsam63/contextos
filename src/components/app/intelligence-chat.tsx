"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowUp, Brain, ExternalLink, RotateCcw, Sparkles, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { ApiError, apiFetch } from "@/lib/client/api";

interface Citation {
  contextId: string;
  title: string;
  snippet: string;
}

interface Retrieved {
  id: string;
  title: string;
  score: number;
  signals: { keyword: number; semantic: number; graph: number };
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  provider?: { name: string; model: string; local: boolean };
  retrieved?: Retrieved[];
  latencyMs?: number;
}

/** Renders bold, bullets and [n] citations from a plain answer string. */
function AnswerBody({ text }: { text: string }) {
  const inline = (line: string, key: string) =>
    line.split(/(\*\*[^*]+\*\*|\[\d+\])/g).map((part, i) => {
      if (!part) return null;
      if (/^\*\*.+\*\*$/.test(part)) {
        return (
          <strong key={`${key}-${i}`} className="font-semibold text-primary">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (/^\[\d+\]$/.test(part)) {
        return (
          <span key={`${key}-${i}`} className="mx-0.5 font-mono text-[0.6875rem] text-accent">
            {part}
          </span>
        );
      }
      return <React.Fragment key={`${key}-${i}`}>{part}</React.Fragment>;
    });

  return (
    <div className="space-y-2 text-[0.8125rem] leading-relaxed text-secondary">
      {text.split("\n").map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        if (/^[-•]\s+/.test(trimmed)) {
          return (
            <div key={index} className="flex gap-2 pl-0.5">
              <span aria-hidden className="mt-[0.45rem] size-1 shrink-0 rounded-full bg-accent/70" />
              <span className="min-w-0 flex-1">{inline(trimmed.replace(/^[-•]\s+/, ""), `b${index}`)}</span>
            </div>
          );
        }
        return <p key={index}>{inline(trimmed, `p${index}`)}</p>;
      })}
    </div>
  );
}

/** Prefer the field-level message the API returns over the generic envelope. */
function describeError(err: unknown): string {
  if (err instanceof ApiError) {
    const fields = (err.details as { fields?: { path: string; message: string }[] } | undefined)?.fields;
    const first = fields?.[0];
    if (first?.message) return first.message;
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}

const SUGGESTIONS = [
  "What have I decided about the migration?",
  "Summarise the most recent project context.",
  "Which records reference rollback procedures?",
];

export function IntelligenceChat({
  provider,
  usage,
}: {
  provider: { name: string; label: string; model: string; local: boolean; configured: boolean; keyMissing: boolean };
  usage: { used: number; limit: number; calls: number };
}) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [conversationId, setConversationId] = React.useState<string | undefined>();
  const [failedQuestion, setFailedQuestion] = React.useState<string | null>(null);
  const [quota, setQuota] = React.useState(usage);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  const ask = async (question: string, options: { retry?: boolean } = {}) => {
    const trimmed = question.trim();
    if (!trimmed || pending) return;
    setError(null);
    setFailedQuestion(null);
    setPending(true);
    const userMessage: Message = { id: `u-${Date.now()}`, role: "user", content: trimmed };
    if (!options.retry) setMessages((prev) => [...prev, userMessage]);
    setInput("");

    try {
      const data = await apiFetch<{
        answer: string;
        citations: Citation[];
        retrieved: Retrieved[];
        provider: { name: string; model: string; local: boolean };
        tokens: { prompt: number; completion: number };
        latencyMs: number;
        conversationId: string;
      }>("/api/v1/query", {
        method: "POST",
        json: { question: trimmed, conversationId, limit: 5 },
      });
      setConversationId(data.conversationId);
      setQuota((q) => ({
        ...q,
        used: q.used + data.tokens.prompt + data.tokens.completion,
        calls: q.calls + 1,
      }));
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.answer,
          citations: data.citations,
          provider: data.provider,
          retrieved: data.retrieved,
          latencyMs: data.latencyMs,
        },
      ]);
    } catch (err) {
      setError(describeError(err));
      setFailedQuestion(trimmed);
    } finally {
      setPending(false);
    }
  };

  const percent = quota.limit > 0 ? Math.min(100, Math.round((quota.used / quota.limit) * 100)) : 0;

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_290px]">
      <div className="flex min-h-[560px] flex-col overflow-hidden rounded-lg border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <div className="flex shrink-0 items-center gap-2">
            <Brain className="size-3.5 text-accent" />
            <p className="whitespace-nowrap text-[0.75rem] font-medium text-primary">Grounded assistant</p>
          </div>
          <Badge tone={provider.local ? "warning" : "accent"} mono>
            {provider.local ? (
              <>
                Basic mode<span className="hidden sm:inline"> · answers from your records</span>
              </>
            ) : (
              `${provider.label} · ${provider.model}`
            )}
          </Badge>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="py-6">
              <div className="mx-auto max-w-md text-center">
                <div className="mx-auto grid size-10 place-items-center rounded-lg border border-border bg-surface-elevated">
                  <Sparkles className="size-4 text-accent" />
                </div>
                <p className="mt-3 text-[0.9375rem] text-primary">Ask about your context</p>
                <p className="mt-1.5 text-[0.75rem] leading-relaxed text-secondary">
                  Answers are generated only from records you can read, and each one lists the records it used. Missing
                  information produces an explicit “not found” rather than an invented answer.
                </p>
                <div className="mt-4 flex flex-col gap-1.5">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => ask(s)}
                      className="rounded-md border border-border bg-bg/40 px-3 py-2 text-left text-[0.75rem] text-secondary transition-colors hover:border-accent/30 hover:text-primary"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className={message.role === "user" ? "flex justify-end" : ""}>
              {message.role === "user" ? (
                <p className="max-w-[85%] rounded-lg rounded-br-sm border border-border bg-surface-elevated px-3 py-2 text-[0.8125rem] leading-relaxed text-primary">
                  {message.content}
                </p>
              ) : (
                <div className="max-w-[92%]">
                  <div className="rounded-lg rounded-bl-sm border border-border bg-bg/50 px-3 py-2.5">
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-accent">
                        {message.provider?.local ? "Basic mode" : message.provider?.name}
                      </span>
                      {message.latencyMs != null && (
                        <span className="font-mono text-[0.5rem] text-tertiary">{message.latencyMs}ms</span>
                      )}
                    </div>
                    <AnswerBody text={message.content} />
                  </div>

                  {message.citations && message.citations.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      <p className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                        Sources · {message.citations.length}
                      </p>
                      {message.citations.map((c, i) => (
                        <Link
                          key={c.contextId}
                          href={`/app/contexts/${c.contextId}`}
                          className="flex items-start gap-2 rounded border border-border bg-surface px-2.5 py-2 transition-colors hover:border-accent/30"
                        >
                          <span className="font-mono text-[0.625rem] text-accent">[{i + 1}]</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[0.75rem] text-primary">{c.title}</span>
                            <span className="mt-0.5 block line-clamp-2 text-[0.6875rem] leading-relaxed text-tertiary">
                              {c.snippet}
                            </span>
                          </span>
                          <ExternalLink className="mt-0.5 size-3 shrink-0 text-tertiary" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {message.retrieved && message.retrieved.length > 0 && (
                    <details className="mt-2 rounded border border-border bg-surface px-2.5 py-2">
                      <summary className="cursor-pointer font-mono text-[0.5rem] uppercase tracking-[0.14em] text-tertiary">
                        Retrieval signals
                      </summary>
                      <ul className="mt-1.5 space-y-1">
                        {message.retrieved.map((r) => (
                          <li key={r.id} className="flex items-center justify-between gap-2 font-mono text-[0.5625rem] text-tertiary">
                            <span className="truncate">{r.title}</span>
                            <span className="shrink-0 text-secondary">kw {r.signals.keyword.toFixed(2)} · vec {r.signals.semantic.toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
              )}
            </div>
          ))}

          {pending && (
            <div className="flex items-center gap-2 rounded-lg border border-border bg-bg/40 px-3 py-2.5">
              <span className="size-3 animate-spin rounded-full border border-accent border-t-transparent" />
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-tertiary">
                Authorizing · retrieving · composing
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-2 rounded-md border border-danger/25 bg-danger/[0.06] px-3 py-2.5 text-[0.8125rem] text-danger"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <span className="min-w-0 flex-1">{error}</span>
              {failedQuestion && (
                <button
                  type="button"
                  onClick={() => void ask(failedQuestion, { retry: true })}
                  disabled={pending}
                  className="inline-flex items-center gap-1.5 rounded border border-danger/30 px-2 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
                >
                  <RotateCcw className="size-3" />
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
          className="border-t border-border p-3"
        >
          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void ask(input);
                }
              }}
              rows={2}
              placeholder="Ask a question about your context…"
              aria-label="Question"
              className="min-h-[46px] resize-none text-[0.8125rem]"
              maxLength={2000}
            />
            <Button type="submit" size="md" loading={pending} disabled={!input.trim() || pending} className="h-[46px]">
              {pending ? <Square className="size-3" /> : <ArrowUp className="size-4" />}
            </Button>
          </div>
          <p className="mt-1.5 font-mono text-[0.5rem] text-tertiary">
            ENTER TO SEND · SHIFT+ENTER FOR NEWLINE · ANSWERS CITE RECORDS
          </p>
        </form>
      </div>

      <aside className="space-y-3">
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-[0.8125rem] font-medium text-primary">Provider</p>
          <dl className="mt-2 space-y-1.5 font-mono text-[0.5625rem]">
            <div className="flex justify-between gap-2">
              <dt className="text-tertiary">mode</dt>
              <dd className={provider.local ? "text-warning" : "text-accent"}>{provider.label}</dd>
            </div>
            {!provider.local && (
              <div className="flex justify-between gap-2">
                <dt className="text-tertiary">model</dt>
                <dd className="max-w-[160px] truncate text-secondary">{provider.model}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-tertiary">status</dt>
              <dd className={provider.keyMissing ? "text-warning" : "text-secondary"}>
                {provider.keyMissing ? "AI key missing" : "Ready"}
              </dd>
            </div>
          </dl>
          {provider.local && (
            <p className="mt-2 border-t border-border pt-2 text-[0.6875rem] leading-relaxed text-tertiary">
              Basic mode answers directly from your records and cites every source. Nothing is sent to an outside AI
              service. {provider.keyMissing
                ? "An AI provider was selected but its key is missing, so Basic mode is answering instead of failing."
                : "Add an OpenAI or OpenRouter key in the deployment settings for full AI answers."}
            </p>
          )}
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="flex items-baseline justify-between">
            <p className="text-[0.8125rem] font-medium text-primary">Quota</p>
            <span className="font-mono text-[0.5625rem] text-tertiary">{percent}%</span>
          </div>
          <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 font-mono text-[0.5625rem] text-tertiary">
            {quota.used.toLocaleString()} / {quota.limit.toLocaleString()} TOKENS
          </p>
          <p className="mt-1 font-mono text-[0.5625rem] text-tertiary">{quota.calls} questions this period</p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-[0.8125rem] font-medium text-primary">Grounding rules</p>
          <ul className="mt-2 space-y-1.5 text-[0.6875rem] leading-relaxed text-tertiary">
            <li>· Only records inside your visibility filter reach the model.</li>
            <li>· Every answer is stored with its citations for later review.</li>
            <li>· Empty retrieval produces an explicit non-answer.</li>
            <li>· Token usage is metered against the plan quota.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
