import { Hero } from "@/components/marketing/hero";
import { CinematicStory } from "@/components/marketing/cinematic-story";
import {
  DeveloperSection,
  ExchangeSection,
  FinalCta,
  FiveEngines,
  LiveGraphSection,
  PricingSection,
  PrivacySection,
  SecuritySection,
  UseCases,
} from "@/components/marketing/sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <CinematicStory />
      <FiveEngines />
      <LiveGraphSection />
      <ExchangeSection />
      <DeveloperSection />
      <PrivacySection />
      <UseCases />
      <SecuritySection />
      <PricingSection />
      <FinalCta />
    </>
  );
}
