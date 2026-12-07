import type { Metadata } from "next";
import { PageHero, Prose } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Terms",
  description: "CONTEXTOS terms of service: acceptable use, accounts, data, billing and liability.",
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={<>Terms of service.</>}
        description="The terms that govern use of this deployment. No service-level agreement is offered unless one is signed separately."
      />
      <div className="container-page py-12">
        <Prose>
          <h2 className="!mt-0">1. The service</h2>
          <p>
            CONTEXTOS provides context storage, retrieval, graph relationships, permission management and an
            application exchange protocol. Features depend on the plan and on the configuration of this deployment;
            a feature that requires credentials the operator has not provided is unavailable rather than simulated.
          </p>

          <h2>2. Accounts</h2>
          <p>
            You must provide accurate registration details and keep your credentials secure. You are responsible for
            activity under your account and for the API keys and application credentials you create. The first
            registered account on a fresh deployment receives administrator rights; operators should review this.
          </p>

          <h2>3. Acceptable use</h2>
          <ul>
            <li>Do not upload content you have no right to store or process.</li>
            <li>Do not attempt to access records, tenants or credentials belonging to others.</li>
            <li>Do not use the platform to distribute malware, unlawful material or targeted abuse.</li>
            <li>Do not attempt to circumvent rate limits, quotas or authorization checks.</li>
            <li>Do not present generated output as verified fact without checking its citations.</li>
          </ul>

          <h2>4. Your data</h2>
          <p>
            You retain ownership of the context and documents you store. You grant the operator only the rights
            needed to operate the service. Export and deletion are available from the product; deletion is
            irreversible once completed.
          </p>

          <h2>5. AI output</h2>
          <p>
            AI-generated answers can be wrong. CONTEXTOS constrains generation to authorized records and returns
            citations, but you must verify output before relying on it. The local provider is extractive and
            explicitly labelled; it is not a substitute for a production model.
          </p>

          <h2>6. Billing</h2>
          <p>
            Paid plans become billable only when a billing provider is configured and a subscription is activated.
            This deployment states clearly when billing is not configured. No transaction is ever simulated.
          </p>

          <h2>7. Availability</h2>
          <p>
            No uptime commitment is made unless agreed in a separate signed agreement. The platform exposes a health
            endpoint so operators can monitor their own deployment.
          </p>

          <h2>8. Termination</h2>
          <p>
            You may delete your account at any time. Access may be suspended for violation of these terms or for
            activity that endangers the service or other users.
          </p>

          <h2>9. Liability</h2>
          <p>
            The service is provided “as is” to the maximum extent permitted by law. The operator is not liable for
            indirect or consequential loss, or for loss arising from reliance on generated output that was not
            verified against its citations.
          </p>

          <h2>10. Changes</h2>
          <p>
            Material changes to these terms will be reflected on this page with an updated date. Continued use after
            a change constitutes acceptance.
          </p>

          <h2>11. Contact</h2>
          <p>
            Questions: <a href="mailto:legal@contextos.example">legal@contextos.example</a>.
          </p>
        </Prose>
      </div>
    </>
  );
}
