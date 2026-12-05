import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";

type PageHeroTone = "ink" | "paper" | "fog";

type PageHeroProps = {
  kicker: string;
  title: ReactNode;
  description: ReactNode;
  aside?: ReactNode;
  tone?: PageHeroTone;
  /** Smaller type and padding for utility pages such as status. */
  compact?: boolean;
  className?: string;
};

const tones: Record<PageHeroTone, { section: string; kicker: string; body: string }> = {
  ink: {
    section: "semantic-accent-panel text-foreground",
    kicker: "text-signal-orange",
    body: "text-muted-foreground",
  },
  paper: {
    section: "bg-mist text-foreground",
    kicker: "text-signal-orange",
    body: "text-muted-foreground",
  },
  fog: {
    section: "bg-fog text-foreground",
    kicker: "text-signal-orange",
    body: "text-muted-foreground",
  },
};

/** A shared editorial opening that keeps each public route authored, not templated. */
export function PageHero({
  kicker,
  title,
  description,
  aside,
  tone = "paper",
  compact = false,
  className,
}: PageHeroProps) {
  const palette = tones[tone];

  return (
    <HomeGridSection
      className={cn("page-hero-surface relative overflow-hidden", palette.section, className)}
    >
      <HomeGridRow>
        <HomeGridCell
          className={cn(
            aside ? "col-span-8" : "col-span-12",
            compact ? "px-6 py-10 sm:px-8 lg:p-10" : "px-6 py-12 sm:px-8 sm:py-16 lg:p-12",
          )}
        >
          <p className={cn("type-kicker eyebrow-line", compact ? "mb-5" : "mb-8", palette.kicker)}>
            {kicker}
          </p>
          <h1
            className={cn(
              "font-display text-foreground max-w-[15ch]",
              compact ? "text-[clamp(2.25rem,3.8vw,3.5rem)]" : "text-[clamp(2.625rem,5.2vw,5.25rem)]",
            )}
          >
            {title}
          </h1>
          <p
            className={cn(
              "mt-5 max-w-2xl text-[16px] leading-7 sm:mt-6 sm:text-[18px] sm:leading-8",
              palette.body,
            )}
          >
            {description}
          </p>
        </HomeGridCell>
        {aside ? (
          <HomeGridCell
            className={cn(
              "bg-card/5 col-span-4 flex items-end px-6 sm:px-8 lg:p-10",
              compact ? "py-10" : "py-14 sm:py-20",
            )}
          >
            <div className="w-full">{aside}</div>
          </HomeGridCell>
        ) : null}
      </HomeGridRow>
    </HomeGridSection>
  );
}
