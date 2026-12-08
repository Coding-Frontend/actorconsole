import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELIVER_COOKIE, GET_STATE, IMPORT_APIFY_API_KEY, REGISTER_HANDOFF, UNPAIR } from "../src/messages";

const account = {
  userId: "member", name: "Member", username: null, email: "member@example.test",
  image: null, expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
};
const token = `acx_${"a".repeat(64)}`;
const queryTabs = vi.fn<(query: chrome.tabs.QueryInfo) => Promise<chrome.tabs.Tab[]>>();
const createTab = vi.fn<(options: chrome.tabs.CreateProperties) => Promise<chrome.tabs.Tab>>();
const getTab = vi.fn<(tabId: number) => Promise<chrome.tabs.Tab>>();
let local: Record<string, unknown>;
let session: Record<string, unknown>;
let listener: (message: unknown, sender: chrome.runtime.MessageSender, reply: (value: unknown) => void) => void;

function storage(values: Record<string, unknown>) {
  return {
    get: vi.fn(async (key: string) => ({ [key]: values[key] })),
    set: vi.fn(async (data: Record<string, unknown>) => { Object.assign(values, data); }),
    remove: vi.fn(async (keys: string | string[]) => { for (const key of [keys].flat()) delete values[key]; }),
    setAccessLevel: vi.fn().mockResolvedValue(undefined),
  };
}

function send(message: unknown, sender: chrome.runtime.MessageSender = {}) {
  return new Promise<Record<string, unknown>>((resolve) => {
    listener(message, sender, (value) => resolve(value as Record<string, unknown>));
  });
}

beforeEach(async () => {
  vi.resetModules();
  local = { pairedDevice: { token, account } };
  session = {};
  vi.stubGlobal("chrome", {
    storage: { local: storage(local), session: storage(session) },
    sidePanel: { setPanelBehavior: vi.fn().mockResolvedValue(undefined) },
    runtime: {
      onMessage: { addListener: vi.fn((callback) => { listener = callback; }) },
      sendMessage: vi.fn().mockResolvedValue(undefined),
    },
    tabs: {
      query: queryTabs.mockReset().mockResolvedValue([]),
      create: createTab.mockReset(),
      get: getTab.mockReset(),
      onUpdated: { addListener: vi.fn(), removeListener: vi.fn() },
      onRemoved: { addListener: vi.fn(), removeListener: vi.fn() },
      sendMessage: vi.fn().mockResolvedValue({ ok: true }),
    },
    scripting: { executeScript: vi.fn() },
  });
  await import("../src/background");
});

afterEach(() => vi.unstubAllGlobals());

