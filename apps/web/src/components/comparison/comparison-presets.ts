import type { ComparisonKind } from "./comparison-paths";

export type ComparisonPreset = { label: string; ids: string[] };

/**
 * Starting points for an empty comparison, taken from the most-used public
 * Store Actors and builders. Each id must stay a real public listing.
 */
export const COMPARISON_PRESETS: Record<ComparisonKind, readonly ComparisonPreset[]> = {
  actor: [
    {
      label: "Instagram scrapers",
      ids: ["apify/instagram-scraper", "apify/instagram-profile-scraper", "apify/instagram-post-scraper"],
    },
    { label: "Web search", ids: ["apify/google-search-scraper", "apify/web-search"] },
    { label: "Social video", ids: ["clockworks/tiktok-scraper", "streamers/youtube-scraper"] },
  ],
  builder: [
    { label: "Apify, Compass and Clockworks", ids: ["apify", "compass", "clockworks"] },
    { label: "Apify and Streamers", ids: ["apify", "streamers"] },
  ],
};
