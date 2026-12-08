import { afterEach, describe, expect, it, vi } from "vitest";
import { getPublicActor } from "@actorconsole/apify";
import {
  getPublicActorDocumentation,
  parsePublicActorReviews,
  publicReviewFallback,
} from "../../src/lib/public-actor-content.js";
import { fetchPublicDocument } from "../../src/lib/public-document.js";

vi.mock("@actorconsole/apify", () => ({ getPublicActor: vi.fn(), getAdminApifyClient: vi.fn() }));
vi.mock("../../src/lib/public-document.js", () => ({ fetchPublicDocument: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
});

describe("getPublicActorDocumentation", () => {
  it("returns the Store's dataset record schema separately from the Actor output links", async () => {
    const datasetItemSchema = {
      type: "object",
      properties: { jobId: { type: "string" }, skills: { type: "array", items: { type: "string" } } },
      required: ["jobId"],
    };
    const output = {
      actorOutputSchemaVersion: 1,
      properties: { dataset: { template: "{{links.apiDefaultDatasetUrl}}/items" } },
    };
    const definition = { output, storages: { dataset: { fields: datasetItemSchema } } };
    const flight = (data: object) =>
      `<script>self.__next_f.push(${JSON.stringify([1, `1:${JSON.stringify(data)}\n`])})</script>`;

    vi.mocked(getPublicActor).mockResolvedValue(null);
    vi.mocked(fetchPublicDocument).mockImplementation(async (url) =>
      url.endsWith(".md")
        ? "# README\n\nScrape current job listings."
        : flight({ actorDefinition: definition }) + flight({ reviewsFullRating: { rating: 5 } }),
    );

    expect(await getPublicActorDocumentation("builder", "actor", "actor-id")).toMatchObject({
      readme: "Scrape current job listings.",
      inputSchema: null,
      outputSchema: output,
      datasetItemSchema,
      rating: 5,
    });
  });
});

describe("publicReviewFallback", () => {
  it("does not expose invalid Console credential errors to public visitors", () => {
    const message = publicReviewFallback(
      new Error(
        "Apify Console request failed with HTTP 401: User was not found or authentication token is not valid",
      ),
    );

    expect(message).toContain("aggregate rating publicly");
    expect(message).not.toContain("HTTP 401");
    expect(message).not.toContain("token is not valid");
  });
});

describe("parsePublicActorReviews", () => {
  it("reads written reviews from the public Apify Store markup", () => {
    const reviews = parsePublicActorReviews(`
      <div data-test="reviews-list">
        <div class="actor_review__StyledActorReview-sc-1 card">
          <svg aria-label="builder_one avatar"></svg>
          <div class="reviewRating">
            <div><svg></svg><svg></svg><svg></svg><svg></svg><svg></svg></div>
            <span class="created_at_label__StyledCreatedAtString">2 days ago</span>
          </div>
          <div class="paragraphs__ParagraphContainer-sc-1">
            <span>Fast &amp; reliable &mdash; exactly what I needed.</span>
          </div>
        </div>
      </div>
    `);

    expect(reviews).toEqual([
      expect.objectContaining({
        authorUsername: "builder_one",
        rating: 5,
        text: "Fast & reliable — exactly what I needed.",
      }),
    ]);
  });
});
