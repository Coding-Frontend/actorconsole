/** Chrome Web Store listing, set once the extension is published. Empty until then. */
export const CHROME_EXTENSION_STORE_URL = process.env.NEXT_PUBLIC_CHROME_EXTENSION_URL?.trim() || null;

/** The setup guide explains the extension and links to the store listing when it exists. */
export const CHROME_EXTENSION_SETUP_PATH = "/docs/chrome-extension";
