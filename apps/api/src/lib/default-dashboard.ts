import { db } from "@actorconsole/db";
import type { UserSession } from "@actorconsole/shared";
import {
  DEFAULT_EARNINGS_DAYS,
  type DefaultDashboardPayload,
  type EarningsSummary,
} from "@actorconsole/shared/default-dashboard";
import { AppError } from "../middleware/error.js";
import { dateQuery } from "./query.js";
import { loadWorkspaceEarnings } from "./workspace-earnings.js";

type WorkspaceReport = Awaited<ReturnType<typeof loadWorkspaceEarnings>>;
const DAY_MS = 86_400_000;

function sumKnown(values: Array<number | null>): number | null {
  const known = values.filter((value): value is number => value !== null);
  return known.length ? known.reduce((sum, value) => sum + value, 0) : null;
}

function total(rows: EarningsSummary[]): EarningsSummary {
  const revenueUsd = sumKnown(rows.map((row) => row.revenueUsd));
  const usageCostUsd = sumKnown(rows.map((row) => row.usageCostUsd));
  return {
    revenueUsd,
    usageCostUsd,
    earningsUsd: sumKnown(rows.map((row) => row.earningsUsd)),
    runs: rows.reduce((sum, row) => sum + row.runs, 0),
  };
}

export async function loadDefaultDashboard(
  session: UserSession,
  params: { from?: string; to?: string },
): Promise<DefaultDashboardPayload> {
  // An API key remains bound to its workspace even when the owner has several.
  if (session.authMethod === "api-key")
    throw new AppError(
      "interactive_session_required",
      "Use an account session to view All Workspaces",
      403,
    );

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const from =
    dateQuery(params.from, "from") ??
    new Date(today.getTime() - (DEFAULT_EARNINGS_DAYS - 1) * DAY_MS);
  const to = dateQuery(params.to, "to") ?? today;
  if (from > to || (to.getTime() - from.getTime()) / DAY_MS >= 370)
    throw new AppError("invalid_query", "Choose a date range of 1 to 370 days", 400);
  const fromKey = from.toISOString().slice(0, 10);
  const toKey = to.toISOString().slice(0, 10);
  const billingMonth = today.toISOString().slice(0, 7);
  const profiles = await db.businessProfile.findMany({
    where: { userId: session.userId },
    select: { id: true, name: true },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });
  if (profiles.length < 2)
    throw new AppError(
      "default_unavailable",
      "All Workspaces is available when you have multiple workspaces",
      409,
    );

  const reports = new Map<string, WorkspaceReport | null>();
  // Keep database concurrency bounded without ever changing the caller's active workspace.
  for (let index = 0; index < profiles.length; index += 4) {
    const batch = profiles.slice(index, index + 4);
    const results = await Promise.allSettled(
      batch.map((profile) =>
        loadWorkspaceEarnings({
          userId: session.userId,
          workspaceId: profile.id,
          from,
          to,
          billingMonth,
        }),
      ),
    );
    results.forEach((result, offset) => {
      reports.set(batch[offset]!.id, result.status === "fulfilled" ? result.value : null);
    });
  }
  if ([...reports.values()].every((report) => report === null))
    throw new AppError(
      "financial_data_unavailable",
      "Could not load workspace earnings. Try again.",
      503,
    );

  const dates: string[] = [];
  for (let day = from.getTime(); day <= to.getTime(); day += DAY_MS)
    dates.push(new Date(day).toISOString().slice(0, 10));
  const dailyByWorkspace = new Map<string, Map<string, EarningsSummary>>();
  const workspaces = profiles.map((profile) => {
    const report = reports.get(profile.id);
    const days = new Map<string, EarningsSummary>();
    for (const date of dates) {
      const row = report?.daily.get(date);
      const revenueUsd = row?.revenueUsd ?? null;
      const usageCostUsd = report?.accountCosts.get(date) ?? row?.costUsd ?? null;
      days.set(date, {
        revenueUsd,
        usageCostUsd,
        earningsUsd:
          revenueUsd !== null && usageCostUsd !== null ? revenueUsd - usageCostUsd : null,
        runs: row?.runs ?? 0,
      });
    }
    dailyByWorkspace.set(profile.id, days);
    const summary = total([...days.values()]);
    return {
      id: profile.id,
      name: profile.name,
      ...summary,
      currentBillingRevenueUsd: report?.billingRevenueUsd ?? null,
      syncedAt: report?.syncedAt ?? null,
      revenueAvailable: summary.revenueUsd !== null,
      usageAvailable: summary.usageCostUsd !== null,
      partial:
        !report || report.partial || summary.revenueUsd === null || summary.usageCostUsd === null,
    };
  });
  const daily = dates.map((date) => {
    const rows = [...dailyByWorkspace.values()].map((days) => days.get(date)!);
    return {
      date,
      ...total(rows),
      workspacesCovered: rows.filter((row) => row.revenueUsd !== null || row.usageCostUsd !== null)
        .length,
    };
  });
  return {
    from: fromKey,
    to: toKey,
    timeZone: "UTC",
    billingMonth,
    currentBillingRevenueUsd: sumKnown(
      workspaces.map((workspace) => workspace.currentBillingRevenueUsd),
    ),
    billingWorkspacesCovered: workspaces.filter(
      (workspace) => workspace.currentBillingRevenueUsd !== null,
    ).length,
    summary: total(workspaces),
    daily,
    workspaces,
    partial: workspaces.some((workspace) => workspace.partial),
  };
}
