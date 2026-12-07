import type { Metadata } from "next";
import { PageHero, Prose } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What CONTEXTOS stores, how it is processed, retention and your rights.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={<>Privacy notice.</>}
        description="Plain language, matching what the software actually does. This is a product notice, not legal advice, and it describes the default deployment."
      />
      <div className="container-page py-12">
        <Prose>
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-tertiary">
            Last updated: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>

          <h2 className="!mt-8">1. Data you put in</h2>
          <p>
            Context records (title, description, content, type, tags, metadata, visibility), documents you upload,
            relationships between records, and the version history generated when you edit. Context content belongs
            to the account that created it. Organization-shared records belong to the organization workspace.
          </p>

          <h2>2. Account and security data</h2>
          <p>
            Email address, display name, a hashed password (scrypt), session records (hashed token, user agent, IP
            address, expiry), API key prefixes and hashes, OAuth application registrations, consent decisions,
            tokens and an append-only activity log of consequential actions.
          </p>

          <h2>3. Processing</h2>
          <p>
            Retrieval and AI features process your context content on the server. If <code>AI_PROVIDER=openai</code>{" "}
            is configured by the deployment operator, the excerpts selected for a question are sent to that
            provider to generate the answer. With the default local provider, no content leaves the server. Token
            usage is recorded per account for quota enforcement.
          </p>

          <h2>4. What is never collected by default</h2>
          <p>
            No analytics scripts, advertising identifiers, third-party trackers or session-recording tools are
            included in this build. If an operator adds them, this notice must be updated.
          </p>

          <h2 id="processing">5. Retention</h2>
          <ul>
            <li>Context records and versions: until you delete them or delete your account.</li>
            <li>Sessions: 14 days, or until revoked.</li>
            <li>Authorization codes: 10 minutes. Access tokens: 1 hour.</li>
            <li>Activity records: retained for audit purposes; they exclude context content.</li>
            <li>Uploaded documents: until deleted, including the stored file.</li>
          </ul>

          <h2>6. Your rights</h2>
          <p>
            From the settings screen you can export your account data as JSON, change your password, revoke
            sessions, revoke application consents and delete your account. Deletion removes owned records, versions,
            relationships, documents, keys, tokens, sessions and memberships. Audit entries are retained without
            personal content, referencing a one-way hash of the former account id.
          </p>

          <h2 id="subprocessors">7. Sub-processors</h2>
          <p>
            The default deployment has none configured beyond the database and host you choose. Optional
            sub-processors, if enabled by the operator: MongoDB Atlas (database), OpenAI (AI generation and
            embeddings), Stripe (billing), an S3-compatible provider (object storage). Each requires explicit
            configuration; none is active by default.
          </p>

          <h2>8. Security</h2>
          <p>
            Passwords are hashed with scrypt. API keys and tokens are stored as SHA-256 digests. Integration
            credentials are encrypted with AES-256-GCM. Access decisions are enforced server-side and logged. See the{" "}
            <a href="/security">security page</a> for the full list of controls and known gaps.
          </p>

          <h2>9. International transfers</h2>
          <p>
            Data location is determined by the database and hosting region chosen by the deployment operator. This
            notice cannot promise a region that has not been configured.
          </p>

          <h2>10. Contact</h2>
          <p>
            Privacy questions: <a href="mailto:privacy@contextos.example">privacy@contextos.example</a>.
          </p>
        </Prose>
      </div>
    </>
  );
}
