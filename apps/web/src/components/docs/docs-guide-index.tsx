import Link from "next/link";
import { DOC_GROUPS } from "@/lib/documentation";

const guideHref = (id: string) => (id === "getting-started" ? "/docs" : `/docs/${id}`);

/** Every guide, grouped as in the sidebar, so the docs home shows where to go next. */
export function DocsGuideIndex() {
  return (
    <section aria-labelledby="docs-index-title" className="mt-12">
      <h2 id="docs-index-title" className="font-display-tight text-foreground text-2xl">
        All guides
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {DOC_GROUPS.map((group) => (
          <div key={group.label} className="border-border bg-card rounded-md border p-5">
            <h3 className="text-foreground text-sm font-semibold">{group.label}</h3>
            <ul className="mt-3 flex list-none flex-col gap-2 p-0">
              {group.items
                .filter((guide) => guide.id !== "getting-started")
                .map((guide) => (
                  <li key={guide.id}>
                    <Link
                      prefetch={false}
                      href={guideHref(guide.id)}
                      className="text-foreground hover:text-signal-orange text-sm font-medium underline-offset-4 hover:underline"
                    >
                      {guide.title}
                    </Link>
                    <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs leading-5">
                      {guide.summary}
                    </p>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
