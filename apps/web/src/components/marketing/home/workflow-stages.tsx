"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { Pause, Play } from "lucide-react";
import {
  actorLifecycleMeta,
  aiCopyMeta,
  demandKdMeta,
  revenueAnalyticsMeta,
  scheduledPublishingMeta,
  smartPricingMeta,
  usageAnalyticsMeta,
  type FeatureMeta,
} from "@/components/marketing/features/features-meta";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

const AUTOPLAY_MS = 7000;

type Stage = {
  id: string;
  number: string;
  label: string;
  title: string;
  features: readonly FeatureMeta[];
  visual: ReactNode;
};

function IllustrationFrame({ title, badge, children }: { title: string; badge?: ReactNode; children: ReactNode }) {
  return (
    <div aria-hidden="true" className="border-border bg-background/60 rounded-md border p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-foreground text-sm font-medium">{title}</span>
        {badge}
      </div>
      <div className="mt-5">{children}</div>
      <p className="data-stamp text-muted-foreground mt-5 uppercase">Illustration</p>
    </div>
  );
}

function SkeletonLine({ className }: { className?: string }) {
  return <span className={cn("bg-muted-foreground/25 block h-2.5 rounded-full", className)} />;
}

function ImproveIllustration() {
  return (
    <IllustrationFrame
      title="Listing proposal"
      badge={
        <span className="data-stamp rounded-sm border border-amber-500/40 px-2 py-0.5 uppercase text-amber-600 dark:text-amber-400">
          Awaiting review
        </span>
      }
    >
      <div className="border-border rounded-sm border p-4">
        <p className="data-stamp text-muted-foreground uppercase">Current title</p>
        <SkeletonLine className="mt-3 w-2/5 opacity-60" />
      </div>
      <div className="border-signal-orange/50 bg-signal-orange/[0.06] mt-2.5 rounded-sm border p-4">
        <p className="data-stamp text-signal-orange uppercase">Proposed title and description</p>
        <SkeletonLine className={cn(styles.fill, "bg-signal-orange/60 mt-3 w-4/5")} />
        <SkeletonLine className={cn(styles.fill, "mt-2.5 w-11/12")} />
        <SkeletonLine className={cn(styles.fill, "mt-2.5 w-3/5")} />
      </div>
      <div className="border-border mt-2.5 flex items-center justify-between gap-3 rounded-sm border p-4">
        <span className="data-stamp text-muted-foreground uppercase">Median of live competitors</span>
        <span className="data-stamp text-muted-foreground uppercase">Pay per event</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <span className="bg-primary text-primary-foreground rounded-sm px-4 py-2 font-medium">
          Approve
        </span>
        <span className="border-border rounded-sm border px-4 py-2">Edit</span>
        <span className="text-muted-foreground px-4 py-2">Discard</span>
      </div>
    </IllustrationFrame>
  );
}

const queue = [
  { status: "Published", tone: "text-emerald-600 dark:text-emerald-400", width: "w-2/5" },
  { status: "Published", tone: "text-emerald-600 dark:text-emerald-400", width: "w-1/3" },
  { status: "Readiness checks", tone: "text-amber-600 dark:text-amber-400", width: "w-1/2", live: true },
] as const;

function ShipIllustration() {
  return (
    <IllustrationFrame
      title="Publishing queue"
      badge={
        <span className="data-stamp inline-flex items-center gap-1.5 uppercase text-emerald-600 dark:text-emerald-400">
          <span className={cn(styles.live, "h-1.5 w-1.5 rounded-full bg-current")} />
          Daily window open
        </span>
      }
    >
      <div className="bg-muted relative h-1.5 overflow-hidden rounded-full">
        <span className={cn(styles.fill, "bg-signal-orange absolute inset-y-0 left-0 w-2/3 rounded-full")} />
      </div>
      <ol className="mt-5 flex list-none flex-col gap-2 p-0">
        {queue.map((item, index) => (
          <li
            key={index}
            className={cn(
              "border-border flex items-center gap-4 rounded-sm border px-4 py-3.5 text-sm",
              "live" in item && "bg-muted/40",
            )}
          >
            <span className="data-stamp text-muted-foreground">0{index + 1}</span>
            <span className="flex-1">
              <SkeletonLine className={item.width} />
            </span>
            <span className={cn("inline-flex items-center gap-1.5", item.tone)}>
              {"live" in item ? (
                <span className={cn(styles.live, "h-1.5 w-1.5 rounded-full bg-current")} />
              ) : null}
              {item.status}
            </span>
          </li>
        ))}
      </ol>
    </IllustrationFrame>
  );
}

// Shape only: the illustration carries no figures.
const bars = [
  [38, 22],
  [52, 25],
  [46, 24],
  [61, 28],
  [58, 27],
  [72, 30],
  [66, 29],
  [80, 33],
  [74, 31],
  [88, 34],
  [70, 30],
  [92, 35],
] as const;

