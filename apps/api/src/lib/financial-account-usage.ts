import { db } from "@actorconsole/db";
import type { ApifyActorMonetizationItem } from "@actorconsole/apify";
import type { UserSession } from "@actorconsole/shared";
import { CACHE_MISS, cacheGet, cacheSet } from "./cache.js";

export function jsonRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export async function loadFinancialAccountUsage(
  session: Pick<UserSession, "userId" | "businessProfileId">,
) {
  const cacheKey = `workspace:${session.businessProfileId ?? session.userId}:apify-usage:v4`;
  const [cached, persisted] = await Promise.all([
    cacheGet<Record<string, unknown>>(cacheKey),
    session.businessProfileId
      ? db.workspaceFinancialCache.findUnique({
          where: { businessProfileId: session.businessProfileId },
          select: { payload: true },
        })
      : null,
  ]);
  if (cached !== CACHE_MISS) return { accountUsage: cached, stale: false };

  const accountUsage = (persisted?.payload as Record<string, unknown> | undefined) ?? null;
  if (accountUsage) void cacheSet(cacheKey, accountUsage, 24 * 60 * 60).catch(() => undefined);
  return { accountUsage, stale: true };
}

export function getOwnerMonetization(accountUsage: Record<string, unknown> | null) {
  const owner = accountUsage?.ownerMonetization;
  return owner && typeof owner === "object"
    ? (owner as {
        month?: string;
        actors?: ApifyActorMonetizationItem[];
        coveredActors?: number;
        failedActors?: number;
      })
    : null;
}

export function getAccountDailyCosts(accountUsage: Record<string, unknown> | null) {
  const costs = new Map<string, number>();
  const calendar = jsonRecord(jsonRecord(accountUsage?.calendarMonth).dailyServiceUsage);
  for (const [date, rows] of Object.entries(calendar)) {
    if (!Array.isArray(rows)) continue;
    const total = rows.reduce((sum, rawRow) => {
      const row = jsonRecord(rawRow);
      return sum + Number(row.amountAfterVolumeDiscountUsd ?? row.baseAmountUsd ?? 0);
    }, 0);
    costs.set(date.slice(0, 10), total);
  }
  const currentPeriod = jsonRecord(
    jsonRecord(accountUsage?.currentPeriod).usage,
  ).dailyServiceUsages;
  if (Array.isArray(currentPeriod)) {
    for (const rawRow of currentPeriod) {
      const row = jsonRecord(rawRow);
      if (typeof row.date === "string") {
        costs.set(row.date.slice(0, 10), Number(row.totalUsageCreditsUsd ?? 0));
      }
    }
  }
  return costs;
}
