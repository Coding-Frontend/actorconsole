import { Suspense } from "react";
import { HomeCatalogProof } from "@/components/marketing/catalog-proof";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { ProductDemo } from "@/components/marketing/product-demo";
import { AgentMarquee } from "@/components/marketing/home/agent-marquee";
import { BeforeAfter } from "@/components/marketing/home/before-after";
import { ControlPrinciples } from "@/components/marketing/home/control-principles";
import { FinalCta } from "@/components/marketing/home/final-cta";
import { FreeTools } from "@/components/marketing/home/free-tools";
import { HomeFaq } from "@/components/marketing/home/home-faq";
import { HomeHero } from "@/components/marketing/home/home-hero";
import { HowItWorksStages } from "@/components/marketing/home/how-it-works-stages";
import { McpSection } from "@/components/marketing/home/mcp-section";

export function HomeContent({ isAuthenticated }: { isAuthenticated?: boolean }) {
  return (
    <main className="flex-1">
      <HomeHero />
      {/* Streams in after the hero so live counts never delay first paint. */}
      <Suspense fallback={null}>
        <HomeCatalogProof />
      </Suspense>
      <AgentMarquee />
      <BeforeAfter />
      <HowItWorksStages />
      <ControlPrinciples />
      <McpSection />
      <FreeTools />
      <ProductDemo />
      <PricingCards homeGrid isAuthenticated={isAuthenticated} />
      <HomeFaq />
      <FinalCta />
    </main>
  );
}
