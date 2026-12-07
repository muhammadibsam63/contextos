import type { Metadata } from "next";
import { PageHero, SectionHeading, Prose } from "@/components/marketing/page-shell";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Security",
  description: "CONTEXTOS security architecture: authentication, authorization, encryption, audit and disclosure.",
};

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="Security"
        title={<>Mechanisms, not badges.</>}
        description="CONTEXTOS does not hold SOC 2, ISO 27001 or any other certification, because none has been independently audited for this deployment. What follows is what the software actually does."
      >
        <Badge tone="warning">No certification claimed</Badge>
        <Badge tone="neutral">Deny by default</Badge>
      </PageHero>

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <SectionHeading eyebrow="Authentication" title="Credentials that can be revoked." />
            <div className="mt-6 divide-y divide-border border-y border-border">
              {[
                ["Passwords", "scrypt with a 16-byte random salt per password, 64-byte derived key. Verification uses a constant-time comparison."],
                ["Sessions", "256-bit opaque tokens stored as SHA-256 digests. HTTP-only, SameSite=Lax, Secure in production, 14-day TTL with database expiry."],
                ["API keys", "Prefixed secrets with a SHA-256 digest at rest. The plaintext is displayed once at creation and never returned again."],
                ["OAuth tokens", "SHA-256 digests, one-hour lifetime, scopes fixed at authorization, revocation on consent removal or secret rotation."],
                ["Session invalidation", "Changing a password revokes every other session. Signing out revokes the current session row."],
              ].map(([title, body], i) => (
                <Reveal key={title} delay={i * 35}>
                  <div className="py-4">
                    <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-accent">{title}</p>
                    <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-secondary">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div>
            <SectionHeading eyebrow="Authorization" title="Checked on the server, every time." />
            <Prose className="mt-6">
              <p>
                There is no client-side permission decision. Each protected request resolves an actor, then applies
                the policy order: credential validity, scope, ownership or grant, organization membership and role,
                record visibility, and record status.
              </p>
              <ul>
                <li>Private records are invisible to organization members and administrators.</li>
                <li>Application tokens require an explicit per-record grant in addition to the scope.</li>
                <li>Organization write operations require admin or owner; reads require membership.</li>
                <li>Every denial is recorded with the action, actor and request id.</li>
              </ul>
              <p>
                Cross-user and cross-tenant access attempts are covered by automated tests that run against a real
                MongoDB instance.
              </p>
            </Prose>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page">
          <SectionHeading eyebrow="Data protection" title="Transport, storage and secrets." />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Transport", "HSTS in production, secure cookies, SameSite=Lax, strict Origin checks on cookie-authenticated mutations."],
              ["At rest", "Third-party integration credentials are encrypted with AES-256-GCM using a key derived from SESSION_SECRET. Database encryption is the responsibility of the configured MongoDB Atlas tier."],
              ["Input handling", "Every body and query string is validated with a strict schema. Mongoose casts types; user-supplied operators are never passed into queries."],
              ["Uploads", "10 MB limit, MIME allowlist, checksum, randomised storage key, no execution. Filenames are sanitised before storage."],
              ["Logging", "Structured JSON logs redact passwords, tokens, keys, content and prompts. Context content is never written to the activity log."],
              ["Rate limiting", "Per-IP and per-actor buckets on authentication, registration and AI endpoints, with a Redis-compatible interface for multi-instance deployments."],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={i * 40} className="h-full">
                <div className="h-full rounded-lg border border-border bg-surface p-5">
                  <p className="text-[0.875rem] font-medium text-primary">{title}</p>
                  <p className="mt-1.5 text-[0.75rem] leading-relaxed text-secondary">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y border-t border-border">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <SectionHeading eyebrow="Threat model" title="What is explicitly out of scope." />
            <Prose className="mt-6">
              <p>CONTEXTOS assumes the deployment operator controls the database, the host and the environment variables. The following are known gaps rather than solved problems:</p>
              <ul>
                <li>No email verification or password reset flow without a configured mail provider.</li>
                <li>No hardware-key MFA; TOTP is not implemented.</li>
                <li>Rate limiting is process-local unless replaced with Redis.</li>
                <li>PDF and DOCX text extraction is disabled in this build.</li>
                <li>No formal penetration test has been performed on this deployment.</li>
              </ul>
            </Prose>
          </div>
          <div>
            <SectionHeading eyebrow="Disclosure" title="Report a vulnerability." />
            <Prose className="mt-6">
              <p>
                Send a description, reproduction steps and impact to{" "}
                <a href="mailto:security@contextos.example">security@contextos.example</a>. Please do not test against
                accounts or tenants you do not own, and do not run automated scanners against shared infrastructure.
              </p>
              <p>
                We will confirm receipt, reproduce the issue and tell you plainly whether it will be fixed, and when.
                There is no bug bounty programme at this time — do not expect payment.
              </p>
              <div className="not-prose mt-6">
                <ButtonLink href="/contact" variant="secondary" size="sm">
                  Contact the team
                </ButtonLink>
              </div>
            </Prose>
          </div>
        </div>
      </section>
    </>
  );
}
