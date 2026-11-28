import { ExternalLink, Info } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { CHROME_EXTENSION_SETUP_PATH, CHROME_EXTENSION_STORE_URL } from "@/lib/chrome-extension";
import { cn } from "@/lib/utils";

/**
 * Installs the extension from the Chrome Web Store once the listing URL is configured.
 * Until then, `setup` links to the setup guide and `notice` (used on that guide) says
 * the listing is not available yet, so no button points back to the page it is on.
 */
export function ChromeExtensionLink({
  className,
  variant = "outline",
  size = "sm",
  fallback = "setup",
}: Pick<ButtonProps, "className" | "variant" | "size"> & { fallback?: "setup" | "notice" }) {
  if (CHROME_EXTENSION_STORE_URL) {
    return (
      <Button asChild variant={variant} size={size} className={className}>
        <a href={CHROME_EXTENSION_STORE_URL} target="_blank" rel="noopener noreferrer">
          Install Chrome extension
          <ExternalLink aria-hidden="true" />
        </a>
      </Button>
    );
  }

  if (fallback === "notice") {
    return (
      <p className={cn("text-muted-foreground flex items-start gap-2 text-xs leading-5", className)}>
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        The Chrome Web Store listing is not available yet. You can connect your API key without
        the extension and add Console access manually.
      </p>
    );
  }

  return (
    <Button asChild variant={variant} size={size} className={className}>
      <a href={CHROME_EXTENSION_SETUP_PATH} target="_blank" rel="noopener noreferrer">
        Chrome extension setup
        <ExternalLink aria-hidden="true" />
      </a>
    </Button>
  );
}
