import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeDollarSign, KeyRound, PlugZap, ShieldCheck } from "lucide-react";
import { ChromeExtensionLink } from "@/components/chrome-extension-link";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/marketing/page-hero";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { findDocGuide } from "@/lib/documentation";
import { CHROME_EXTENSION_SETUP_PATH } from "@/lib/chrome-extension";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "ActorConsole Apify Connector for Chrome",
  description:
    "An optional Chrome extension that connects your Apify Console session to an ActorConsole workspace for account costs, creator revenue and Console metadata.",
  path: "/chrome-extension",
  image: "docs",
});

const benefits = [
  {
    icon: BadgeDollarSign,
    title: "Costs and creator revenue",
    body: "Account costs and creator revenue need a Console session. The extension connects it for you.",
  },
  {
    icon: PlugZap,
    title: "Connect from a sidebar",
    body: "Pick the workspace and the Apify account or organization that owns its Actors, then connect.",
  },
  {
    icon: KeyRound,
    title: "Optional API key",
    body: "Ask the sidebar to create a dedicated API key for a connected workspace, or paste your own.",
  },
  {
    icon: ShieldCheck,
    title: "Cookie access only while connecting",
    body: "Chrome asks for cookie access during a connection, and it's removed afterwards.",
  },
] as const;

export default function ChromeExtensionPage() {
  const guide = findDocGuide("chrome-extension");
  const steps = guide?.steps ?? [];

  return (
    <main className="marketing-page flex-1">
      <PageHero
        tone="ink"
        kicker="Chrome extension"
        title={<>Connect Apify Console in a few clicks.</>}
        description="ActorConsole Apify Connector is an optional Chrome extension. It connects your Apify Console session to a workspace for account costs, creator revenue and Console metadata. Actor sync and publishing still use your API key."
        aside={
          <div className="flex flex-col gap-3">
            <ChromeExtensionLink size="lg" variant="default" />
            <Link
              href="/chrome-extension/privacy"
              className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4"
            >
              What the extension can access
            </Link>
          </div>
        }
      />

      <HomeGridSection aria-label="What the extension does">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="border-border/60 border-t border-dashed px-6 py-10 first:border-t-0 sm:px-8 lg:border-l lg:border-t-0 lg:first:border-l-0"
            >
              <Icon className="text-signal-orange h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
              <h2 className="font-display-tight text-foreground mt-5 text-xl">{title}</h2>
              <p className="text-muted-foreground mt-2 text-sm leading-6">{body}</p>
            </div>
          ))}
        </div>
      </HomeGridSection>

      <HomeGridSection aria-labelledby="extension-steps-title">
        <HomeGridRow>
          <HomeGridCell className="col-span-4 px-6 py-12 sm:px-8 lg:p-12">
            <p className="home-grid-kicker">Set it up</p>
            <h2
              id="extension-steps-title"
              className="font-display-tight text-foreground mt-5 text-[32px] sm:text-[40px]"
            >
              Set it up in {steps.length} steps.
            </h2>
            {guide?.note ? (
              <p className="text-muted-foreground mt-5 text-sm leading-6">{guide.note}</p>
            ) : null}
          </HomeGridCell>
          <HomeGridCell className="col-span-8 px-6 py-12 sm:px-8 lg:p-12">
            <ol className="flex list-none flex-col gap-5 p-0">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="border-border text-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold">
                    {index + 1}
                  </span>
                  <p className="text-foreground/85 pt-1 text-[15px] leading-7">{step}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="outline" asChild>
                <Link href={CHROME_EXTENSION_SETUP_PATH}>
                  Full setup guide <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/docs/apify-connection#manual-session">Connect without the extension</Link>
              </Button>
            </div>
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>
    </main>
  );
}
