import {
  createPageMetadata,
  SITE_TITLE,
  SITE_DESCRIPTION,
  siteStructuredData,
  serializeJsonLd,
} from "@/lib/seo";
import type { Metadata } from "next";
import { MarketingHeader } from "@/components/marketing/header";
import { MarketingFooter } from "@/components/marketing/footer";
import { HomeContent } from "@/components/marketing/home-content";
import { SessionProvider } from "@/lib/session-client";

export const metadata: Metadata = createPageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  image: "home",
});

// Pricing copy is admin-managed. Regenerating every minute reflects an edit in
// Admin → Plan features without a new web build, while letting the page be
// cached instead of rendered for every visit. Signed-in state is read in the
// browser, so the cached HTML is the same for everyone.
export const revalidate = 60;

/**
 * Home page — the ActorConsole operations studio landing surface.
 */
export default function HomePage() {
  return (
    <div className="home-grid-page flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteStructuredData) }}
      />
      <SessionProvider reuseAnonymousSession>
        <MarketingHeader />
        <HomeContent />
      </SessionProvider>
      <MarketingFooter homeGrid />
    </div>
  );
}
