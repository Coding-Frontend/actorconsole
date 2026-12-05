/** MCP-compatible IDEs and agents that can connect to the ActorConsole server. */
export type SupportedAiTool = {
  name: string;
  /** Logo under /public/ai-tools-logos. Tools without one show a generic code icon. */
  logo?: string;
  /** Single-colour logos are drawn in black and need inverting on the dark theme. */
  logoClassName?: string;
  /** The client's own section of the MCP configuration guide. */
  setupHref: string;
};

export const MCP_QUICKSTART_PATH = "/docs/mcp-quickstart";
export const MCP_CONFIG_PATH = "/docs/mcp-config";

const setup = (section: string) => `${MCP_CONFIG_PATH}#${section}`;
const OTHER_CLIENTS = setup("other-clients");

export const supportedAiTools: readonly SupportedAiTool[] = [
  { name: "Claude Code", logo: "/ai-tools-logos/claude-color.svg", setupHref: setup("claude-code") },
  {
    name: "Codex",
    logo: "/ai-tools-logos/codex.svg",
    logoClassName: "dark:invert",
    setupHref: setup("codex"),
  },
  {
    name: "Cursor",
    logo: "/ai-tools-logos/cursor-icon.svg",
    logoClassName: "dark:invert",
    setupHref: setup("cursor"),
  },
  { name: "VS Code", setupHref: setup("vscode") },
  {
    name: "GitHub Copilot",
    logo: "/ai-tools-logos/githubcopilot.svg",
    logoClassName: "dark:invert",
    setupHref: setup("vscode"),
  },
  {
    name: "Windsurf",
    logo: "/ai-tools-logos/windsurf.svg",
    logoClassName: "dark:invert",
    setupHref: setup("windsurf"),
  },
  {
    name: "Junie",
    logo: "/ai-tools-logos/junie.svg",
    logoClassName: "dark:invert",
    setupHref: OTHER_CLIENTS,
  },
  { name: "Zed", setupHref: OTHER_CLIENTS },
  { name: "Antigravity", logo: "/ai-tools-logos/antigravity.svg", setupHref: OTHER_CLIENTS },
  {
    name: "Cline",
    logo: "/ai-tools-logos/cline.svg",
    logoClassName: "dark:invert",
    setupHref: OTHER_CLIENTS,
  },
  {
    name: "OpenCode",
    logo: "/ai-tools-logos/opencode.svg",
    logoClassName: "dark:invert",
    setupHref: OTHER_CLIENTS,
  },
  {
    name: "Goose",
    logo: "/ai-tools-logos/goose.svg",
    logoClassName: "dark:invert",
    setupHref: OTHER_CLIENTS,
  },
  { name: "Amp", logo: "/ai-tools-logos/ampcode.svg", setupHref: OTHER_CLIENTS },
  { name: "Replit", logo: "/ai-tools-logos/replit-color.svg", setupHref: OTHER_CLIENTS },
];
