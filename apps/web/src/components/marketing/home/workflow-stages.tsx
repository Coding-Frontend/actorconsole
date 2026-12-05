"use client";

import { useEffect, useState } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { Pause, Play } from "lucide-react";
import { featureStages } from "@/components/marketing/features/features-meta";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";
import { StageVisual } from "./stage-visuals";

const AUTOPLAY_MS = 7000;

const stages = featureStages;

/**
 * The seven features, grouped into four stages. Every panel stays in the HTML
 * so the copy is indexable; inactive panels are hidden. Stages advance on their
 * own until the visitor interacts, pauses them, or prefers reduced motion.
 */
export function WorkflowStages() {
  const [value, setValue] = useState<string>(stages[0].id);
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
          <div className={styles.rise}>
            <StageVisual id={stage.id} />
          </div>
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
