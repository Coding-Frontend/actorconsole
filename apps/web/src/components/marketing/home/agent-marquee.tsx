import Image from "next/image";
import Link from "next/link";
import { Code2 } from "lucide-react";
import { HomeGridSection } from "@/components/marketing/home-grid";
import { MCP_QUICKSTART_PATH, supportedAiTools } from "@/components/marketing/ai-tools";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

function ToolList({ copy = false }: { copy?: boolean }) {
  return (
    <ul
      className={cn(styles.marqueeList, copy && styles.marqueeCopy)}
      aria-hidden={copy || undefined}
    >
      {supportedAiTools.map((tool) => (
        <li key={tool.name}>
          <Link
            href={MCP_QUICKSTART_PATH}
            tabIndex={copy ? -1 : undefined}
            className="border-border bg-card/60 text-foreground hover:border-ring/60 flex items-center gap-3 whitespace-nowrap rounded-sm border px-5 py-3.5 text-[15px] font-medium transition-colors"
          >
            {tool.logo ? (
              <Image
                src={tool.logo}
                alt=""
                width={24}
                height={24}
                className={cn("h-6 w-6 object-contain", tool.logoClassName)}
              />
            ) : (
              <Code2 className="text-muted-foreground h-6 w-6" aria-hidden="true" />
            )}
            {tool.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Scrolling strip of every MCP client; a static wrapped list under reduced motion. */
export function AgentMarquee() {
  return (
    <HomeGridSection aria-labelledby="home-agents-title">
      <div className="py-12 sm:py-14">
        <h2
          id="home-agents-title"
          className="data-stamp text-muted-foreground mb-7 px-6 text-center uppercase tracking-[0.12em]"
        >
          Works with the AI agents you already use
        </h2>
        <div className={styles.marquee}>
          <div className={styles.marqueeTrack}>
            <ToolList />
            <ToolList copy />
          </div>
        </div>
      </div>
    </HomeGridSection>
  );
}
