import { SERVER_API_BASE_URL } from "@/lib/api-base";
import { absoluteUrl } from "@/lib/seo";
import { contentSitemapXml, sitemapLocation, sitemapXml } from "@/lib/sitemap-xml";

export const dynamic = "force-dynamic";

const kinds = ["builders", "actors"] as const;

/**
 * Last catalog index this instance served. A brief API failure then serves the
 * previous index instead of a 503, so crawlers keep every sitemap they knew.
 */
let lastCatalogIndex: string | null = null;

export async function GET() {
  try {
    const response = await fetch(`${SERVER_API_BASE_URL}/public/sitemap/catalog`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5_000),
    });
    // Pages can deploy before the API. Keep the existing sitemap available
    // until the catalog route is deployed.
    if (response.status === 404) return contentSitemapXml();
    if (response.ok) {
      const { data } = (await response.json()) as { data?: Record<(typeof kinds)[number], number> };
      if (
        data &&
        kinds.every((kind) => Number.isSafeInteger(data[kind]) && data[kind] >= 0) &&
        data.builders + data.actors < 50_000
      ) {
        const paths = ["/sitemap-content.xml"];
        for (const kind of kinds) {
          for (let page = 1; page <= data[kind]; page++) {
            paths.push(`/sitemap-${kind}-${page}.xml`);
          }
        }
        const index = sitemapXml(
          "sitemapindex",
          paths.map((path) => `<sitemap>${sitemapLocation(absoluteUrl(path))}</sitemap>`),
        );
        lastCatalogIndex = await index.clone().text();
        return index;
      }
    }
  } catch {
    // Fall through to the last known index, then to a retryable failure.
  }
  if (lastCatalogIndex) {
    return new Response(lastCatalogIndex, {
      headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "no-store" },
    });
  }
  // Without a known index, a retryable 503 is safer than temporarily dropping catalog links.
  return new Response("Sitemap temporarily unavailable", {
    status: 503,
    headers: { "cache-control": "no-store", "retry-after": "300" },
  });
}
