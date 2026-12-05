import { createPageMetadata, SUPPORT_EMAIL } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Eye, GitBranch, KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/marketing/page-hero";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";

export const metadata: Metadata = createPageMetadata({
  title: "About",
  description:
    "ActorConsole is an open-source operations workspace for Apify Actor builders: Store research, listing improvements, publishing, costs and available revenue in one place.",
  path: "/about",
  image: "about",
});

const SOURCE_URL = "https://github.com/Coding-Frontend/actorconsole";

const principles = [
  {
    icon: ShieldCheck,
    title: "You approve every change",
    body: "AI listing copy and pricing arrive as proposals. Generating one never applies it; you choose what reaches your live listing.",
  },
  {
    icon: Eye,
    title: "No invented numbers",
    body: "Figures come from your connected Apify account or the public Store catalog. When data is missing, the page says so and shows its coverage instead of guessing.",
  },
  {
    icon: KeyRound,
    title: "Credentials stay with the server",
    body: "Apify and AI-provider credentials stay on the ActorConsole server. MCP clients get their own scoped workspace credential you can revoke.",
  },
  {
    icon: GitBranch,
    title: "Open source",
    body: "The code is public under the MIT licence, so you can read exactly what ActorConsole does with your account.",
  },
] as const;

const scope = [
  "Separate workspaces for each Apify account or organization",
  "Apify connection that keeps your owned Actors in sync",
  "Store research, a keyword watchlist and competitor comparison",
  "AI listing proposals and median-based pricing, reviewed before publishing",
  "Scheduled publishing, readiness checks and bulk status changes",
  "Usage costs, run statistics, and creator revenue and profit where available",
  "An MCP server so coding agents can use supported workflows",
] as const;

export default function AboutPage() {
  return (
    <main className="marketing-page flex-1">
      <PageHero
        tone="ink"
        kicker="About ActorConsole"
        title={<>Operations tooling for Apify Actor builders.</>}
        description="Building an Actor is the fun part. Finding demand, writing the listing, pricing it, publishing it and checking whether it pays is the work around the build. ActorConsole keeps that work in one place."
      />

      <HomeGridSection aria-labelledby="about-what-title">
        <HomeGridRow>
          <HomeGridCell className="col-span-5 px-6 py-12 sm:px-8 lg:p-12">
            <p className="home-grid-kicker">What it is</p>
            <h2
              id="about-what-title"
              className="font-display-tight text-foreground mt-5 text-[34px] sm:text-[42px]"
            >
              A workspace that sits beside Apify, not instead of it.
            </h2>
            <p className="text-muted-foreground mt-5 text-base leading-7">
              Your Actors keep running on Apify. ActorConsole connects to your existing account to
              help with everything around them. It&apos;s an independent product and is not
              affiliated with Apify Technologies.
            </p>
          </HomeGridCell>
          <HomeGridCell className="col-span-7 px-6 py-12 sm:px-8 lg:p-12">
            <h3 className="text-foreground text-base font-semibold">What you can do today</h3>
            <ul className="mt-4 flex list-none flex-col gap-3 p-0">
              {scope.map((item) => (
                <li key={item} className="text-foreground/85 flex gap-3 text-[15px] leading-7">
                  <span
                    aria-hidden="true"
                    className="bg-signal-orange mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full"
                  />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mt-5 text-sm">
              Some features need a connected Apify account; costs and creator revenue also need a
              Console session.
            </p>
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>

      <HomeGridSection aria-labelledby="about-principles-title">
        <div className="px-6 pb-4 pt-12 sm:px-8 lg:px-12">
          <p className="home-grid-kicker">How we build it</p>
          <h2
            id="about-principles-title"
            className="font-display-tight text-foreground mt-5 text-[34px] sm:text-[42px]"
          >
            Four rules the product follows.
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {principles.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="border-border/60 border-t border-dashed px-6 py-10 sm:px-8 lg:border-l lg:first:border-l-0"
            >
              <Icon className="text-signal-orange h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="font-display-tight text-foreground mt-5 text-xl">{title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-6">{body}</p>
            </div>
          ))}
        </div>
      </HomeGridSection>

      <HomeGridSection aria-labelledby="about-next-title">
        <HomeGridRow>
          <HomeGridCell className="col-span-7 px-6 py-12 sm:px-8 lg:p-12">
            <h2
              id="about-next-title"
              className="font-display-tight text-foreground text-[32px] sm:text-[40px]"
            >
              Talk to us, or read the code.
            </h2>
            <p className="text-muted-foreground mt-4 max-w-xl text-base leading-7">
              Questions, feedback or a feature you need: write to{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-foreground underline underline-offset-4">
                {SUPPORT_EMAIL}
              </a>
              . Follow what ships in the{" "}
              <Link href="/changelog" className="text-foreground underline underline-offset-4">
                changelog
              </Link>{" "}
              and check service health on the{" "}
              <Link href="/status" className="text-foreground underline underline-offset-4">
                status page
              </Link>
              .
            </p>
          </HomeGridCell>
          <HomeGridCell className="col-span-5 flex flex-col justify-center gap-3 px-6 py-12 sm:px-8 lg:p-12">
            <Button size="lg" asChild>
              <Link href="/signup">
                Start for free <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">
                Source on GitHub <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
            <Button size="lg" variant="ghost" asChild>
              <Link href="/contact">Contact us</Link>
            </Button>
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>
    </main>
  );
}
