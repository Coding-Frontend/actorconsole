import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { PRODUCT_FAQ_GROUPS } from "@/lib/product-faq";

/** Questions from the product FAQ that a first-time visitor asks most. */
const HOME_FAQ_IDS = [
  "product-apify",
  "product-review",
  "product-research",
  "product-financials",
  "product-mcp",
] as const;

const questions = HOME_FAQ_IDS.flatMap((id) =>
  PRODUCT_FAQ_GROUPS.flatMap((group) => group.items).filter((item) => item.id === id),
);

export function HomeFaq() {
  return (
    <HomeGridSection aria-labelledby="home-faq-title">
      <HomeGridRow>
        <HomeGridCell className="col-span-4 px-6 py-14 sm:px-8 lg:p-12">
          <p className="home-grid-kicker">Questions</p>
          <h2
            id="home-faq-title"
            className="font-display-tight text-foreground mt-5 text-[36px] sm:text-[44px]"
          >
            Questions builders ask.
          </h2>
          <Link
            href="/faq"
            className="text-foreground hover:text-signal-orange mt-6 inline-block text-sm font-medium underline-offset-4 hover:underline"
          >
            Read every answer
          </Link>
        </HomeGridCell>
        <HomeGridCell className="col-span-8 px-6 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="border-border divide-border divide-y border-y">
            {questions.map((item, index) => (
              <details key={item.id} className="group py-1" open={index === 0}>
                <summary className="text-foreground hover:text-signal-orange flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDown
                    className="text-muted-foreground h-4 w-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-muted-foreground pb-5 pr-8 text-[15px] leading-7">{item.answer}</p>
              </details>
            ))}
          </div>
        </HomeGridCell>
      </HomeGridRow>
    </HomeGridSection>
  );
}
