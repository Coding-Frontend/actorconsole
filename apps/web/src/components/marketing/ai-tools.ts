/** MCP-compatible IDEs and agents that can connect to the ActorConsole server. */
export type SupportedAiTool = {
  name: string;
  /** Logo under /public/ai-tools-logos. Tools without one show a generic code icon. */
  logo?: string;
  /** Single-colour logos are drawn in black and need inverting on the dark theme. */
  logoClassName?: string;
};

export const supportedAiTools: readonly SupportedAiTool[] = [
  { name: "Claude Code", logo: "/ai-tools-logos/claude-color.svg" },
  { name: "Codex", logo: "/ai-tools-logos/codex.svg", logoClassName: "dark:invert" },
  { name: "Cursor", logo: "/ai-tools-logos/cursor-icon.svg", logoClassName: "dark:invert" },
  { name: "VS Code" },
  {
    name: "GitHub Copilot",
    logo: "/ai-tools-logos/githubcopilot.svg",
    logoClassName: "dark:invert",
  },
  { name: "Windsurf", logo: "/ai-tools-logos/windsurf.svg", logoClassName: "dark:invert" },
  { name: "Junie", logo: "/ai-tools-logos/junie.svg", logoClassName: "dark:invert" },
  { name: "Zed" },
  { name: "Antigravity", logo: "/ai-tools-logos/antigravity.svg" },
  { name: "Cline", logo: "/ai-tools-logos/cline.svg", logoClassName: "dark:invert" },
  { name: "OpenCode", logo: "/ai-tools-logos/opencode.svg", logoClassName: "dark:invert" },
  { name: "Goose", logo: "/ai-tools-logos/goose.svg", logoClassName: "dark:invert" },
  { name: "Amp", logo: "/ai-tools-logos/ampcode.svg" },
  { name: "Replit", logo: "/ai-tools-logos/replit-color.svg" },
];

export const MCP_QUICKSTART_PATH = "/docs/mcp-quickstart";
