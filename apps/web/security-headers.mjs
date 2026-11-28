/**
 * Response security headers shared by every way the web app is served:
 * `next start` (next.config.ts), the Cloudflare Pages worker
 * (cloudflare-pages.mjs) and the Pages `_headers` file
 * (scripts/package-cloudflare-pages.mjs). Keys are lower-case.
 */

// Enforced now: these directives cannot break normal page behaviour.
const ENFORCED_CSP = ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'"].join("; ");

// Full policy in report-only mode first. Browsers log violations to the console
// without blocking anything; once it is clean, move it to Content-Security-Policy.
const REPORT_ONLY_CSP = [
  "default-src 'self'",
  // Next.js inlines its bootstrap scripts; Firebase Auth and Analytics load from Google.
  "script-src 'self' 'unsafe-inline' https://apis.google.com https://www.googletagmanager.com https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline'",
  // Actor READMEs and avatars come from arbitrary HTTPS hosts.
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "frame-src 'self' https://*.firebaseapp.com https://www.youtube-nocookie.com https://www.youtube.com",
  "form-action 'self' https:",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
].join("; ");

export const SECURITY_HEADERS = {
  "content-security-policy": ENFORCED_CSP,
  "content-security-policy-report-only": REPORT_ONLY_CSP,
  // One year, apex host only. Add includeSubDomains/preload only after confirming
  // every subdomain is served over HTTPS.
  "strict-transport-security": "max-age=31536000",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
};
