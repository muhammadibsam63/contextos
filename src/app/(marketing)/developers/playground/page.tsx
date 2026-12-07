import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-shell";
import { ApiPlayground } from "@/components/marketing/api-playground";

export const metadata: Metadata = {
  title: "API playground",
  description: "Send a real request to the CONTEXTOS retrieval API from the browser.",
};

export default function PlaygroundPage() {
  return (
    <>
      <PageHero
        eyebrow="Playground"
        title={<>Send a real request.</>}
        description="This is the live endpoint, not a mock. Requests use your session and obey the same policy engine as production traffic."
      />
      <section className="section-y">
        <div className="container-page">
          <ApiPlayground />
        </div>
      </section>
    </>
  );
}
