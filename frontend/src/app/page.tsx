import type { Metadata } from "next";
import {
  LandingNavbar,
  LandingHero,
  LandingFeatures,
  LandingHowItWorks,
  LandingCtaSection,
  LandingFooter,
} from "@/components/landing";

export const metadata: Metadata = {
  title: "RunSheet — Event Management & Team Collaboration",
  description:
    "Organize events, structure teams, assign tasks with clear deadlines, manage invitations, and keep everyone informed from one workspace.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary scroll-smooth">
      <LandingNavbar />

      <main className="flex-1">
        <LandingHero />
        <LandingFeatures />
        <LandingHowItWorks />
        <LandingCtaSection />
      </main>

      <LandingFooter />
    </div>
  );
}
