export async function navigateActiveTab(url: string): Promise<boolean> {
  const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const activeTab = tabs.find((tab) => typeof tab.id === "number");
  if (typeof activeTab?.id !== "number") return false;
  await chrome.tabs.update(activeTab.id, { url });
  return true;
}

export async function openApifyConsoleForApiKey(url: string): Promise<number | null> {
  const consoleOrigin = "https://console.apify.com/";
  const tabs = await chrome.tabs.query({ url: `${consoleOrigin}*`, discarded: false });
  const existing = tabs.find((tab) => tab.active && typeof tab.id === "number") ??
    tabs.find((tab) => typeof tab.id === "number");
  // Keep the sidebar and the user's current page in view while Console opens.
  const tab = existing ?? await chrome.tabs.create({ url, active: false });
  const tabId = tab.id;
  if (typeof tabId !== "number") return null;

  function isReady(candidate: chrome.tabs.Tab) {
    return candidate.status === "complete" && !candidate.pendingUrl &&
      candidate.url?.startsWith(consoleOrigin);
  }

  return new Promise((resolve) => {
    const onUpdated: Parameters<typeof chrome.tabs.onUpdated.addListener>[0] = (id, _, updated) => {
      if (id === tabId && isReady(updated)) finish(tabId);
    };
    const onRemoved = (id: number) => {
      if (id === tabId) finish(null);
    };
    const timeout = setTimeout(() => finish(null), 15_000);
    function finish(result: number | null) {
      clearTimeout(timeout);
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      resolve(result);
    }
    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);
    // The tab may have finished loading before the listeners were installed.
    void chrome.tabs.get(tabId).then((current) => {
      if (isReady(current)) finish(tabId);
    }, () => finish(null));
  });
}
