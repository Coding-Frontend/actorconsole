import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, Building2, Code2 } from "lucide-react";
import { PLAN_ACTOR_LIMITS, PLAN_MONTHLY_USER_LIMITS } from "@actorconsole/shared";
import { Button } from "@/components/ui/button";
import { ChromeExtensionLink } from "@/components/chrome-extension-link";
import { PageHero } from "@/components/marketing/page-hero";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { featureStages } from "@/components/marketing/features/features-meta";
import { StageVisual } from "@/components/marketing/home/stage-visuals";

const audiences = [
  {
    icon: Code2,
    title: "Independent builders",
    body: "Keep Actor metadata, pricing, schedules, publishing and usage costs in one workspace instead of a spreadsheet.",
  },
  {
    icon: Building2,
    title: "Actor studios",
    body: "Run a larger portfolio with repeatable publishing queues, bulk status changes and a workspace per Apify account.",
  },
  {
    icon: Bot,
    title: "AI-assisted teams",
    body: "Give coding agents scoped MCP credentials to inspect Actors and run supported workflows, with the same audit trail.",
  },
] as const;

export function FeaturesPageClient() {
  return (
    <main className="marketing-page flex-1">
      <PageHero
        tone="ink"
        kicker="Platform capabilities"
        title={<>Tools for Apify Actor operations.</>}
        description="Research Store demand, review listing changes, manage publishing and status, and inspect costs and available creator revenue. Every feature is on every plan."
      />

      <nav aria-label="Feature stages" className="home-grid-section">
        <div className="home-grid-frame">
          <ul className="grid list-none grid-cols-2 p-0 sm:grid-cols-4">
            {featureStages.map((stage) => (
              <li key={stage.id}>
                <a
                  href={`#${stage.id}`}
                  className="hover:bg-muted/40 focus-visible:ring-ring flex h-full flex-col gap-1 px-6 py-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset sm:px-8"
                >
                  <span className="data-stamp text-signal-orange uppercase tracking-[0.12em]">
                    {stage.number} · {stage.label}
                  </span>
                  <span className="text-foreground text-[15px] font-medium">{stage.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {featureStages.map((stage) => (
        <HomeGridSection
          key={stage.id}
          id={stage.id}
          className="scroll-mt-24"
          aria-labelledby={`stage-${stage.id}-title`}
        >
          <HomeGridRow>
            <HomeGridCell
              className="col-span-5 px-6 py-12 sm:px-8 lg:p-12"
            >
              <p className="home-grid-kicker">
                {stage.number} · {stage.label}
              </p>
              <h2
                id={`stage-${stage.id}-title`}
                className="font-display-tight text-foreground mt-5 text-[36px] sm:text-[46px]"
              >
                {stage.title}
              </h2>
              <p className="text-muted-foreground mt-4 text-base leading-7">{stage.intro}</p>

              <div className="mt-8 flex flex-col gap-8">
                {stage.features.map((feature) => (
                  <article key={feature.id} id={feature.id} className="scroll-mt-24">
                    <h3 className="text-foreground flex items-center gap-2 text-lg font-semibold">
                      <feature.icon className="text-signal-orange h-5 w-5" aria-hidden="true" />
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground mt-2 text-[15px] leading-7">{feature.body}</p>
                    <ul className="mt-3 flex list-none flex-wrap gap-1.5 p-0">
                      {feature.tags.map((tag) => (
                        <li
                          key={tag}
                          className="border-border text-muted-foreground rounded-sm border px-2 py-0.5 text-xs"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={feature.docsHref}
                      className="text-foreground hover:text-signal-orange mt-3 inline-flex items-center gap-1.5 text-sm font-medium"
                    >
                      Read the guide
                      <span className="sr-only"> for {feature.title}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            </HomeGridCell>
            <HomeGridCell
              className="bg-muted/25 col-span-7 flex items-center px-6 py-12 sm:px-8 lg:p-12"
            >
              <div className="w-full">
                <StageVisual id={stage.id} />
              </div>
            </HomeGridCell>
          </HomeGridRow>
        </HomeGridSection>
      ))}

      <HomeGridSection id="who-its-for" className="scroll-mt-24" aria-labelledby="who-its-for-title">
        <HomeGridRow>
          <HomeGridCell className="col-span-4 px-6 py-12 sm:px-8 lg:p-12">
            <p className="home-grid-kicker">Who it&apos;s for</p>
            <h2
              id="who-its-for-title"
              className="font-display-tight text-foreground mt-5 text-[34px] sm:text-[42px]"
            >
              One workspace, whatever the size of your portfolio.
            </h2>
          </HomeGridCell>
          <HomeGridCell className="col-span-8 grid gap-px p-0 sm:grid-cols-3">
            {audiences.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="border-border/60 border-t border-dashed px-6 py-10 first:border-t-0 sm:border-l sm:border-t-0 sm:px-8 sm:first:border-l-0 lg:py-12"
              >
                <Icon className="text-signal-orange h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
                <h3 className="font-display-tight text-foreground mt-5 text-xl">{title}</h3>
                <p className="text-muted-foreground mt-2 text-sm leading-6">{body}</p>
              </div>
            ))}
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>

      <HomeGridSection aria-labelledby="features-cta-title">
        <HomeGridRow>
          <HomeGridCell className="col-span-7 px-6 py-14 sm:px-8 lg:p-12">
            <h2
              id="features-cta-title"
              className="font-display-tight text-foreground text-[36px] sm:text-[48px]"
            >
              Every feature, on every plan.
            </h2>
            <p className="text-muted-foreground mt-4 max-w-xl text-[17px] leading-8">
              Free covers up to {PLAN_ACTOR_LIMITS.FREE} Actors and{" "}
              {PLAN_MONTHLY_USER_LIMITS.FREE} monthly users per workspace. Pro removes both limits.
            </p>
          </HomeGridCell>
          <HomeGridCell className="col-span-5 flex flex-col justify-center gap-3 px-6 py-14 sm:px-8 lg:p-12">
            <Button size="lg" asChild>
              <Link href="/signup">
                Start for free <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/pricing">View pricing</Link>
            </Button>
            <ChromeExtensionLink size="lg" variant="ghost" />
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>
    </main>
  );
}
