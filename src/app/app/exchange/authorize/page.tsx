import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ConsentForm } from "@/components/app/consent-form";
import { getCurrentUser } from "@/lib/auth/session";
import { actorFromSession } from "@/lib/auth/server-actor";
import { listContexts } from "@/lib/services/context";
import { getApplicationForConsent } from "@/lib/services/exchange";
import { SCOPES, type Scope } from "@/lib/domain";
import { AppError } from "@/lib/api/errors";

export const metadata: Metadata = { title: "Authorize application" };
export const dynamic = "force-dynamic";

interface Params {
  client_id?: string;
  redirect_uri?: string;
  scope?: string;
  code_challenge?: string;
  state?: string;
}

export default async function AuthorizePage({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const params = await searchParams;

  const missing =
    !params.client_id || !params.redirect_uri || !params.scope || !params.code_challenge;

  if (missing) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-10 text-center">
        <ShieldAlert className="mx-auto size-6 text-warning" />
        <h1 className="text-lg text-primary">Invalid authorization request</h1>
        <p className="text-[0.8125rem] leading-relaxed text-secondary">
          The request is missing a required parameter. Nothing has been granted. Return to the application and start
          the authorization flow again.
        </p>
        <Link href="/app/exchange" className="inline-block text-[0.8125rem] text-accent">
          Back to exchange
        </Link>
      </div>
    );
  }

  let app;
  try {
    app = await getApplicationForConsent(params.client_id!);
  } catch (err) {
    const message = err instanceof AppError ? err.message : "This application could not be loaded.";
    return (
      <div className="mx-auto max-w-lg space-y-4 py-10 text-center">
        <ShieldAlert className="mx-auto size-6 text-warning" />
        <h1 className="text-lg text-primary">Application unavailable</h1>
        <p className="text-[0.8125rem] leading-relaxed text-secondary">{message}</p>
        <Link href="/app/exchange" className="inline-block text-[0.8125rem] text-accent">
          Back to exchange
        </Link>
      </div>
    );
  }

  const requested = params.scope!.split(/[\s+]+/).filter((s): s is Scope => (SCOPES as readonly string[]).includes(s));
  const unregistered = requested.filter((s) => !app.scopes.includes(s));
  if (requested.length === 0 || unregistered.length > 0) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-10 text-center">
        <ShieldAlert className="mx-auto size-6 text-warning" />
        <h1 className="text-lg text-primary">Scope not permitted</h1>
        <p className="text-[0.8125rem] leading-relaxed text-secondary">
          {unregistered.length > 0
            ? `This application is not registered for: ${unregistered.join(", ")}.`
            : "No valid scopes were requested."}
        </p>
        <Link href="/app/exchange" className="inline-block text-[0.8125rem] text-accent">
          Back to exchange
        </Link>
      </div>
    );
  }

  const contextsResult = await listContexts(actorFromSession(user), {
    status: "active",
    pageSize: 50,
    visibility: "exchange",
  });
  const contexts = contextsResult.items
    .filter((c) => c.access === "owner")
    .map((c) => ({ id: c.id, title: c.title, type: c.type, updatedAt: c.updatedAt }));

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/app/exchange" className="inline-flex items-center gap-1.5 text-[0.75rem] text-secondary transition-colors hover:text-primary">
        <ArrowLeft className="size-3.5" /> Cancel and return
      </Link>
      <PageHeader
        eyebrow="Authorization request"
        title={`Allow ${app.name}?`}
        description="Review each scope and choose the records this application may read. You can revoke this later."
      />
      <ConsentForm
        clientId={app.clientId}
        applicationName={app.name}
        applicationDescription={app.description}
        redirectUri={params.redirect_uri!}
        scopes={requested}
        codeChallenge={params.code_challenge!}
        state={params.state ?? null}
        contexts={contexts}
      />
    </div>
  );
}
