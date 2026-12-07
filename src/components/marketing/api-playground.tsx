"use client";

import * as React from "react";
import Link from "next/link";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { apiFetch, errorMessage } from "@/lib/client/api";

interface SearchResponse {
  query: string;
  mode: string;
  candidates: number;
  authorized: number;
  vectorIndexUsed: boolean;
  results: { id: string; title: string; snippet: string; score: number; type: string }[];
}

export function ApiPlayground() {
  const [query, setQuery] = React.useState("my working preferences");
  const [mode, setMode] = React.useState("hybrid");
  const [result, setResult] = React.useState<SearchResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  const run = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const data = await apiFetch<SearchResponse>("/api/v1/search", {
        method: "POST",
        json: { query, mode, limit: 5 },
      });
      setResult(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <form onSubmit={run} className="rounded-lg border border-border bg-surface p-4">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">
          POST /api/v1/search
        </p>
        <div className="mt-4 space-y-3">
          <Field label="Query" htmlFor="playground-query" required>
            <Input
              id="playground-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              maxLength={500}
              required
            />
          </Field>
          <Field label="Mode" htmlFor="playground-mode">
            <select
              id="playground-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-bg px-3 text-[0.8125rem] text-primary outline-none focus:border-accent/60"
            >
              <option value="hybrid">hybrid</option>
              <option value="keyword">keyword</option>
              <option value="semantic">semantic</option>
            </select>
          </Field>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <Button type="submit" size="sm" loading={pending}>
            <Play className="size-3.5" /> Send request
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setResult(null);
              setError(null);
            }}
          >
            <RotateCcw className="size-3.5" /> Clear
          </Button>
        </div>
        <p className="mt-3 text-[0.6875rem] leading-relaxed text-tertiary">
          Runs against your signed-in session, so results are limited to records you can already read. Signed out?
          The request returns 401 and nothing else.
        </p>
      </form>

      <div className="min-h-[16rem] overflow-hidden rounded-lg border border-border bg-bg/60">
        <div className="flex items-center justify-between border-b border-border px-4 py-2">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Response</p>
          {result && (
            <span className="font-mono text-[0.5rem] text-accent">
              {result.results.length} results · {result.authorized}/{result.candidates} authorized
            </span>
          )}
        </div>
        <div className="max-h-[26rem] overflow-auto p-4">
          {pending && <p className="font-mono text-[0.6875rem] text-tertiary">…request in flight</p>}
          {error && (
            <div className="space-y-2">
              <pre className="whitespace-pre-wrap font-mono text-[0.6875rem] text-danger">{error}</pre>
              <Link href="/login?next=/developers/playground" className="text-[0.6875rem] text-accent hover:opacity-80">
                Sign in to run requests →
              </Link>
            </div>
          )}
          {!pending && !error && !result && (
            <p className="font-mono text-[0.6875rem] text-tertiary">Send a request to see the response envelope.</p>
          )}
          {result && (
            <div className="space-y-3">
              {result.results.length === 0 && (
                <p className="font-mono text-[0.6875rem] text-tertiary">
                  No matching records — create one in the workspace, then try again.
                </p>
              )}
              {result.results.map((hit) => (
                <div key={hit.id} className="rounded-md border border-border bg-surface/60 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[0.75rem] text-primary">{hit.title}</p>
                    <span className="font-mono text-[0.5rem] text-accent">{(hit.score * 100).toFixed(0)}%</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[0.6875rem] leading-relaxed text-secondary">{hit.snippet}</p>
                  <p className="mt-1 font-mono text-[0.5rem] uppercase tracking-wide text-tertiary">{hit.type}</p>
                </div>
              ))}
              <pre className="whitespace-pre-wrap rounded-md border border-border bg-surface/40 p-3 font-mono text-[0.5625rem] leading-relaxed text-tertiary">
{JSON.stringify({ query: result.query, mode: result.mode, candidates: result.candidates, authorized: result.authorized }, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
