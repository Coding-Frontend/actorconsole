import { Button } from "@/components/ui/button";

export function DashboardUnavailablePanel({
  eyebrow = "Temporarily unavailable",
  title = "We couldn't load this view",
  description = "The workspace service did not respond in time. Your account, sidebar links, and settings are still available while we reconnect.",
  retryHref,
  retryLabel = "Try again",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  retryHref: string;
  retryLabel?: string;
}) {
  return (
    <section
      role="alert"
      className="border-border/80 bg-card mx-auto max-w-lg rounded-sm border p-6 text-center shadow-sm sm:p-8"
    >
      <p className="type-kicker text-signal-orange">{eyebrow}</p>
      <h2 className="font-display-tight mt-3 text-2xl">{title}</h2>
      <p className="text-muted-foreground mt-2 text-sm leading-6">{description}</p>
      <Button variant="outline" size="sm" className="mt-5" asChild>
        <a href={retryHref}>{retryLabel}</a>
      </Button>
    </section>
  );
}
