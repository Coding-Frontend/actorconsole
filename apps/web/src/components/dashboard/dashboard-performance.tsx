"use client";

import { useEffect, useRef } from "react";
import {
  DASHBOARD_TIMING_MAX_MS,
  dashboardTimingRoutes,
  type dashboardTimingStages,
  type dashboardWorkspaceSizeBuckets,
} from "@actorconsole/shared/dashboard-performance";

const trackedRoutes = new Set<string>(dashboardTimingRoutes);
const dataRoutes = new Set([
  "/dashboard/default",
  "/dashboard/default/publishing",
  "/dashboard/actors",
]);
type Stage = (typeof dashboardTimingStages)[number];
type WorkspaceSize = (typeof dashboardWorkspaceSizeBuckets)[number];

export function DashboardPerformance({ pathname }: { pathname: string }) {
  const sidebarNavigation = useRef<{ pathname: string; started: number }>(null);
  const directReported = useRef(false);

  useEffect(() => {
    function startSidebarNavigation(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("[data-dashboard-navigation] a[href]")
          : null;
      if (!link || (link.target && link.target !== "_self") || link.origin !== location.origin)
        return;
      if (link.pathname === location.pathname || !trackedRoutes.has(link.pathname)) return;
      sidebarNavigation.current = { pathname: link.pathname, started: performance.now() };
    }
    document.addEventListener("click", startSidebarNavigation, true);
    return () => document.removeEventListener("click", startSidebarNavigation, true);
  }, []);

  useEffect(() => {
    if (!trackedRoutes.has(pathname) || document.visibilityState !== "visible") return;
    const linked = sidebarNavigation.current;
    sidebarNavigation.current = null;
    const navigation = performance.getEntriesByType("navigation")[0];
    const mode =
      linked?.pathname === pathname
        ? "sidebar"
        : !directReported.current && navigation && new URL(navigation.name).pathname === pathname
          ? "direct"
          : null;
    directReported.current = true;
    if (!mode) return;

    const started = mode === "sidebar" ? linked!.started : 0;
    const seen = new Set<Stage>();
    let frame = 0;
    let timer = 0;
    const shell = document.querySelector("[data-dashboard-shell]");
    if (!shell) return;
    const observer = new MutationObserver(schedule);

    function stop() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    }

    function sample() {
      frame = 0;
      const elapsed = Math.round(performance.now() - started);
      if (
        elapsed > DASHBOARD_TIMING_MAX_MS ||
        document.visibilityState !== "visible" ||
        location.pathname !== pathname
      ) {
        stop();
        return;
      }
      const samples: Array<{ stage: Stage; ms: number; workspaces?: WorkspaceSize }> = [];
      function record(stage: Stage, element?: Element | null, workspaces?: WorkspaceSize) {
        if (!element?.getClientRects().length || seen.has(stage)) return;
        seen.add(stage);
        samples.push({ stage, ms: elapsed, workspaces });
      }
      if (mode === "direct") record("shell", shell);
      record("heading", shell!.querySelector("main h1, main h2"));
      const data = shell!.querySelector<HTMLElement>("main [data-dashboard-data]");
      const workspaceCount = Number(data?.dataset.workspaceCount);
      record("data", data, workspaceCount >= 6 ? "6+" : workspaceCount >= 2 ? "2-5" : undefined);
      if (samples.length) {
        void fetch("/api/account/dashboard-timing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ route: pathname, mode, samples }),
          keepalive: true,
        }).catch(() => undefined);
      }
      if (seen.has("heading") && (seen.has("data") || !dataRoutes.has(pathname))) stop();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(sample);
    }

    observer.observe(shell, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-dashboard-data", "hidden"],
    });
    timer = window.setTimeout(stop, DASHBOARD_TIMING_MAX_MS);
    schedule();
    return stop;
  }, [pathname]);

  return null;
}