describe("workspace API key creation", () => {
  const message = { type: IMPORT_APIFY_API_KEY, workspaceId: "workspace", apifyAccountId: "organization123" };
  const consoleUrl = "https://console.apify.com/organization/organization123";
  const apiKey = "apify_api_fixture_workspace_key";
  const ready = { id: 23, status: "complete", url: consoleUrl } as chrome.tabs.Tab;
  const loading = { id: 23, status: "loading", pendingUrl: consoleUrl } as chrome.tabs.Tab;

  beforeEach(() => {
    session.detectedAccount = {
      userId: "apifyUser123", observedAt: new Date().toISOString(),
      selectedAccountId: "organization123", organizations: [{ id: "organization123" }],
      organizationsStatus: "ready",
    };
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (url.endsWith("/me")) return Response.json({ ok: true, data: account });
      if (url.endsWith("/workspaces?apifyUserId=organization123")) {
        return Response.json({ ok: true, data: [{
          id: "workspace", name: "Workspace", connectedAccountId: "organization123", browserSessionConfigured: true,
        }] });
      }
      if (url.endsWith("/workspaces/workspace/apify/api-key")) return Response.json({ ok: true });
      throw new Error(`Unexpected request to ${url}`);
    }));
    vi.mocked(chrome.scripting.executeScript).mockImplementation(async () => [{ frameId: 0, result: { token: apiKey } }]);
  });

  it("opens Console in the background and saves the key on the original click after the tab loads", async () => {
    createTab.mockResolvedValue(loading);
    getTab.mockResolvedValue(loading);
    const result = send(message);
    await vi.waitFor(() => expect(chrome.tabs.onUpdated.addListener).toHaveBeenCalledOnce());
    expect(chrome.tabs.create).toHaveBeenCalledWith({ url: consoleUrl, active: false });
    expect(chrome.scripting.executeScript).not.toHaveBeenCalled();
    const [onUpdated] = vi.mocked(chrome.tabs.onUpdated.addListener).mock.calls[0];
    onUpdated(23, { status: "complete" }, { ...ready, url: "https://example.test/" });
    onUpdated(24, { status: "complete" }, { ...ready, id: 24 });
    onUpdated(23, { status: "complete" }, ready);

    expect(await result).toEqual({ ok: true });
    expect(chrome.tabs.onUpdated.removeListener).toHaveBeenCalledWith(onUpdated);
    expect(chrome.scripting.executeScript).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      target: { tabId: 23 }, world: "MAIN",
      args: ["organization123", "apifyUser123", "ORGANIZATION", "workspace", "Workspace"],
    }));
    expect(fetch).toHaveBeenLastCalledWith("http://localhost:4000/extension-device/workspaces/workspace/apify/api-key",
      expect.objectContaining({
        method: "POST", body: JSON.stringify({ token: apiKey, expectedApifyAccountId: "organization123" }),
      }));
  });

  it("reuses a loaded Console tab on retry after the first tab closes", async () => {
    createTab.mockResolvedValue(loading);
    getTab.mockResolvedValue(loading);
    const result = send(message);
    await vi.waitFor(() => expect(chrome.tabs.onRemoved.addListener).toHaveBeenCalledTimes(2));
    expect(await send(message)).toMatchObject({ ok: false, error: expect.stringContaining("already in progress") });
    const [onRemoved] = vi.mocked(chrome.tabs.onRemoved.addListener).mock.calls[1];
    onRemoved(23, { windowId: 1, isWindowClosing: false });

    expect(await result).toMatchObject({ ok: false, error: expect.stringContaining("Could not load Apify Console") });
    expect(chrome.tabs.onRemoved.removeListener).toHaveBeenCalledWith(onRemoved);
    expect(chrome.scripting.executeScript).not.toHaveBeenCalled();

    queryTabs.mockResolvedValue([ready]);
    getTab.mockResolvedValue(ready);
    expect(await send(message)).toEqual({ ok: true });
    expect(chrome.tabs.create).toHaveBeenCalledOnce();
    expect(chrome.scripting.executeScript).toHaveBeenCalledOnce();
  });
});

