"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { CONTEXT_TYPES, VISIBILITIES } from "@/lib/domain";

export interface ContextFormValues {
  id?: string;
  title?: string;
  description?: string;
  content?: string;
  type?: string;
  visibility?: string;
  tags?: string[];
  organizationId?: string | null;
  version?: number;
}

interface Organization {
  id: string;
  name: string;
}

interface FieldIssue {
  path: string;
  message: string;
}

export function ContextForm({
  initial,
  organizations,
  mode = "create",
}: {
  initial?: ContextFormValues;
  organizations: Organization[];
  mode?: "create" | "edit";
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = React.useState(false);
  const [issues, setIssues] = React.useState<FieldIssue[]>([]);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [tags, setTags] = React.useState((initial?.tags ?? []).join(", "));
  const [visibility, setVisibility] = React.useState(initial?.visibility ?? "private");
  const [organizationId, setOrganizationId] = React.useState(initial?.organizationId ?? "");
  const [content, setContent] = React.useState(initial?.content ?? "");

  const issueFor = (field: string) => issues.find((i) => i.path === field)?.message;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setIssues([]);
    setFormError(null);

    const data = new FormData(event.currentTarget);
    const parsedTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 20);

    const payload = {
      title: String(data.get("title") ?? "").trim(),
      description: String(data.get("description") ?? "").trim(),
      content,
      type: String(data.get("type") ?? "personal"),
      visibility,
      tags: parsedTags,
      ...(organizationId ? { organizationId } : {}),
    };

    try {
      const result = await apiFetch<{ id: string }>(
        mode === "edit" && initial?.id ? `/api/v1/contexts/${initial.id}` : "/api/v1/contexts",
        { method: mode === "edit" ? "PATCH" : "POST", json: payload },
      );
      toast({
        title: mode === "edit" ? "Context updated" : "Context created",
        description: mode === "edit" ? "A new immutable version was recorded." : "Version 1 recorded.",
        tone: "success",
      });
      router.push(`/app/contexts/${result.id}`);
      router.refresh();
    } catch (err) {
      const details = (err as { details?: { fields?: FieldIssue[] } }).details;
      if (details?.fields) setIssues(details.fields);
      setFormError(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 lg:grid-cols-[1.6fr_1fr]" noValidate>
      <div className="space-y-4">
        {formError && (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-danger/25 bg-danger/[0.07] px-3 py-2.5 text-[0.8125rem] text-danger">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <Field label="Title" htmlFor="title" required error={issueFor("title")}>
          <Input
            id="title"
            name="title"
            defaultValue={initial?.title}
            placeholder="Atlas migration plan"
            required
            maxLength={200}
            autoFocus
          />
        </Field>

        <Field
          label="Description"
          htmlFor="description"
          hint="Shown in lists"
          error={issueFor("description")}
        >
          <Input
            id="description"
            name="description"
            defaultValue={initial?.description}
            placeholder="One line that explains what this record holds"
            maxLength={2000}
          />
        </Field>

        <Field
          label="Content"
          htmlFor="content"
          hint={`${content.length.toLocaleString()} / 200,000`}
          error={issueFor("content")}
        >
          <Textarea
            id="content"
            name="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={14}
            maxLength={200_000}
            placeholder="The substance of the record. Retrieval and answers are grounded in this text."
            className="font-mono text-[0.8125rem]"
          />
        </Field>
      </div>

      <div className="space-y-4">
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Classification</p>
          <div className="mt-3 space-y-3">
            <Field label="Type" htmlFor="type" error={issueFor("type")}>
              <Select id="type" name="type" defaultValue={initial?.type ?? "personal"}>
                {CONTEXT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Tags" htmlFor="tags" hint="Comma separated">
              <Input
                id="tags"
                name="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="infra, q4, decision"
              />
            </Field>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Access</p>
          <div className="mt-3 space-y-3">
            <Field
              label="Visibility"
              htmlFor="visibility"
              hint="Private is never shared with a tenant"
            >
              <Select
                id="visibility"
                value={visibility}
                onChange={(e) => {
                  setVisibility(e.target.value);
                  if (e.target.value === "private") setOrganizationId("");
                }}
              >
                {VISIBILITIES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </Select>
            </Field>

            {visibility !== "private" && (
              <Field label="Organization" htmlFor="organization" required error={issueFor("organizationId")}>
                <Select
                  id="organization"
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                  required
                >
                  <option value="">Select an organization…</option>
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}

            <p className="text-[0.6875rem] leading-relaxed text-tertiary">
              {visibility === "exchange"
                ? "Exchange records are only returned to an application holding an explicit grant from you."
                : visibility === "organization"
                  ? "Organization members with the viewer role or higher can read this record."
                  : "Only you can read this record. Applications need an explicit grant."}
            </p>
          </div>
        </div>

        <Button type="submit" size="lg" loading={pending} className="w-full">
          {mode === "edit" ? <Save className="size-4" /> : null}
          {mode === "edit" ? "Save new version" : "Create context"}
          {!pending && mode === "create" && <ArrowRight className="size-4" />}
        </Button>
        {mode === "edit" && (
          <p className="text-center font-mono text-[0.5625rem] text-tertiary">
            SAVING CREATES VERSION {(initial?.version ?? 1) + 1}
          </p>
        )}
      </div>
    </form>
  );
}
