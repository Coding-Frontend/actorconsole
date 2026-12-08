import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const browser = await chromium.launch({ headless: true });
const errors = [];

async function fixture(width = 400) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const actor = {
      userId: "sample-user", name: "Sample ActorConsole User", username: "actor-builder",
      email: "sample@example.com", image: null, expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
    };
    window.__sidebarFixture = { actor, verified: true, stored: true, apify: null, workspaces: [], pending: null, result: null, cookieAllowed: true, cookieRequests: 0, removedCookiePermission: false, deferNextState: false, releaseState: null, logoutError: null, verificationError: null, messages: [], onMessage: null };
    window.chrome = {
      runtime: {
        sendMessage: async (message) => {
          const state = window.__sidebarFixture;
          state.messages.push(message);
          if (message.type === "UNPAIR") {
            if (state.logoutError) return { ok: false, error: state.logoutError };
            state.verified = false;
            state.stored = false;
            return { ok: true };
          }
          const response = {
            ok: true, pending: state.pending, result: state.result, account: state.apify, cachedAccount: null,
            actorConsoleAccount: state.verified ? state.actor : null,
            actorConsoleError: state.verificationError,
            storedActorConsoleAccount: state.stored ? state.actor : null,
            pairingStored: state.stored, workspaces: state.workspaces, workspaceError: null,
          };
          if (message.type === "GET_STATE" && state.deferNextState) {
            state.deferNextState = false;
            return new Promise((resolve) => { state.releaseState = () => resolve(response); });
          }
          return response;
        },
        onMessage: { addListener: (handler) => { window.__sidebarFixture.onMessage = handler; } },
      },
      storage: {
        local: { get: async () => ({}), set: async () => {} },
        session: { get: async () => ({}), set: async () => {}, remove: async () => {} },
      },
      tabs: { query: async () => [], create: async () => {}, update: async () => {} },
      permissions: {
        request: async () => {
          const state = window.__sidebarFixture;
          state.cookieRequests++;
          state.removedCookiePermission = false;
          return state.cookieAllowed;
        },
        remove: async () => { window.__sidebarFixture.removedCookiePermission = true; return true; },
      },
      cookies: { getAll: async () => [{ name: "ApifyRT", value: "fixture-refresh-cookie", domain: ".apify.com", path: "/", secure: true, httpOnly: true, session: true }] },
    };
  });
  await page.route("https://actorconsole.com/**", async (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (!/^(sidepanel\.(html|css|js)|react-flow\.css|icon-(96|192)\.png)$/.test(name)) {
      await route.abort(); return;
    }
    const type = name.endsWith(".html") ? "text/html" : name.endsWith(".css") ? "text/css" : name.endsWith(".js") ? "text/javascript" : "image/png";
    await route.fulfill({ contentType: type, body: await readFile(join(distDir, name)) });
  });
  await page.goto("https://actorconsole.com/sidepanel.html");
  await page.locator("#actorconsole-name").waitFor({ state: "visible" });
  return page;
}

async function refresh(page) {
  await page.evaluate(() => window.__sidebarFixture.onMessage({ type: "PAIR_CHANGED" }));
}

async function assertVisibleAccount(page) {
  for (const id of ["actorconsole-name", "actorconsole-email", "unpair-actorconsole"]) {
    if (!(await page.locator(`#${id}`).isVisible())) throw new Error(`${id} is hidden in the current view`);
  }
  const account = await page.locator(".account-session").boundingBox();
  if (!account || account.y + account.height > 350) throw new Error("Account controls are below the initial viewport");
}

