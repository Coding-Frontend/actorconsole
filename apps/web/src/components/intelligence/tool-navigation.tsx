import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Switches between the dashboard's pricing calculator and SEO audit. */
export function ToolNavigation({ active }: { active: "pricing" | "seo" }) {
  const basePath = "/dashboard/tools";
  return (
    <nav
      aria-label="Research tools"
      className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm"
    >
      {[
        { id: "pricing", href: `${basePath}/pricing`, label: "Pricing calculator" },
        { id: "seo", href: `${basePath}/seo`, label: "SEO audit" },
      ].map((tool) => (
        <Link
          key={tool.id}
          href={tool.href}
          aria-current={active === tool.id ? "page" : undefined}
          className={cn(
            "border-b-2 py-2 font-medium transition-colors",
            active === tool.id
              ? "border-signal-orange text-foreground"
              : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
          )}
        >
          {tool.label}
        </Link>
      ))}
      <Link
        href="/dashboard/research"
        className="inline-flex items-center gap-2 border-b-2 border-transparent py-2 text-muted-foreground hover:text-foreground sm:ml-auto"
      >
        Actor research <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </nav>
  );
}
