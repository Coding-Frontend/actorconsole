import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  absoluteUrl,
  createPageMetadata,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  serializeJsonLd,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  siteImageSrc,
  siteStructuredData,
  SOCIAL_IMAGES,
} from "./seo";

describe("public search and sharing metadata", () => {
  it("does not repeat an existing brand name in documentation and CMS titles", () => {
    const meta = createPageMetadata({
      title: "Start with ActorConsole",
      description: "Setup guide",
      path: "/docs/getting-started",
    });
    expect(meta.title).toEqual({ absolute: "Start with ActorConsole" });
    expect(meta.openGraph?.title).toBe("Start with ActorConsole");
  });
  it("uses one branded title and a page-specific absolute canonical across platforms", () => {
    const meta = createPageMetadata({
      title: "Features",
      description: "Tools for Apify builders.",
      path: "/features",
      image: "features",
    });
    expect(meta.title).toEqual({ absolute: "Features · ActorConsole" });
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/features`);
    expect(meta.openGraph).toMatchObject({
      title: "Features · ActorConsole",
      description: meta.description,
      url: `${SITE_URL}/features`,
      siteName: "ActorConsole",
      type: "website",
      images: [
        {
          url: `${SITE_URL}/images/og/features.png`,
          ...(SITE_URL.startsWith("https://")
            ? { secureUrl: `${SITE_URL}/images/og/features.png` }
            : {}),
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          type: "image/png",
          alt: "Features · ActorConsole",
        },
      ],
    });
    expect(meta.twitter).toMatchObject({
      title: "Features · ActorConsole",
      description: meta.description,
      card: "summary_large_image",
      images: [{ url: `${SITE_URL}/images/og/features.png`, alt: "Features · ActorConsole" }],
    });
  });

  it("keeps article dates, tags, author, and a CMS cover without assuming its dimensions", () => {
    const meta = createPageMetadata({
      title: "A new workflow",
      description: "A product update.",
      path: "/blog/a-new-workflow",
      image: "blog",
      type: "article",
      coverImage: "/uploads/post.jpg",
      publishedTime: "2026-10-23T00:00:00Z",
      tags: ["Apify"],
      author: "ActorConsole team",
    });
    expect(meta.openGraph).toMatchObject({
      type: "article",
      publishedTime: "2026-10-23T00:00:00Z",
      tags: ["Apify"],
      authors: ["ActorConsole team"],
      images: [{ url: absoluteUrl("/uploads/post.jpg") }],
    });
    expect(meta.openGraph?.images).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ width: 1200 })]),
    );
  });

  it.each([null, "data:image/png;base64,broken", "javascript:alert(1)", "http://["])(
    "falls back to the branded image for an absent or invalid CMS cover: %s",
    (coverImage) => {
      const meta = createPageMetadata({
        title: "Blog",
        description: "Updates",
        path: "/blog",
        image: "blog",
        coverImage,
      });
      expect(meta.openGraph?.images).toEqual([
        expect.objectContaining({
          url: absoluteUrl("/images/og/blog.png"),
          width: 1200,
          height: 630,
        }),
      ]);
    },
  );

  it("provides share previews without indexing arbitrary comparison combinations", () => {
    const meta = createPageMetadata({
      title: "Compare builders",
      description: "A comparison",
      path: "/builders/compare/a/b",
      image: "compare",
      noIndex: true,
    });
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.twitter).toHaveProperty("card", "summary_large_image");
  });

  it("uses the canonical origin in linked site identity data and safely embeds CMS text", () => {
    expect(siteStructuredData["@graph"][0]).toMatchObject({
      "@id": absoluteUrl("/#organization"),
      url: SITE_URL,
    });
    const encoded = serializeJsonLd({ headline: "</script><script>alert(1)</script>" });
    expect(encoded).not.toContain("<");
    expect(JSON.parse(encoded).headline).toBe("</script><script>alert(1)</script>");
  });

  it("publishes a WhatsApp-ready home share card with an explicit secure image", () => {
    const meta = createPageMetadata({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      path: "/",
      image: "home",
    });
    expect(meta.openGraph?.images).toEqual([
      expect.objectContaining({
        url: absoluteUrl("/images/og/home.png"),
        ...(SITE_URL.startsWith("https://")
          ? { secureUrl: absoluteUrl("/images/og/home.png") }
          : {}),
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        type: "image/png",
        alt: `${SITE_TITLE} · ${SITE_NAME}`,
      }),
    ]);
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      images: [{ url: absoluteUrl("/images/og/home.png") }],
    });
  });

  it("ships all share images as compact 1200×630 RGB PNGs within WhatsApp's preview limit", () => {
    const directory = resolve(__dirname, "../../public/images/og");
    const images = readdirSync(directory).filter((name) => name.endsWith(".png"));
    expect(images.sort()).toEqual(SOCIAL_IMAGES.map((name) => `${name}.png`).sort());
    for (const name of images) {
      const data = readFileSync(`${directory}/${name}`);
      expect(data.subarray(1, 4).toString()).toBe("PNG");
      expect([data.readUInt32BE(16), data.readUInt32BE(20)]).toEqual([
        OG_IMAGE_WIDTH,
        OG_IMAGE_HEIGHT,
      ]);
      // Color type 2 = truecolor RGB (no alpha channel that could turn black in previews).
      expect(data[25]).toBe(2);
      expect(data.length).toBeLessThan(300_000);
    }
  });
});

describe("site image sources", () => {
  it("turns this site's own image URLs into paths next/image can optimise", () => {
    expect(siteImageSrc(`${SITE_URL}/images/og/seo.png`)).toBe("/images/og/seo.png");
    expect(siteImageSrc("/images/og/faq.png")).toBe("/images/og/faq.png");
  });

  it("leaves images on other hosts unchanged", () => {
    const remote = "https://images.apify.com/cover.png";
    expect(siteImageSrc(remote)).toBe(remote);
  });
});
