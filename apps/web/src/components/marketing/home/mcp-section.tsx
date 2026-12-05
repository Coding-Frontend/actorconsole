import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MCP_TOOL_NAMES } from "@actorconsole/shared";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { MCP_QUICKSTART_PATH, supportedAiTools } from "@/components/marketing/ai-tools";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

const featuredNames = ["Claude Code", "Codex", "Cursor", "GitHub Copilot", "Windsurf"];
const featured = supportedAiTools.filter((tool) => featuredNames.includes(tool.name));

const toolCalls = ["get_workspace_revenue", "get_workspace_usage"] as const;

export function McpSection() {
  return (
    <HomeGridSection id="mcp" className="scroll-mt-20" aria-labelledby="home-mcp-title">
      <HomeGridRow>
        <HomeGridCell className={cn(styles.reveal, "col-span-6 px-6 py-14 sm:px-8 lg:p-12")}>
          <p className="home-grid-kicker">MCP server</p>
          <h2
            id="home-mcp-title"
            className="font-display-tight text-foreground mt-5 text-[38px] sm:text-[50px]"
          >
            Build where you already work.
          </h2>
          <p className="text-muted-foreground mt-5 max-w-lg text-base leading-7 sm:text-lg sm:leading-8">
            Connect the ActorConsole MCP server and your coding agent gets{" "}
            {MCP_TOOL_NAMES.length} tools to inspect Actors, review proposals, manage publishing and
            read costs and revenue. The credential stays bound to the workspace that issued it.
          </p>
          <ul className="mt-8 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
            {featured.map((tool) => (
              <li key={tool.name}>
                <Link
                  href={MCP_QUICKSTART_PATH}
                  className={cn(
                    styles.cardLift,
                    "border-border bg-card/60 hover:border-ring/60 flex items-center gap-3 rounded-sm border px-4 py-3 text-sm font-medium",
                  )}
                >
                  {tool.logo ? (
                    <Image
                      src={tool.logo}
                      alt=""
                      width={22}
                      height={22}
                      className={cn("h-[22px] w-[22px] object-contain", tool.logoClassName)}
                    />
                  ) : null}
                  Set up in {tool.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={MCP_QUICKSTART_PATH}
                className="text-foreground hover:text-signal-orange flex items-center gap-2 px-4 py-3 text-sm font-medium"
              >
                All setup guides
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </HomeGridCell>

        <HomeGridCell className="bg-muted/30 col-span-6 flex items-center px-6 py-14 sm:px-8 lg:p-12">
          <figure className="w-full">
            <div
              className={cn(
                styles.shot,
                "overflow-hidden rounded-md border border-neutral-800 bg-neutral-950 font-mono text-[13px] leading-7 text-neutral-300",
              )}
            >
              <div className="flex items-center gap-2.5 border-b border-neutral-800 px-4 py-2.5 text-xs text-neutral-400">
                <Image
                  src="/ai-tools-logos/claude-color.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="h-4 w-4"
                />
                ~/actors · coding agent + ActorConsole MCP
              </div>
              <div className="space-y-3 p-5 sm:p-6">
                <p className={styles.reveal}>
                  <span className="text-neutral-500">you ›</span>{" "}
                  <span className="text-neutral-100">
                    Which of my Actors cost more than they earned last month?
                  </span>
                </p>
                <div className={cn(styles.reveal, "text-neutral-400")}>
                  {toolCalls.map((name) => (
                    <p key={name}>
                      ↳ {name} <span className="text-emerald-400">done</span>
                    </p>
                  ))}
                </div>
                <p className={styles.reveal}>
                  <span className="text-[#ff9a67]">agent ›</span> I compared revenue and cost for
                  each Actor. Want me to set the ones losing money to maintenance?
                </p>
                <p className={styles.reveal}>
                  <span className="text-neutral-500">you ›</span>{" "}
                  <span
                    className={cn(styles.caret, "inline-block h-4 w-2 bg-neutral-100 align-[-3px]")}
                    aria-hidden="true"
                  />
                </p>
              </div>
            </div>
            <figcaption className="text-muted-foreground mt-3 text-xs">
              Example conversation. The tool names are the server&apos;s real MCP tools.
            </figcaption>
          </figure>
        </HomeGridCell>
      </HomeGridRow>
    </HomeGridSection>
  );
}
