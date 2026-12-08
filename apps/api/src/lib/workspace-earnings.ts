import { db, Prisma } from "@actorconsole/db";
import {
  getAccountDailyCosts,
  getOwnerMonetization,
  loadFinancialAccountUsage,
} from "./financial-account-usage.js";

const DAY_MS = 86_400_000;

type Aggregate = number | bigint | Prisma.Decimal;
type EarningsRow = {
  date: string | null;
  revenueUsd: number | null;
  costUsd: Aggregate | null;
  runs: Aggregate;
  rowCount: Aggregate;
  revenueCoveredRows: Aggregate;
  costCoveredRows: Aggregate;
  actorsWithRevenue: Aggregate;
};

export async function loadWorkspaceEarnings({
  userId,
  workspaceId,
  from,
  to,
  billingMonth,
}: {
  userId: string;
  workspaceId: string;
  from: Date;
  to: Date;
  billingMonth: string;
}) {
  const toExclusive = new Date(to.getTime() + DAY_MS);
  const actorScope = Prisma.sql`a.userId = ${userId} AND a.businessProfileId = ${workspaceId}`;
  const financialInsight = Prisma.sql`(
    s.totalRuns IS NOT NULL OR s.resultCount IS NOT NULL OR s.activeUsers IS NOT NULL
    OR s.costUsd IS NOT NULL OR s.revenueUsd IS NOT NULL OR s.profitUsd IS NOT NULL
  )`;

  const [rows, [actors], { accountUsage }] = await Promise.all([
    // Revenue comes from insights. A run-usage record overrides snapshot cost and
    // run count for the same Actor and UTC day, including explicitly reported zeroes.
    db.$queryRaw<EarningsRow[]>(Prisma.sql`
      WITH insights AS (
        SELECT s.actorId, DATE(s.capturedOn) AS reportDate, s.costUsd, s.revenueUsd, s.totalRuns,
          ROW_NUMBER() OVER (
            PARTITION BY s.actorId, DATE(s.capturedOn) ORDER BY s.capturedOn DESC
          ) AS recency
        FROM Actor a
        JOIN ActorInsightSnapshot s ON s.actorId = a.id
          AND s.capturedOn >= ${from} AND s.capturedOn < ${toExclusive}
        WHERE ${actorScope} AND ${financialInsight}
      ), sources AS (
        SELECT i.actorId, i.reportDate, i.revenueUsd, i.costUsd AS insightCost, i.totalRuns AS insightRuns,
          NULL AS usageCost, NULL AS usageRuns
        FROM insights i
        WHERE i.recency = 1
        UNION ALL
        SELECT u.actorId, u.date, NULL, NULL, NULL, u.grossUsd, u.runs
        FROM Actor a
        JOIN RevenueDaily u ON u.actorId = a.id AND u.date >= ${from} AND u.date < ${toExclusive}
        WHERE ${actorScope}
      ), ledger AS (
        SELECT actorId, reportDate, MAX(revenueUsd) AS revenueUsd,
          COALESCE(MAX(usageCost), MAX(insightCost)) AS costUsd,
          COALESCE(MAX(usageRuns), MAX(insightRuns), 0) AS runs
        FROM sources GROUP BY actorId, reportDate
      )
      SELECT DATE_FORMAT(reportDate, '%Y-%m-%d') AS date, SUM(revenueUsd) AS revenueUsd,
        SUM(costUsd) AS costUsd, SUM(runs) AS runs, COUNT(*) AS rowCount,
        COUNT(revenueUsd) AS revenueCoveredRows, COUNT(costUsd) AS costCoveredRows,
        COUNT(DISTINCT CASE WHEN revenueUsd IS NOT NULL THEN actorId END) AS actorsWithRevenue
      FROM ledger GROUP BY reportDate WITH ROLLUP
    `),
    db.$queryRaw<
      Array<{ actorCount: Aggregate; failedActorSyncs: Aggregate; latestRunSync: Date | null }>
    >(Prisma.sql`
      SELECT COUNT(*) AS actorCount, MAX(a.lastRunSyncAt) AS latestRunSync,
        COUNT(CASE WHEN BINARY a.insightSyncStatus = 'UNAVAILABLE' OR CHAR_LENGTH(a.insightSyncError) > 0 THEN 1 END) AS failedActorSyncs
      FROM Actor a WHERE ${actorScope}
    `),
    loadFinancialAccountUsage({ userId, businessProfileId: workspaceId }),
  ]);

  const daily = new Map<
    string,
    { revenueUsd: number | null; costUsd: number | null; runs: number }
  >();
  const coverage = rows.find((row) => row.date === null);
  for (const row of rows) {
    if (row.date === null) continue;
    daily.set(row.date, {
      revenueUsd: row.revenueUsd === null ? null : Number(row.revenueUsd),
      costUsd: row.costUsd === null ? null : Number(row.costUsd),
      runs: Number(row.runs),
    });
  }

  const owner = getOwnerMonetization(accountUsage);
  const currentOwnerReport = owner?.month === billingMonth ? owner : null;
  const billingValues = (Array.isArray(currentOwnerReport?.actors) ? currentOwnerReport.actors : [])
    .map((actor) => actor.earningsStats?.totalRevenueUsd)
    .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  const unavailableActors =
    currentOwnerReport && Number(currentOwnerReport.coveredActors ?? 0) > 0
      ? Math.max(0, currentOwnerReport.failedActors ?? 0)
      : Number(actors?.actorCount ?? 0) - Number(coverage?.actorsWithRevenue ?? 0);

  let syncedAt = actors?.latestRunSync?.toISOString() ?? accountUsage?.syncedAt;
  if (syncedAt == null && Number(actors?.actorCount ?? 0) > 0) {
    // Retain the comparison period only for the legacy sync-date fallback.
    const previousFrom = new Date(from.getTime() - (toExclusive.getTime() - from.getTime()));
    const [insightSync] = await db.$queryRaw<Array<{ capturedAt: Date | null }>>(Prisma.sql`
      SELECT MAX(s.capturedAt) AS capturedAt FROM Actor a
      JOIN ActorInsightSnapshot s ON s.actorId = a.id
        AND s.capturedOn >= ${previousFrom} AND s.capturedOn < ${toExclusive}
      WHERE ${actorScope} AND ${financialInsight}
    `);
    syncedAt = insightSync?.capturedAt?.toISOString();
  }

  return {
    daily,
    accountCosts: getAccountDailyCosts(accountUsage),
    billingRevenueUsd: billingValues.length
      ? billingValues.reduce((sum, value) => sum + value, 0)
      : null,
    syncedAt: typeof syncedAt === "string" ? syncedAt : null,
    partial:
      unavailableActors > 0 ||
      Number(actors?.failedActorSyncs ?? 0) > 0 ||
      (coverage !== undefined &&
        (Number(coverage.revenueCoveredRows) < Number(coverage.rowCount) ||
          Number(coverage.costCoveredRows) < Number(coverage.rowCount))),
  };
}
