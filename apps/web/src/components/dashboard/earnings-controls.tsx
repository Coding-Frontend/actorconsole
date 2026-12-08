"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { DEFAULT_DASHBOARD_PATH } from "@actorconsole/shared/default-dashboard";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-workbench";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function EarningsControls({ from, to }: { from: string; to: string }) {
  const router = useRouter();
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();

  function changeRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const from = String(form.get("from"));
    const to = String(form.get("to"));
    const days = (Date.parse(to) - Date.parse(from)) / 86_400_000;
    if (!Number.isFinite(days) || days < 0 || days >= 370) {
      setError(true);
      return;
    }
    setError(false);
    startTransition(() =>
      router.push(`${DEFAULT_DASHBOARD_PATH}?${new URLSearchParams({ from, to })}`),
    );
  }

  return (
    <>
      <DashboardPageHeader
        context="All workspaces"
        title="Earnings overview"
        description="Earnings, usage, and revenue across your workspaces."
        primaryAction={
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => startTransition(() => router.refresh())}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        }
      />
      <form
        action={DEFAULT_DASHBOARD_PATH}
        onSubmit={changeRange}
        className="flex flex-wrap items-end gap-3"
      >
        <label htmlFor="default-earnings-from" className="grid gap-1.5 text-xs font-medium">
          From
          <Input id="default-earnings-from" type="date" name="from" defaultValue={from} required />
        </label>
        <label htmlFor="default-earnings-to" className="grid gap-1.5 text-xs font-medium">
          To
          <Input id="default-earnings-to" type="date" name="to" defaultValue={to} required />
        </label>
        <Button type="submit" variant="outline" disabled={pending}>
          Apply
        </Button>
        <span className="pb-2 text-xs text-muted-foreground">USD · Daily reporting in UTC</span>
      </form>
      {error && <Alert tone="danger">Choose a date range of 1 to 370 days.</Alert>}
    </>
  );
}
