import { randomUUID } from "node:crypto";
import { db } from "@actorconsole/db";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadDefaultDashboard } from "../../src/lib/default-dashboard.js";
import { loadWorkspaceFinancialReport } from "../../src/lib/financial-report.js";
import { loadWorkspaceEarnings } from "../../src/lib/workspace-earnings.js";

const testUrl = process.env.ACTORCONSOLE_EARNINGS_TEST_DATABASE_URL ?? process.env.E2E_DATABASE_URL;
const enabled =
  testUrl === process.env.DATABASE_URL &&
  /^mysql:\/\/[^/]+@(localhost|127\.0\.0\.1):\d+\/actorconsole_(?:e2e(?:_\w+)?|billing_test)$/.test(testUrl ?? "");

describe.skipIf(!enabled)("Account earnings on isolated MySQL", () => {
  const id = randomUUID();
  const userId = `earnings-${id}`;
  const workspaceId = `earnings-w1-${id}`;
  const emptyId = `earnings-w2-${id}`;
  const session = {
    userId,
    email: `${id}@example.test`,
    businessProfileId: workspaceId,
    plan: "PRO" as const,
  };
  const day = (date: string) => new Date(`${date}T00:00:00.000Z`);
  const from = day("2026-10-06");
  const to = day("2026-10-08");
  const billingMonth = new Date().toISOString().slice(0, 7);

  beforeAll(async () => {
    await db.user.create({
      data: {
        id: userId,
        email: session.email,
        businessProfiles: {
          create: [
            { id: workspaceId, slug: "earnings", name: "Earnings", isDefault: true },
            { id: emptyId, slug: "other", name: "Other" },
          ],
        },
      },
    });
    const actor = await db.actor.create({
      data: {
        userId,
        businessProfileId: workspaceId,
        apifyActorId: id,
        actorName: "earnings",
        username: "test",
      },
    });
    await db.actorInsightSnapshot.createMany({
      data: [
        {
          actorId: actor.id,
          capturedOn: day("2026-10-05"),
          periodStart: day("2026-10-05"),
          capturedAt: day("2026-10-09"),
          totalRuns: 999,
        },
        {
          actorId: actor.id,
          capturedOn: from,
          periodStart: from,
          capturedAt: from,
          totalRuns: 9,
          costUsd: 10,
          revenueUsd: 123,
        },
        // Historical snapshots can carry a time within the day. The latest eligible record wins.
        {
          actorId: actor.id,
          capturedOn: new Date("2026-10-06T12:00:00Z"),
          periodStart: from,
          capturedAt: from,
          totalRuns: 8,
          costUsd: 5,
          revenueUsd: 0,
        },
        {
          actorId: actor.id,
          capturedOn: to,
          periodStart: to,
          capturedAt: to,
          costUsd: 3,
          revenueUsd: 20,
        },
        { actorId: actor.id, capturedOn: day("2026-10-10"), periodStart: to, costUsd: 1000 },
      ],
    });
    await db.usageDaily.createMany({
      data: [
        { actorId: actor.id, date: from, usageCostUsd: 0, runs: 0 },
        { actorId: actor.id, date: day("2026-10-07"), usageCostUsd: 2, runs: 4 },
      ],
    });
    await db.workspaceFinancialCache.create({
      data: {
        businessProfileId: workspaceId,
        syncedAt: to,
        payload: {
          ownerMonetization: {
            month: billingMonth,
            actors: [{ earningsStats: { totalRevenueUsd: 42 } }],
          },
          calendarMonth: { dailyServiceUsage: { "2026-10-08": [{ baseAmountUsd: 5 }] } },
          currentPeriod: {
            usage: { dailyServiceUsages: [{ date: "2026-10-08", totalUsageCreditsUsd: 6 }] },
          },
        },
      },
    });
  });

  afterAll(async () => {
    await db.actor.deleteMany({ where: { userId } });
    await db.user.deleteMany({ where: { id: userId } });
    await db.$disconnect();
  });

  it("matches the detailed report while preserving zero, missing data, account costs and sync time", async () => {
    const [old, earnings, account] = await Promise.all([
      loadWorkspaceFinancialReport({
        session,
        query: (key) => ({ from: "2026-10-06", to: "2026-10-08" })[key as "from" | "to"],
      }),
      loadWorkspaceEarnings({ userId, workspaceId, from, to, billingMonth }),
      loadDefaultDashboard(session, { from: "2026-10-06", to: "2026-10-08" }),
    ]);
    expect([...earnings.daily]).toEqual(
      old.data.revenue.daily.map((row) => [
        row.date,
        {
          revenueUsd: row.revenueCoveredDays ? row.revenueUsd : null,
          costUsd: row.costCoveredDays ? row.costUsd : null,
          runs: row.runs,
        },
      ]),
    );
    expect(earnings.syncedAt).toBe(old.data.meta.syncedAt);
    expect([...earnings.accountCosts]).toEqual([["2026-10-08", 6]]);
    expect(account.workspaces[0]).toMatchObject({
      id: workspaceId,
      partial: true,
      currentBillingRevenueUsd: 42,
    });
    expect(account.workspaces[1]).toMatchObject({
      id: emptyId,
      revenueUsd: null,
      usageCostUsd: null,
    });
    expect(account.summary).toEqual({ revenueUsd: 20, usageCostUsd: 8, earningsUsd: 14, runs: 4 });
    expect(account.daily[0]).toMatchObject({
      date: "2026-10-06",
      revenueUsd: 0,
      usageCostUsd: 0,
      runs: 0,
    });
    expect(account.daily[1]).toMatchObject({
      date: "2026-10-07",
      revenueUsd: null,
      usageCostUsd: 2,
      runs: 4,
    });
  });
});
