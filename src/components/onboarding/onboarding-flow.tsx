"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Layers, KeyRound, Share2, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { cn } from "@/lib/utils";

const USE_CASES = ["Engineering", "Research", "Product", "Consulting", "Personal knowledge", "Other"];

const STEPS = [
  "Welcome",
  "Profile",
  "Workspace",
  "Use case",
  "First context",
  "Graph",
  "Applications",
  "Permissions",
] as const;

const RELATIONSHIPS = [
  { value: "RELATED_TO", label: "Related to" },
  { value: "REFERENCES", label: "References" },
  { value: "DEPENDS_ON", label: "Depends on" },
  { value: "BELONGS_TO", label: "Belongs to" },
] as const;

interface FinishResult {
  workspace: { id: string; name: string } | null;
  apiKey: { secret: string; prefix: string } | null;
  createdContextId: string | null;
  relationshipId: string | null;
}

export function OnboardingFlow({ name, initialStep = 0 }: { name: string; initialStep?: number }) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = React.useState(() => Math.min(Math.max(initialStep, 0), STEPS.length - 1));
  const [displayName, setDisplayName] = React.useState(name);
  const [workspaceName, setWorkspaceName] = React.useState("");
  const [useCase, setUseCase] = React.useState<string>(USE_CASES[0] ?? "Other");
  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [secondTitle, setSecondTitle] = React.useState("");
  const [secondContent, setSecondContent] = React.useState("");
  const [relationshipType, setRelationshipType] = React.useState<string>("RELATED_TO");
  const [wantApiKey, setWantApiKey] = React.useState(false);
  const [visibility, setVisibility] = React.useState<"private" | "organization">("private");
  const [pending, setPending] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [result, setResult] = React.useState<FinishResult | null>(null);

  const savedStep = React.useRef(step);

  /** Best-effort progress persistence: the user is never blocked by it. */
  const persist = React.useCallback(
    async (nextStep: number, patch: Record<string, unknown> = {}) => {
      setSaving(true);
      try {
        await apiFetch("/api/v1/onboarding", { method: "PATCH", json: { step: nextStep, ...patch } });
        savedStep.current = nextStep;
      } catch (err) {
        toast({
          title: "Progress not saved",
          description: `${errorMessage(err)} You can keep going; setup will finish when you create your workspace.`,
          tone: "error",
        });
      } finally {
        setSaving(false);
      }
    },
    [toast],
  );

  const goTo = (next: number, patch: Record<string, unknown> = {}) => {
    setStep(next);
    void persist(next, patch);
  };

  const finish = async () => {
    setPending(true);
    try {
      const data = await apiFetch<FinishResult>("/api/v1/onboarding", {
        method: "POST",
        json: {
          name: displayName.trim(),
          ...(workspaceName.trim().length >= 2 ? { workspaceName: workspaceName.trim() } : {}),
          useCase,
          defaultVisibility: visibility,
          ...(title.trim()
            ? {
                firstContext: { title: title.trim(), content },
                ...(secondTitle.trim()
                  ? { secondContext: { title: secondTitle.trim(), content: secondContent }, relationshipType }
                  : {}),
              }
            : {}),
          createApiKey: wantApiKey,
        },
      });
      if (data.apiKey) {
        setResult(data);
        setPending(false);
        return;
      }
      toast({ title: "Workspace ready", tone: "success" });
      router.push("/app");
      router.refresh();
    } catch (err) {
      toast({ title: "Could not finish setup", description: errorMessage(err), tone: "error" });
      setPending(false);
    }
  };

  if (result) {
    return (
      <div className="w-full max-w-xl">
        <div className="panel p-6">
          <p className="eyebrow">Setup complete</p>
          <h1 className="mt-2 text-2xl tracking-[-0.02em] text-primary">Everything is in place.</h1>
          <p className="mt-2 text-[0.8125rem] leading-relaxed text-secondary">
            {result.workspace
              ? `Workspace “${result.workspace.name}” is ready.`
              : "Your account is ready."}{" "}
            {result.createdContextId ? "Your first context record was created." : "You can add context any time."}
            {result.relationshipId ? " The two records are linked in your graph." : ""}
          </p>

          {result.apiKey && (
            <div className="mt-5 rounded-md border border-accent/30 bg-accent/5 p-4">
              <p className="flex items-center gap-2 text-[0.75rem] font-medium text-primary">
                <KeyRound className="size-3.5 text-accent" /> Your API key — shown once
              </p>
              <code className="mt-2 block break-all rounded bg-bg/70 px-2.5 py-2 font-mono text-[0.6875rem] text-accent">
                {result.apiKey.secret}
              </code>
              <p className="mt-2 text-[0.6875rem] leading-relaxed text-tertiary">
                Copy it now. Only its hash is stored — it cannot be displayed again. Revoke it any time in
                Developers → Keys.
              </p>
            </div>
          )}

          <Button
            className="mt-6"
            onClick={() => {
              router.push("/app");
              router.refresh();
            }}
          >
            Enter workspace <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl">
      <div className="flex items-center gap-1.5">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-1.5">
            <span
              title={label}
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full border font-mono text-[0.5rem] transition-colors",
                i < step
                  ? "border-accent bg-accent text-bg"
                  : i === step
                    ? "border-accent text-accent"
                    : "border-border text-tertiary",
              )}
            >
              {i < step ? <Check className="size-2.5" /> : String(i + 1)}
            </span>
            {i < STEPS.length - 1 && (
              <span className={cn("h-px flex-1", i < step ? "bg-accent/50" : "bg-border")} />
            )}
          </div>
        ))}
      </div>
      <p className="mt-2 font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-tertiary">
        Step {String(step + 1).padStart(2, "0")} / {STEPS.length} · {STEPS[step]}
      </p>

      <div className="panel mt-4 p-6">
        {step === 0 && (
          <div>
            <p className="eyebrow">Welcome</p>
            <h1 className="mt-2 text-2xl tracking-[-0.02em] text-primary">Let’s set up your context layer.</h1>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-secondary">
              Eight short steps. Everything can be changed later in settings — nothing here is permanent.
            </p>
            <ul className="mt-4 space-y-2 text-[0.75rem] text-secondary">
              {[
                { icon: Sparkles, text: "Your profile and workspace name" },
                { icon: Layers, text: "Your first context records" },
                { icon: Share2, text: "A real link between them in your graph" },
                { icon: KeyRound, text: "Optional developer access" },
                { icon: ShieldCheck, text: "Who can see what by default" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon className="size-3 text-accent" /> {text}
                </li>
              ))}
            </ul>
            <Button className="mt-6" onClick={() => goTo(1)}>
              Start <ArrowRight className="size-3.5" />
            </Button>
          </div>
        )}

        {step === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              goTo(2, { name: displayName.trim() });
            }}
          >
            <p className="eyebrow">Profile</p>
            <h2 className="mt-2 text-xl tracking-[-0.02em] text-primary">How should we address you?</h2>
            <div className="mt-4">
              <Field label="Display name" htmlFor="onboarding-name" required>
                <Input
                  id="onboarding-name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  minLength={2}
                  maxLength={120}
                  required
                  autoFocus
                />
              </Field>
            </div>
            <div className="mt-6 flex gap-2">
              <Button type="button" variant="ghost" onClick={() => goTo(0)}>
                Back
              </Button>
              <Button type="submit" disabled={displayName.trim().length < 2 || saving}>
                Continue <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              goTo(3, { workspaceName: workspaceName.trim() });
            }}
          >
            <p className="eyebrow">Workspace</p>
            <h2 className="mt-2 text-xl tracking-[-0.02em] text-primary">Name your workspace.</h2>
            <p className="mt-2 text-[0.75rem] leading-relaxed text-secondary">
              A workspace is where shared context lives. You become its owner and can invite teammates later.
            </p>
            <div className="mt-4">
              <Field label="Workspace name" htmlFor="onboarding-workspace" hint="Optional" required={false}>
                <Input
                  id="onboarding-workspace"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Acme Research"
                  maxLength={80}
                  autoFocus
                />
              </Field>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button type="button" variant="ghost" onClick={() => goTo(1)}>
                Back
              </Button>
              <Button type="submit" disabled={saving}>
                Continue <ArrowRight className="size-3.5" />
              </Button>
              <Button type="button" variant="ghost" onClick={() => goTo(3, { workspaceName: undefined })}>
                Skip
              </Button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div>
            <p className="eyebrow">Use case</p>
            <h2 className="mt-2 text-xl tracking-[-0.02em] text-primary">What will you organize first?</h2>
            <p className="mt-1 text-[0.75rem] text-secondary">This only tunes the starting suggestions.</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {USE_CASES.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setUseCase(option)}
                  className={cn(
                    "rounded-md border px-3 py-2.5 text-left text-[0.75rem] transition-colors",
                    useCase === option
                      ? "border-accent/50 bg-accent/10 text-primary"
                      : "border-border text-secondary hover:border-border-strong",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
            <div className="mt-6 flex gap-2">
              <Button variant="ghost" onClick={() => goTo(2)}>
                Back
              </Button>
              <Button onClick={() => goTo(4, { useCase })} disabled={saving}>
                Continue <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <p className="eyebrow">First context</p>
            <h2 className="mt-2 text-xl tracking-[-0.02em] text-primary">Add something to remember.</h2>
            <p className="mt-1 text-[0.75rem] text-secondary">
              Optional — you can skip and create it later. This becomes a node in your graph.
            </p>
            <div className="mt-4 space-y-3">
              <Field label="Title" htmlFor="onboarding-title">
                <Input
                  id="onboarding-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="My working preferences"
                  maxLength={200}
                  autoFocus
                />
              </Field>
              <Field label="Content" htmlFor="onboarding-content" hint="Markdown or plain text">
                <Textarea
                  id="onboarding-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  maxLength={20_000}
                />
              </Field>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="ghost" onClick={() => goTo(3)}>
                Back
              </Button>
              <Button onClick={() => goTo(5)} disabled={saving}>
                Continue <ArrowRight className="size-3.5" />
              </Button>
              {title.trim() && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setTitle("");
                    setContent("");
                    goTo(5);
                  }}
                >
                  Skip
                </Button>
              )}
            </div>
          </div>
        )}

        {step === 5 && (
          <div>
            <p className="eyebrow">Graph</p>
            <h2 className="mt-2 text-xl tracking-[-0.02em] text-primary">Connect a second record.</h2>
            {title.trim() ? (
              <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">
                Add one more record and we will create a real relationship from “{title.trim()}” to it, so your
                graph starts connected. Optional.
              </p>
            ) : (
              <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">
                A relationship needs two records. You skipped the first one, so add it later from Contexts — your
                graph will still work. Skip this step to continue.
              </p>
            )}
            {title.trim() && (
              <div className="mt-4 space-y-3">
                <Field label="Second record title" htmlFor="onboarding-second-title">
                  <Input
                    id="onboarding-second-title"
                    value={secondTitle}
                    onChange={(e) => setSecondTitle(e.target.value)}
                    placeholder="Team onboarding notes"
                    maxLength={200}
                    autoFocus
                  />
                </Field>
                <Field label="Content" htmlFor="onboarding-second-content" hint="Optional">
                  <Textarea
                    id="onboarding-second-content"
                    value={secondContent}
                    onChange={(e) => setSecondContent(e.target.value)}
                    rows={3}
                    maxLength={20_000}
                  />
                </Field>
                <Field label="Relationship" htmlFor="onboarding-relationship">
                  <Select
                    id="onboarding-relationship"
                    value={relationshipType}
                    onChange={(e) => setRelationshipType(e.target.value)}
                  >
                    {RELATIONSHIPS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="ghost" onClick={() => goTo(4)}>
                Back
              </Button>
              <Button onClick={() => goTo(6)} disabled={saving}>
                Continue <ArrowRight className="size-3.5" />
              </Button>
              {secondTitle.trim() && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSecondTitle("");
                    setSecondContent("");
                    goTo(6);
                  }}
                >
                  Skip link
                </Button>
              )}
            </div>
          </div>
        )}

        {step === 6 && (
          <div>
            <p className="eyebrow">Applications</p>
            <h2 className="mt-2 text-xl tracking-[-0.02em] text-primary">Connect your own tools.</h2>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">
              CONTEXTOS exposes the same context over a REST API. You can create a scoped key now and it will be
              shown once on the next screen — or create one later in Developers → Keys.
            </p>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-md border border-border p-3.5 transition-colors hover:border-border-strong">
              <input
                type="checkbox"
                checked={wantApiKey}
                onChange={(e) => setWantApiKey(e.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-[#FF5722]"
              />
              <span>
                <span className="block text-[0.8125rem] text-primary">Create a starter API key</span>
                <span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-tertiary">
                  Read-only scopes: context, search and graph. Revocable at any time.
                </span>
              </span>
            </label>
            <div className="mt-6 flex gap-2">
              <Button variant="ghost" onClick={() => goTo(5)}>
                Back
              </Button>
              <Button onClick={() => goTo(7)} disabled={saving}>
                Continue <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
        )}

        {step === 7 && (
          <div>
            <p className="eyebrow">Permissions</p>
            <h2 className="mt-2 text-xl tracking-[-0.02em] text-primary">Who sees new context by default?</h2>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-secondary">
              You can override this per record. Nothing is ever shared without a deliberate action.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                {
                  value: "private" as const,
                  label: "Private",
                  description: "Only you can read new records.",
                },
                {
                  value: "organization" as const,
                  label: "Workspace",
                  description: workspaceName.trim()
                    ? "Members of your workspace can read them."
                    : "Needs a workspace name — pick one on step 3.",
                },
              ].map((option) => {
                const disabled = option.value === "organization" && workspaceName.trim().length < 2;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={disabled}
                    onClick={() => setVisibility(option.value)}
                    className={cn(
                      "rounded-md border px-3 py-3 text-left transition-colors",
                      visibility === option.value
                        ? "border-accent/50 bg-accent/10"
                        : "border-border hover:border-border-strong",
                      disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <span className="block text-[0.8125rem] text-primary">{option.label}</span>
                    <span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-tertiary">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <dl className="mt-5 space-y-1.5 border-t border-border pt-4 text-[0.6875rem]">
              {[
                ["Name", displayName.trim() || "—"],
                ["Workspace", workspaceName.trim() || "Not created"],
                ["Use case", useCase],
                ["First record", title.trim() || "Skipped"],
                ["Graph link", secondTitle.trim() ? `${title.trim() || "record"} → ${secondTitle.trim()}` : "None"],
                ["API key", wantApiKey ? "Created" : "Not created"],
                ["Default visibility", visibility === "organization" ? "Workspace" : "Private"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-4">
                  <dt className="text-tertiary">{label}</dt>
                  <dd className="truncate text-right text-secondary">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex gap-2">
              <Button variant="ghost" onClick={() => goTo(6)}>
                Back
              </Button>
              <Button loading={pending} onClick={finish}>
                Finish setup
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
