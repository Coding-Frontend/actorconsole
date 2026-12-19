import type { ProBillingOption, PaymentMode, PaymentGatewayKey } from "@actorconsole/shared/payment-gateways";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authenticatedServerFetch } from "@/lib/server-api";
import { isTransientApiStatus, redirectForApiErrorCode } from "@/lib/server-page-response";
import { DashboardUnavailablePanel } from "@/components/dashboard/dashboard-unavailable-panel";
import { BillingCard } from "@/components/dashboard/billing-card";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-workbench";

export default async function BillingPage({
  searchParams,
}: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const returnCheckoutId = typeof query?.checkout_id === "string" && /^[a-f0-9]{32}$/.test(query.checkout_id)
    ? query.checkout_id : null;
  const billingDestination =
    query?.interval === "year" ? "/dashboard/billing?interval=year" : "/dashboard/billing";
  const [response, gatewayResponse] = await Promise.all([
    authenticatedServerFetch("/account/billing-overview?limit=1").catch(() => null),
    authenticatedServerFetch("/payment-gateways").catch(() => null),
  ]);
  if (!response) {
    return (
      <DashboardUnavailablePanel
        title="Billing is temporarily unavailable"
        description="The workspace service did not respond in time. Your workspace and other account pages are still available."
        retryHref={billingDestination}
      />
    );
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const errorCode = typeof body?.error?.code === "string" ? body.error.code : null;
    if (response.status === 409 && errorCode === "workspace_required") {
      redirect(`/dashboard/onboarding?callbackUrl=${encodeURIComponent(billingDestination)}`);
    }
    redirectForApiErrorCode(errorCode);
    if (isTransientApiStatus(response.status)) {
      return (
        <DashboardUnavailablePanel
          title="Billing is temporarily unavailable"
          description="The workspace service did not respond in time. Your workspace and other account pages are still available."
          retryHref={billingDestination}
        />
      );
    }
    throw new Error(`Could not load billing data from the API (${response.status})`);
  }
  const user = body?.data as
    | {
        workspace: { id: string; name: string };
        plan: "FREE" | "PRO";
        subscriptions: Array<{
          id: string;
          status: string;
          currentPeriodEnd: string | null;
          cancelAtPeriodEnd: boolean;
          provider: string;
          billingMode?: string | null;
          providerSubscriptionId: string | null;
          providerProductId: string | null;
          providerCheckoutId?: string | null;
          checkoutOperationId?: string | null;
          razorpaySubscriptionId: string | null;
        }>;
        billingAddresses: {
          company?: string | null;
          gstin?: string | null;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          zip?: string | null;
          country?: string | null;
        } | null;
      }
    | undefined;
  if (!user?.workspace || !Array.isArray(user.subscriptions)) {
    return (
      <DashboardUnavailablePanel
        title="Billing is temporarily unavailable"
        description="The workspace service returned an unexpected response. Try loading billing again."
        retryHref={billingDestination}
      />
    );
  }
  const gatewayBody = gatewayResponse?.ok
    ? await gatewayResponse.json().catch(() => null)
    : null;
  const gateways = (Array.isArray(gatewayBody?.data) ? gatewayBody.data : []) as Array<{
    key: PaymentGatewayKey;
    name: string;
    billingOptions: ProBillingOption[];
    mode?: PaymentMode;
  }>;

  const paymentReturn = Boolean(returnCheckoutId && user.subscriptions.some(
    (sub) => sub.provider === "codingfrontend" && sub.checkoutOperationId === returnCheckoutId,
  ));
  const activeSub = user.subscriptions.find(
    (subscription) =>
      ["active", "cancellation_pending"].includes(subscription.status) ||
      (subscription.provider === "codingfrontend" && subscription.status === "test_completed" && paymentReturn) ||
      (subscription.cancelAtPeriodEnd &&
        subscription.currentPeriodEnd !== null &&
        new Date(subscription.currentPeriodEnd) > new Date()),
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DashboardPageHeader
        context="Account / Workspace plan"
        title="Billing & subscription"
        description={`Manage the subscription for ${user.workspace.name}.`}
        breadcrumbs={[{ label: "Account" }, { label: "Billing" }]}
        primaryAction={
          <Button asChild variant="outline">
            <Link href="/dashboard/billing/history">Payment history</Link>
          </Button>
        }
        secondaryActions={[
          { label: "Ask billing support", href: "/dashboard/support/new?from=billing" },
        ]}
      />

      <BillingCard
        plan={user.plan}
        paymentReturn={paymentReturn}
        initialInterval={query?.interval === "year" ? "year" : "month"}
        canCancelSubscription={Boolean(
          (activeSub?.providerSubscriptionId ?? activeSub?.razorpaySubscriptionId) &&
          !activeSub?.cancelAtPeriodEnd &&
          activeSub?.status !== "cancellation_pending",
        )}
        gateways={gateways}
        billingAddress={user.billingAddresses}
        subscription={
          activeSub
            ? {
                provider: activeSub.provider,
                status: activeSub.status,
                billingMode: activeSub.billingMode,
                currentPeriodEnd: activeSub.currentPeriodEnd,
                cancelAtPeriodEnd: activeSub.cancelAtPeriodEnd,
              }
            : null
        }
      />
    </div>
  );
}