describe("extension website connectivity", () => {
  it("verifies the saved pairing and loads workspaces from the direct API", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ ok: true, data: account }))
      .mockResolvedValueOnce(Response.json({ ok: true, data: [{ id: "workspace", name: "Workspace" }] }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await send({ type: GET_STATE });
    expect(result.actorConsoleAccount).toEqual(account);
    expect(result.actorConsoleError).toBeNull();
    expect(result.workspaces).toEqual([{ id: "workspace", name: "Workspace" }]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "http://localhost:4000/extension-device/me",
      "http://localhost:4000/extension-device/workspaces",
    ]);
    expect(local.pairedDevice).toEqual({ token, account });
  });

  it("retains credentials on failure and recovers using the same pairing on retry", async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValueOnce(Response.json({ ok: true, data: account }))
      .mockResolvedValueOnce(Response.json({ ok: true, data: [] }));
    vi.stubGlobal("fetch", fetchMock);
    const failed = await send({ type: GET_STATE });
    expect(failed.actorConsoleAccount).toBeNull();
    expect(failed.pairingStored).toBe(true);
    expect(failed.actorConsoleError).toContain("internet connection");
    expect(local.pairedDevice).toEqual({ token, account });
    const recovered = await send({ type: GET_STATE });
    expect(recovered.actorConsoleAccount).toEqual(account);
    expect(recovered.actorConsoleError).toBeNull();
  });

  it("relays verification failures to the website handoff", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      ok: false, error: { message: "Maintenance in progress" },
    }, { status: 503 })));
    const result = await send({ type: REGISTER_HANDOFF, payload: {
      handoffId: "handoff", challenge: "a".repeat(64),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      workspace: { id: "workspace", name: "Workspace" }, account: null,
    } }, { tab: { id: 1, url: "http://localhost:8080/dashboard/apify" } as chrome.tabs.Tab });
    expect(result).toEqual({ ok: false, error: "Maintenance in progress" });
    expect(local.pairedDevice).toEqual({ token, account });
  });

  it("authorizes a website handoff through the direct API for the detected Apify account", async () => {
    session.detectedAccount = {
      userId: "apifyUser123", observedAt: new Date().toISOString(),
      selectedAccountId: "apifyUser123", organizations: [], organizationsStatus: "ready",
    };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ ok: true, data: account }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    const handoff = {
      handoffId: "handoff", challenge: "a".repeat(64),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      workspace: { id: "workspace", name: "Workspace" }, account: null,
    };
    expect(await send({ type: REGISTER_HANDOFF, payload: handoff }, {
      tab: { id: 1, url: "http://localhost:8080/dashboard/apify" } as chrome.tabs.Tab,
    })).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenLastCalledWith("http://localhost:4000/extension-device/authorize-handoff", expect.objectContaining({
      method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      credentials: "omit", body: JSON.stringify({
        handoffId: handoff.handoffId, challenge: handoff.challenge,
        apifyAccountId: "apifyUser123", apifyAccountType: "PERSONAL",
      }),
    }));
    expect(session.pendingHandoff).toMatchObject({ tabId: 1, account: { id: "apifyUser123", type: "PERSONAL" } });
  });

  it("clears an expired pairing and explains why sign-in is required", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      ok: false, error: { code: "extension_not_paired" },
    }, { status: 401 })));
    const result = await send({ type: GET_STATE });
    expect(result.pairingStored).toBe(false);
    expect(result.actorConsoleError).toContain("expired or was revoked");
    expect(local.pairedDevice).toBeUndefined();
  });

  it("only delivers to the handoff approved in the sidebar", async () => {
    session.detectedAccount = {
      userId: "apifyUser123", observedAt: new Date().toISOString(),
      selectedAccountId: "apifyUser123", organizations: [], organizationsStatus: "ready",
    };
    session.pendingHandoff = {
      handoffId: "current", challenge: "a".repeat(64), tabId: 1,
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      workspace: { id: "workspace", name: "Workspace" }, account: null,
    };
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ ok: true, data: account })));
    const message = {
      type: DELIVER_COOKIE, apifyRt: "synthetic-test-value", expectedApifyUserId: "apifyUser123",
      expectedHandoffId: "current",
    };
    expect(await send(message, { tab: { id: 1 } as chrome.tabs.Tab })).toMatchObject({ ok: false });
    expect(await send({ ...message, expectedHandoffId: "stale" })).toEqual({
      ok: false, error: "The connection request changed. Try connecting again.",
    });
    expect(chrome.tabs.sendMessage).not.toHaveBeenCalled();
    expect(await send(message)).toEqual({ ok: true });
    expect(chrome.tabs.sendMessage).toHaveBeenCalledTimes(1);
    expect(chrome.tabs.sendMessage).toHaveBeenCalledWith(1, {
      type: DELIVER_COOKIE,
      payload: expect.objectContaining({ handoffId: "current", expectedApifyUserId: "apifyUser123" }),
    });
  });

  it("revokes the device using the direct API on sign-out", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await send({ type: UNPAIR })).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:4000/extension-device/me", expect.objectContaining({
      method: "DELETE", headers: { authorization: `Bearer ${token}` }, credentials: "omit",
    }));
    expect(local.pairedDevice).toBeUndefined();
  });
});
