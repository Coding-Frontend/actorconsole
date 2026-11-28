# Self hosted deployment

Use your own server, MySQL/MariaDB database, provider accounts and domains. Next.js, API, worker, MCP and Redis run with Compose on the VPS. MySQL/MariaDB remains on the database host configured in the private server environment.

## Production environment

Copy `.env.vps.example` to private server-side `.env.production` (`chmod 600` on Linux). Configure database/Redis URLs, `AUTH_URL`, `CORS_ORIGINS`, `SUPPORT_EMAIL`, provider credentials and independent random `AUTH_SECRET`, `ADMIN_API_KEY`, `APP_ENCRYPTION_KEY`. Generate each separately with `openssl rand -hex 32`. Preserve an existing encryption key when moving configuration.

Set `MCP_API_BASE_URL` to your public HTTPS API origin. Hosted MCP uses each caller's workspace credential. Keep database/Redis private. Compose publishes API/MCP on loopback; configure HTTPS, DNS and reverse proxy yourself. Nginx files in `.deploy/` use example domains.

Set `TRUSTED_PROXY_IPS` before deploying. With the supplied Compose network and
host nginx ingress, verify the bridge gateway `10.250.240.1` and the pinned
Next.js address `10.250.240.10`, then set
`TRUSTED_PROXY_IPS=10.250.240.1,10.250.240.10` in `shared/.env.production`.
The web address is fixed so recreating containers cannot invalidate proxy trust.
If you change the subnet or ingress topology, update and verify these peers as
described in [the client IP contract](docs/CLIENT_IP_TRUST.md). Keep the required
setting; a blank value intentionally blocks deployment and production startup.

```bash
docker compose --env-file .env.production -f docker-compose.vps.yml build
docker compose --env-file .env.production -f docker-compose.vps.yml run --rm api node_modules/.bin/prisma migrate deploy --schema packages/db/prisma/schema.prisma
docker compose --env-file .env.production -f docker-compose.vps.yml run --rm api node_modules/.bin/tsx scripts/seed-policies.ts
docker compose --env-file .env.production -f docker-compose.vps.yml up -d
```

Review draft policies before publishing in Admin. Preserve database, Redis and logo asset volumes across releases.

## VPS Next.js frontend

Next.js serves the public catalog and its assets through the website hostname.

Redis is optional at the application level. Set `REDIS_ENABLED=false` for both
API and worker to use the database queue, after running the database migration.
The default Compose deployment still provisions Redis; this flag prevents all
application connections to it. For installations without Docker, omit the Redis
service entirely. See the README's Redis section for cron processing and safe
backend changes. Keep `REDIS_ENABLED=true` with `REDIS_URL` for BullMQ mode.

The `web` service starts with the backend stack and listens on loopback port 4202 by default. It uses the standalone Next.js image as a non-root user. Only public browser configuration enters the build; runtime API calls use `WEB_API_BASE_URL=http://api:4000`. Backend database, encryption, mail and provider secrets are not passed to the web container.

Use `.deploy/nginx-web.conf` as a bootstrap template, retain existing TLS certificate settings, and proxy the web hostname to `127.0.0.1:4202`. Verify `/api/health` and the backend `/health/ready` before changing DNS.

## Optional Chrome extension

For the extension, copy `.env.extension.example` to `apps/chrome-extension/.env.local`, set origins and run `pnpm --filter @actorconsole/chrome-extension build`. JavaScript and manifest permissions follow those settings. Publish your own binary/listing and configure `NEXT_PUBLIC_CHROME_EXTENSION_URL` if needed.

Until `NEXT_PUBLIC_CHROME_EXTENSION_URL` is set, every install button on the website links to the setup guide at `/docs/chrome-extension`, and that guide says the store listing is not available yet.

### Publish to the Chrome Web Store

1. Deploy the API and web changes the extension version depends on first (see the extension README).
2. Set the production origins in `apps/chrome-extension/.env.local`. For actorconsole.com:

   ```dotenv
   ACTORCONSOLE_EXTENSION_WEB_ORIGIN=https://actorconsole.com
   ACTORCONSOLE_EXTENSION_API_ORIGIN=https://api.actorconsole.com
   ```

