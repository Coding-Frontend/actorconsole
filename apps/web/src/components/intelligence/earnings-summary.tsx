import Link from "next/link";
import { EARNINGS_POLICY, type ActorEarnings } from "@actorconsole/shared/actor-earnings";
import { COMPARISON_EARNINGS_DOC } from "@/components/comparison/comparison-paths";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});
const preciseMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 6,
});
const compactMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function earningsMoney(value: number | null | undefined, compact = false) {
  if (value == null) return "Unavailable";
  if (value >= (compact ? 1000 : 10000)) return compactMoney.format(value);
  return (value > 0 && value < 0.01 ? preciseMoney : money).format(value);
}
type Range = Pick<ActorEarnings, "lowUsd" | "centralUsd" | "highUsd">;
export function EarningsBand({
  value,
  compact = false,
  emphasizeCentral = false,
}: {
  value?: Range | null;
  compact?: boolean;
  emphasizeCentral?: boolean;
}) {
  if (compact) {
    // In lists, lead with the central scenario and keep the range as one quiet
    // line, so a row carries one figure to scan instead of three.
    const low = value?.lowUsd;
    const high = value?.highUsd;
    return (
      <dl aria-label="Estimated monthly creator revenue" className="min-w-0 text-xs">
        <div>
          <dt className="sr-only">Central estimate</dt>
          <dd
            title={value?.centralUsd == null ? "Unavailable" : preciseMoney.format(value.centralUsd)}
            className={`text-sm font-semibold tabular-nums ${emphasizeCentral ? "text-signal-blue" : ""}`}
          >
            {value?.centralUsd == null ? "—" : earningsMoney(value.centralUsd, true)}
          </dd>
        </div>
        {low != null && high != null ? (
          <div className="text-muted-foreground mt-0.5 tabular-nums">
            <dt className="inline">Range </dt>
            <dd className="inline">
              {earningsMoney(low, true)}–{earningsMoney(high, true)}
            </dd>
          </div>
        ) : null}
      </dl>
    );
  }
  return (
    <dl
      aria-label="Estimated monthly creator revenue"
      className="grid grid-cols-3 gap-x-2 gap-y-2 text-sm sm:gap-x-4"
    >
      {(
        [
          ["Low", value?.lowUsd],
          ["Central", value?.centralUsd],
          ["High", value?.highUsd],
        ] as const
      ).map(([label, amount]) => (
        <div key={label} className="min-w-0">
          <dt className="text-muted-foreground">{label}</dt>
          <dd
            title={
              amount == null
                ? "Unavailable"
                : preciseMoney.format(amount)
            }
            className={`mt-1 break-words text-lg font-semibold tabular-nums sm:text-xl ${emphasizeCentral && label === "Central" ? "text-signal-blue" : ""}`}
          >
            <span className="sm:hidden">{earningsMoney(amount, true)}</span>
            <span className="hidden sm:inline">{earningsMoney(amount)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function EarningsMethod() {
  return (
    <details id="earnings-method" className="mt-4 scroll-mt-28 text-sm">
      <summary className="cursor-pointer font-medium underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
        Calculation & assumptions
      </summary>
      <div className="mt-3 max-w-[75ch] space-y-3 text-xs leading-5 text-muted-foreground">
        <p>
          These are 30-day scenarios based on current public pricing and rolling usage. Low,
          central, and high use assumed paying fractions of 10%, 30%, and 70%. They are not measured
          minimums, averages, maximums, or forecasts.
        </p>
        <p>
          Per-result and primary-event scenarios assume 10, 100, and 1,000 billed units per paying
          run. Apify start events assume one charge per run; a known start fee is added to
          primary-event pricing. Paid custom one-time events, including subscription passes, are
          unavailable because public usage does not reveal their charge counts. Other events,
          discounts, refunds, trials, success rates, and partner arrangements are not modeled.
          Legacy rental entries use monthly users × the published monthly price × the paying
          fraction. Apify retired rental pricing on 2026-10-01 and migrated remaining rental Actors
          to pay-per-usage; stale rental entries after that date are unavailable.
        </p>
        <p>
          Each scenario applies an assumed {EARNINGS_POLICY.creatorShare * 100}% creator share.
          Platform usage costs, external expenses, and taxes are excluded. Estimated creator revenue
          is not profit or a payout statement. Unknown prices or usage remain unavailable; portfolio
          totals include only covered Actors.
        </p>
        <Link
          className="inline-block underline underline-offset-4"
          href={`${COMPARISON_EARNINGS_DOC}#running-costs`}
        >
          Learn how running costs work
        </Link>
      </div>
    </details>
  );
}
