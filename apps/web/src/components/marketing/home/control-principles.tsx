import { Clock3, FileClock, ShieldCheck } from "lucide-react";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

const principles = [
  {
    icon: ShieldCheck,
    title: "Review before publish",
    body: "Listing copy and pricing arrive as proposals. Generating one never applies it; you approve what changes.",
  },
  {
    icon: Clock3,
    title: "Within Apify limits",
    body: "Publishing queues run in a daily window and respect platform limits.",
  },
  {
    icon: FileClock,
    title: "A record of every run",
    body: "Run history for publishing and status changes, whether you act in the app or through MCP.",
  },
] as const;

export function ControlPrinciples() {
  return (
    <HomeGridSection aria-labelledby="home-control-title">
      <HomeGridRow>
        <HomeGridCell className={cn(styles.reveal, "col-span-4 px-6 py-14 sm:px-8 lg:p-12")}>
          <p className="home-grid-kicker">You stay in control</p>
          <h2
            id="home-control-title"
            className="font-display-tight text-foreground mt-5 text-[36px] sm:text-[46px]"
          >
            Nothing ships until you say so.
          </h2>
          <p className="text-muted-foreground mt-5 max-w-sm text-base leading-7">
            AI suggests. You decide. ActorConsole carries it out and keeps the record.
          </p>
        </HomeGridCell>
        <HomeGridCell className="col-span-8 grid gap-px p-0 sm:grid-cols-3">
          {principles.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="border-border/60 border-t border-dashed px-6 py-10 first:border-t-0 sm:border-l sm:border-t-0 sm:first:border-l-0 sm:px-8 lg:py-12"
            >
              <Icon className="text-signal-orange h-7 w-7" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="font-display-tight text-foreground mt-5 text-2xl">{title}</h3>
              <p className="text-muted-foreground mt-3 text-[15px] leading-7">{body}</p>
            </div>
          ))}
        </HomeGridCell>
      </HomeGridRow>
    </HomeGridSection>
  );
}