try {
  for (const width of [320, 400, 676]) {
    const page = await fixture(width);
    await assertVisibleAccount(page);
    if ((await page.locator(".account-details").getAttribute("open")) !== null) throw new Error("Apify details were opened to expose the ActorConsole account");
    await page.locator(".domains summary").click();
    if ((await page.locator("#cookie-status").textContent()) !== "Not checked") throw new Error("Cookie status claims an unrequested check");
    if ((await page.locator("#backend-status").textContent()) !== "Not detected") throw new Error("Missing session status is misleading");
    const rows = await page.locator(".domain-row").evaluateAll((elements) => elements.map((row) => {
      const label = row.querySelector("strong").getBoundingClientRect();
      const status = row.querySelector("dd").getBoundingClientRect();
      return { labelY: label.y, statusY: status.y, right: status.right };
    }));
    if (rows.some((row) => Math.abs(row.labelY - row.statusY) > 2) || rows.some((row) => Math.abs(row.right - rows[0].right) > 1)) throw new Error("Diagnostic label and status columns are misaligned");
    if (process.env.EXTENSION_VISUAL_DIR) {
      await mkdir(process.env.EXTENSION_VISUAL_DIR, { recursive: true });
      await page.screenshot({ path: join(process.env.EXTENSION_VISUAL_DIR, `sidebar-account-${width}.png`), fullPage: true });
    }
    await page.locator("#view-graph").click();
    await assertVisibleAccount(page);
    if (width === 400 && process.env.EXTENSION_VISUAL_DIR) await page.screenshot({ path: join(process.env.EXTENSION_VISUAL_DIR, "sidebar-account-map.png"), fullPage: true });
    await page.locator("#unpair-actorconsole").click();
    await page.locator("#welcome-screen").waitFor({ state: "visible" });
    const loggedOut = await page.evaluate(() => !window.__sidebarFixture.stored && window.__sidebarFixture.messages.some((message) => message.type === "UNPAIR"));
    if (!loggedOut || !(await page.locator("#pair-actorconsole").isVisible())) throw new Error("Signing out did not return to sign-in");
    await page.close();
  }

  for (const mode of ["box", "graph"]) {
    const page = await fixture(320);
    await page.evaluate(() => {
      const state = window.__sidebarFixture;
      state.apify = {
        userId: "apifyUser123", selectedAccountId: "apifyUser123", username: "apify-user",
        displayName: "Apify User", organizations: [], organizationsStatus: "ready",
        observedAt: new Date().toISOString(), sourceOrigin: "console", viewedUserId: null, selectionManual: false,
      };
      state.workspaces = [{
        id: "workspace-1", name: "Primary workspace", isDefault: true, connection: "AVAILABLE",
        apifyUsername: null, connectedAccountId: null, apiKeyConfigured: false, apiTokenStatus: "MISSING",
        uiTokenConfigured: false, uiTokenStatus: "MISSING", browserSessionConfigured: false,
        browserSessionStatus: "MISSING", lastValidatedAt: null,
      }];
      state.onMessage({ type: "PAIR_CHANGED" });
    });
    await page.locator("#workspaces-list .workspace-manage").first().waitFor({ state: "visible" });
    const connect = page.locator("#box-connect-action");
    const register = (workspaceId = "workspace-1", handoffId = "handoff-1") =>
      page.evaluate(({ workspaceId, handoffId }) => {
        const state = window.__sidebarFixture;
        state.pending = {
          handoffId, expiresAt: new Date(Date.now() + 300_000).toISOString(),
          workspace: { id: workspaceId, name: "Primary workspace" },
          account: { id: "apifyUser123", type: "PERSONAL" },
        };
        state.onMessage({ type: "REGISTER_HANDOFF" });
      }, { workspaceId, handoffId });
    if (mode === "graph") {
      await page.locator("#view-graph").click();
      await page.locator(".react-flow__controls-fitview").click();
      const workspaceDot = page.locator(".flow-node--workspace .react-flow__handle.source.connectable");
      const accountDot = page.locator(".flow-node--account .react-flow__handle.target.connectable");
      for (const [from, to] of [[workspaceDot, accountDot], [accountDot, workspaceDot]]) {
        const start = await from.boundingBox();
        const end = await to.boundingBox();
        if (!start || !end) throw new Error("The graph connection dots are unavailable.");
        await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
        await page.mouse.down();
        await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 12 });
        await page.locator(".react-flow__connection-path").waitFor({ state: "visible" });
        await page.mouse.up();
        await connect.waitFor({ state: "visible" });
        if ((await page.locator("#box-connection-workspace").textContent()) !== "Primary workspace" ||
            (await page.locator("#box-connection-account").textContent()) !== "Apify User") {
          throw new Error("Dragging between the graph dots did not review the selected pair.");
        }
        await page.locator("#close-connection-dialog").click();
      }
      // A website request can show the existing connection dialog, but cannot
      // request permission or read cookies before the sidebar click.
      await register();
    } else {
      await page.locator("#workspaces-list .workspace-manage").first().click();
      await page.locator("#target-list button").first().click();
    }
    await connect.waitFor({ state: "visible" });
    if (await page.locator("#connect").count()) throw new Error("The separate approval button is still present");
    if (await page.evaluate(() => window.__sidebarFixture.cookieRequests)) throw new Error("Cookie access was requested without a click");
    await page.evaluate(() => { window.__sidebarFixture.cookieAllowed = false; });
    await connect.click();
    await page.locator("#dialog-feedback").getByText("Cookie access was not approved.").waitFor({ state: "visible" });
    if (!(await connect.isEnabled())) throw new Error("Denied cookie permission prevented retry");
    await page.evaluate(() => { window.__sidebarFixture.cookieAllowed = true; });
    await connect.click();
    if (mode === "box") {
      await page.waitForFunction(() => window.__sidebarFixture.messages.some((m) => m.type === "OPEN_ACTORCONSOLE"));
      await register("workspace-other", "different-handoff");
      await page.locator("#workspace").waitFor({ state: "visible" });
      if (await page.evaluate(() => window.__sidebarFixture.messages.some((m) => m.type === "DELIVER_COOKIE"))) {
        throw new Error("Preapproved cookie access was reused for another workspace");
      }
      // Hold an older snapshot while the matching handoff registers.
      await page.evaluate(() => {
        const state = window.__sidebarFixture;
        state.deferNextState = true;
        state.onMessage({ type: "PAIR_CHANGED" });
      });
      await page.waitForFunction(() => Boolean(window.__sidebarFixture.releaseState));
      await register();
    }
    await page.getByText("Validating session", { exact: true }).waitFor({ state: "visible" });
    if (mode === "box") {
      await page.evaluate(() => window.__sidebarFixture.releaseState());
    }
    await page.waitForFunction(() => {
      const state = window.__sidebarFixture;
      const deliveries = state.messages.filter((message) => message.type === "DELIVER_COOKIE");
      return state.removedCookiePermission && deliveries.length === 1 &&
        deliveries[0].expectedHandoffId === "handoff-1" &&
        deliveries[0].expectedApifyUserId === "apifyUser123" &&
        deliveries[0].apifyRt === "fixture-refresh-cookie";
    });
    await page.evaluate(() => {
      const state = window.__sidebarFixture;
      state.pending = null;
      state.result = { handoffId: "handoff-1", ok: true, message: "Console credential replaced" };
      state.onMessage({ type: "ACTORCONSOLE_APIFY_HANDOFF_RESULT", payload: state.result });
    });
    await page.getByText("Console credential replaced", { exact: true }).waitFor({ state: "visible" });
    if (await connect.isVisible()) throw new Error("Connect remained visible after completion");
    await page.close();
  }

  const page = await fixture();
  await page.evaluate(() => {
    window.__sidebarFixture.actor = { ...window.__sidebarFixture.actor, username: null, name: "A long account name that needs to wrap inside a narrow Chrome sidebar", email: "a-long-sample-email-address-for-layout-testing@example.com" };
  });
  await refresh(page);
  await page.waitForFunction(() => document.getElementById("actorconsole-username").hidden);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error("Account text overflows the sidebar");
  await page.evaluate(() => { window.__sidebarFixture.logoutError = "Could not revoke this sign-in. Try again."; });
  await page.locator("#unpair-actorconsole").click();
  await page.getByText("Could not revoke this sign-in. Try again.", { exact: true }).waitFor({ state: "visible" });
  await assertVisibleAccount(page);
  await page.evaluate(() => {
    window.__sidebarFixture.verified = false;
    window.__sidebarFixture.verificationError = "Could not reach ActorConsole. Check your internet connection and retry.";
  });
  await refresh(page);
  await page.locator("#welcome-saved-account").waitFor({ state: "visible" });
  if (!(await page.locator("#welcome-unpair").isVisible())) throw new Error("Unverified saved sign-in has no sign-out action");
  await page.getByText("Could not reach ActorConsole. Check your internet connection and retry.", { exact: true }).waitFor({ state: "visible" });
  await page.locator("#pair-actorconsole").click();
  await page.getByText("Could not reach ActorConsole. Check your internet connection and retry.", { exact: true }).waitFor({ state: "visible" });
  await page.evaluate(() => {
    window.__sidebarFixture.verified = true;
    window.__sidebarFixture.verificationError = null;
  });
  await page.locator("#pair-actorconsole").click();
  await page.locator("#connector-app").waitFor({ state: "visible" });
  const retriedWithoutRePairing = await page.evaluate(() => window.__sidebarFixture.stored && !window.__sidebarFixture.messages.some((message) => message.type === "PAIR_BEGIN"));
  if (!retriedWithoutRePairing) throw new Error("Retry replaced the existing pairing");
  await page.evaluate(() => { window.__sidebarFixture.verified = false; });
  await refresh(page);
  await page.locator("#welcome-screen").waitFor({ state: "visible" });
  await page.evaluate(() => { window.__sidebarFixture.logoutError = null; });
  await page.locator("#welcome-unpair").click();
  await page.waitForFunction(() => document.getElementById("welcome-saved-account").hidden);
  if (errors.length) throw new Error(errors.join("\n"));
  process.stdout.write("Sidebar account, dragging graph links, automatic handoff after Connect, permission denial and retry, stale snapshot recovery, completion, diagnostics, and sign-out passed.\n");
} finally {
  await browser.close();
}