function MeasureIllustration() {
  return (
    <IllustrationFrame
      title="Revenue and cost by day"
      badge={
        <span className="text-muted-foreground flex gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="bg-signal-orange h-2 w-2 rounded-[2px]" />
            Revenue
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[2px] bg-sky-500" />
            Cost
          </span>
        </span>
      }
    >
      <div className="border-border flex h-44 items-end gap-2 border-b">
        {bars.map(([revenue, cost], index) => (
          <div key={index} className="flex h-full flex-1 items-end gap-0.5">
            <span
              className={cn(styles.bar, "bg-signal-orange flex-1 rounded-t-[2px]")}
              style={{ height: `${revenue}%`, animationDelay: `${0.2 + index * 0.05}s` }}
            />
            <span
              className={cn(styles.bar, "flex-1 rounded-t-[2px] bg-sky-500")}
              style={{ height: `${cost}%`, animationDelay: `${0.2 + index * 0.05}s` }}
            />
          </div>
        ))}
      </div>
    </IllustrationFrame>
  );
}

function ResearchScreenshot() {
  const shot = demandKdMeta.screenshot;
  return (
    <div className="border-border overflow-hidden rounded-md border">
      <Image
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        sizes="(max-width: 1024px) 100vw, 760px"
        className="h-auto w-full"
      />
    </div>
  );
}

const stages: readonly Stage[] = [
  {
    id: "research",
    number: "01",
    label: "Research",
    title: "Find the demand",
    features: [demandKdMeta],
    visual: <ResearchScreenshot />,
  },
  {
    id: "improve",
    number: "02",
    label: "Improve",
    title: "Sharpen the listing",
    features: [aiCopyMeta, smartPricingMeta],
    visual: <ImproveIllustration />,
  },
  {
    id: "ship",
    number: "03",
    label: "Ship",
    title: "Publish on schedule",
    features: [scheduledPublishingMeta, actorLifecycleMeta],
    visual: <ShipIllustration />,
  },
  {
    id: "measure",
    number: "04",
    label: "Measure",
    title: "Know what pays",
    features: [usageAnalyticsMeta, revenueAnalyticsMeta],
    visual: <MeasureIllustration />,
  },
];

/**
 * The seven features, grouped into four stages. Every panel stays in the HTML
 * so the copy is indexable; inactive panels are hidden. Stages advance on their
 * own until the visitor interacts, pauses them, or prefers reduced motion.
 */
export function WorkflowStages() {
  const [value, setValue] = useState(stages[0].id);
  const [autoplay, setAutoplay] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAutoplay(true);
  }, []);

  useEffect(() => {
    if (!autoplay || hovered) return;
    const timer = window.setTimeout(() => {
      const index = stages.findIndex((stage) => stage.id === value);
      setValue(stages[(index + 1) % stages.length].id);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [autoplay, hovered, value]);

  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={(next) => {
        setValue(next);
        setAutoplay(false);
      }}
      orientation="vertical"
      className="grid gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setAutoplay(false)}
    >
      <div className="flex flex-col gap-3">
        <TabsPrimitive.List aria-label="Workflow stages" className="flex flex-col gap-2">
          {stages.map((stage) => (
            <TabsPrimitive.Trigger
              key={stage.id}
              value={stage.id}
              className="border-border hover:bg-muted/40 data-[state=active]:bg-card data-[state=active]:border-ring/50 focus-visible:ring-ring group relative overflow-hidden rounded-md border px-5 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2"
            >
              <span className="data-stamp text-muted-foreground group-data-[state=active]:text-signal-orange block uppercase tracking-[0.12em]">
                {stage.number} · {stage.label}
              </span>
              <span className="font-display-tight text-foreground mt-2 block text-2xl">
                {stage.title}
              </span>
              <span className="text-muted-foreground mt-1 block text-sm">
                {stage.features.map((feature) => feature.title).join(" · ")}
              </span>
              {autoplay && stage.id === value ? (
                <span
                  key={value}
                  aria-hidden="true"
                  className={cn(styles.progress, "bg-signal-orange absolute inset-x-0 bottom-0 h-0.5")}
                  style={{ animationPlayState: hovered ? "paused" : "running" }}
                />
              ) : null}
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>
        {autoplay ? (
          <button
            type="button"
            onClick={() => setAutoplay(false)}
            className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-2 py-2 text-sm"
          >
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            Pause the walkthrough
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setAutoplay(true)}
            className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-2 py-2 text-sm"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Play the walkthrough
          </button>
        )}
      </div>

      {stages.map((stage) => (
        <TabsPrimitive.Content
          key={stage.id}
          value={stage.id}
          forceMount
          className="border-border bg-card focus-visible:ring-ring rounded-md border p-5 focus-visible:outline-none focus-visible:ring-2 data-[state=inactive]:hidden sm:p-7"
        >
          {/* Hidden panels are display:none, so their animations replay each time they show. */}
          <div className={styles.rise}>{stage.visual}</div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {stage.features.map((feature) => (
              <div key={feature.id}>
                <h3 className="text-foreground flex items-center gap-2 text-base font-semibold">
                  <feature.icon className="text-signal-orange h-4 w-4" aria-hidden="true" />
                  {feature.title}
                </h3>
                <p className="text-muted-foreground mt-2 text-sm leading-6">{feature.body}</p>
                <ul className="mt-3 flex list-none flex-wrap gap-1.5 p-0">
                  {feature.tags.map((tag) => (
                    <li
                      key={tag}
                      className="border-border text-muted-foreground rounded-sm border px-2 py-0.5 text-xs"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}