3. Raise `version` in both `apps/chrome-extension/static/manifest.json` and `apps/chrome-extension/package.json`. The store rejects an upload whose version is not higher than the published one.
4. Run `NODE_ENV=production pnpm --filter @actorconsole/chrome-extension package:store`. Check that `dist/manifest.json` lists only the production origins (no `localhost`), then load `dist/` unpacked in Chrome and sign in once against production.
5. In the Chrome Web Store Developer Dashboard, upload `apps/chrome-extension/dist/actorconsole-chrome-extension.zip`. Fill in the privacy practices from `apps/chrome-extension/WEB_STORE_DISCLOSURE.md` and use `https://actorconsole.com/chrome-extension/privacy` as the privacy policy URL. Explain the `cookies` permission as optional and requested only while connecting a workspace. Unlisted visibility is enough for users who arrive from the website.
6. After approval, copy the listing URL (`https://chromewebstore.google.com/detail/...`) into the GitHub repository variable `NEXT_PUBLIC_CHROME_EXTENSION_URL` (and `.env.vps` for manual builds), then redeploy the website. The value is built into the page, so a redeploy is required.
7. In **Admin → Feature flags**, make sure `apify_chrome_extension` is enabled for the users who should connect with the extension. When it is off, the API rejects extension connections and the dashboard hides **Connect with extension**.
8. Check that the install buttons on `/docs/chrome-extension`, `/features` and the dashboard's Apify connection page open the listing.

For later updates, repeat steps 3–5 with the same listing. The website variable does not change.

## Optional automation

CI uses synthetic credentials. Container publication is opt-in through `ENABLE_CONTAINER_RELEASES=true` or manual dispatch.

Every push to `main`, including a merged pull request, triggers CI. **Deploy VPS** starts after CI passes and waits for the **Secret scan** for the same commit. It rechecks that the commit is still on the tip of `main` before transferring the release. Manual dispatch accepts only a commit on `main` with successful CI and secret scanning.

Create a GitHub `production` environment restricted to the `main` branch. Set repository variable `ENABLE_VPS_CD=true`, variables `VPS_HOST`, `VPS_USER`, and protected environment secrets `VPS_SSH_PRIVATE_KEY`, `VPS_SSH_KNOWN_HOSTS`. Use a dedicated SSH key restricted to the forced command `.deploy/actorconsole-deploy`. Never put the server's general SSH key in GitHub.

Install `.deploy/actorconsole-deploy` as `/usr/local/sbin/actorconsole-deploy` and `.deploy/verify-vps-bundle.py` as `/usr/local/lib/actorconsole/verify-vps-bundle.py`, owned by root with mode `700`. Review updates to these trusted entry points separately from application releases. Restrict the key in `authorized_keys` with `restrict,command="/usr/local/sbin/actorconsole-deploy"`.

Set these public production environment variables for the image build: `NEXT_PUBLIC_SITE_URL` and the `NEXT_PUBLIC_FIREBASE_*` values from your own installation. `NEXT_PUBLIC_CHROME_EXTENSION_URL` is optional. Set `VERIFY_PUBLIC_WEB=true` after the hostname points to this VPS. The deployment will verify the public revision at `/api/health` and check API readiness at `/api/health/ready`.

Images for API, worker, MCP and Next.js are built in GitHub Actions. The release contains source plus a compressed image archive, a full revision, SHA-256 checksums and image revision labels. The forced-command receiver validates the bundle, requires at least 4 GiB free space, loads the prebuilt images, backs up the database, applies migrations, starts the services and verifies API/web readiness. It does not build images on the VPS. The previous application's images are retained for rollback; other projects and data volumes are untouched.

Keep backend secrets in `shared/.env.production`. Preserve `APP_ENCRYPTION_KEY` and existing database credentials. The receiver switches `current` only after the running web revision matches the release. Application rollback does not undo database migrations; restoring a database is a separate, explicitly reviewed maintenance operation.

Use the [runbook](docs/RUNBOOK.md) to check login, queues, public pages and scoped workspace requests after release. Keep the previous frontend available until the VPS origin and DNS cutover are verified.
