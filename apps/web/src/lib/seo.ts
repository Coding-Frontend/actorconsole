import type { Metadata } from "next";

export const SITE_NAME = "ActorConsole";
export const SUPPORT_EMAIL = "support@actorconsole.com";
export const SITE_TITLE = "DevOps Platform for Apify Actor Builders";
export const SITE_DESCRIPTION =
  "Research Apify Store demand, improve Actor listings, schedule publishing, and track usage costs and available creator revenue in one workspace.";

// Use the real public origin even when a deployment omits its public URL setting.
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://actorconsole.com",
).origin;

export function absoluteUrl(path: string): string {
  return new URL(path, `${SITE_URL}/`).toString();
}

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export const SOCIAL_IMAGES = [
  "home",
  "features",
  "pricing",
  "customers",
  "research",
  "builders",
  "actors",
  "compare",
  "seo",
  "calculator",
  "blog",
  "changelog",
  "docs",
  "about",
  "contact",
  "faq",
  "status",
  "legal",
] as const;

export type SocialImage = (typeof SOCIAL_IMAGES)[number];

type PageMetadata = {
  title: string;
  description: string;
  path: string;
  image?: SocialImage;
  coverImage?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  author?: string | null;
  noIndex?: boolean;
};

/**
 * CMS images on this site are often saved as full https://actorconsole.com/…
 * URLs. next/image only optimises those as local paths (the site's own host is
 * not a remote pattern), so turn same-site URLs into paths and leave others.
 */
export function siteImageSrc(src: string): string {
  try {
    const url = new URL(src, `${SITE_URL}/`);
    if (url.origin === SITE_URL) return `${url.pathname}${url.search}`;
  } catch {
    // Leave malformed values for the caller's own fallback.
  }
  return src;
}

export function socialImageUrl(image: SocialImage = "home", coverImage?: string | null): string {
  const fallback = absoluteUrl(`/images/og/${image}.png`);
  if (coverImage) {
    try {
      const url = new URL(coverImage, `${SITE_URL}/`);
      if (url.protocol === "https:" || url.protocol === "http:") return url.href;
    } catch {
      // A malformed CMS cover must not break a page's sharing metadata.
    }
  }
  return fallback;
}

export function createPageMetadata({
  title,
  description,
  path,
  image = "home",
  coverImage,
  type = "website",
  publishedTime,
  modifiedTime,
  tags,
  author,
  noIndex = false,
}: PageMetadata): Metadata {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
  const fallback = absoluteUrl(`/images/og/${image}.png`);
  const imageUrl = socialImageUrl(image, coverImage);
  const socialImage = {
    url: imageUrl,
    // Link previews such as WhatsApp and Facebook look for the secure image URL
    // explicitly when the page is served over HTTPS.
    ...(imageUrl.startsWith("https://") ? { secureUrl: imageUrl } : {}),
    alt: fullTitle,
    // CMS covers can have other dimensions and formats.
    ...(imageUrl === fallback
      ? { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, type: "image/png" }
      : {}),
  };

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      title: fullTitle,
      description,
      url: absoluteUrl(path),
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      images: [socialImage],
      ...(type === "article"
        ? { publishedTime, modifiedTime, tags, ...(author ? { authors: [author] } : {}) }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: imageUrl, alt: socialImage.alt }],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export const siteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: SITE_NAME,
      url: SITE_URL,
      logo: absoluteUrl("/web-app-manifest-512x512.png"),
      description: SITE_DESCRIPTION,
      email: SUPPORT_EMAIL,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: SUPPORT_EMAIL,
        url: absoluteUrl("/contact"),
        availableLanguage: "en",
      },
    },
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": absoluteUrl("/#organization") },
    },
    {
      "@type": "WebApplication",
      "@id": absoluteUrl("/#application"),
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      browserRequirements: "Requires a modern web browser.",
      publisher: { "@id": absoluteUrl("/#organization") },
      featureList: [
        "Apify Store research and Actor comparisons",
        "Reviewable AI-assisted Actor listing improvements",
        "Actor publishing schedules",
        "Usage, costs, and available creator revenue analytics",
        "Authenticated workspace MCP tools",
      ],
    },
  ],
};

export function breadcrumbStructuredData(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

/** Public Apify Actor page: a third-party SoftwareApplication with a visible rating. */
export function actorStructuredData(actor: {
  username: string;
  ownerName: string | null;
  name: string;
  title: string;
  description: string | null;
  pictureUrl: string | null;
  apifyUrl: string;
  rating: number | null;
  reviewCount: number;
  modifiedAt: Date | null;
  categories: string[];
}) {
  const builderPath = `/builders/${encodeURIComponent(actor.username)}`;
  const path = `${builderPath}/actors/${encodeURIComponent(actor.name)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${absoluteUrl(path)}#actor`,
        name: actor.title,
        url: absoluteUrl(path),
        sameAs: actor.apifyUrl,
        ...(actor.description ? { description: actor.description } : {}),
        ...(actor.pictureUrl ? { image: actor.pictureUrl } : {}),
        applicationCategory: "DeveloperApplication",
        ...(actor.categories.length ? { applicationSubCategory: actor.categories.join(", ") } : {}),
        operatingSystem: "Web",
        ...(actor.modifiedAt ? { dateModified: actor.modifiedAt.toISOString() } : {}),
        author: {
          "@type": "Person",
          name: actor.ownerName ?? actor.username,
          url: absoluteUrl(builderPath),
        },
        ...(actor.rating !== null && actor.reviewCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: Number(actor.rating.toFixed(2)),
                reviewCount: actor.reviewCount,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      },
      breadcrumbItems([
        { name: "Leaderboard", path: "/builders" },
        { name: actor.ownerName ?? `@${actor.username}`, path: builderPath },
        { name: actor.title, path },
      ]),
    ],
  };
}

/** Public builder profile page. */
export function builderStructuredData(builder: {
  username: string;
  name: string | null;
  bio: string | null;
  pictureUrl: string | null;
  apifyUrl: string;
}) {
  const path = `/builders/${encodeURIComponent(builder.username)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${absoluteUrl(path)}#profile`,
        url: absoluteUrl(path),
        mainEntity: {
          "@type": "Person",
          name: builder.name ?? builder.username,
          alternateName: `@${builder.username}`,
          ...(builder.bio ? { description: builder.bio } : {}),
          ...(builder.pictureUrl ? { image: builder.pictureUrl } : {}),
          sameAs: builder.apifyUrl,
        },
      },
      breadcrumbItems([
        { name: "Leaderboard", path: "/builders" },
        { name: builder.name ?? `@${builder.username}`, path },
      ]),
    ],
  };
}

function breadcrumbItems(items: Array<{ name: string; path: string }>) {
  const { "@context": _context, ...list } = breadcrumbStructuredData(items);
  return list;
}

/** Escape CMS text before inserting JSON-LD into an HTML script element. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
