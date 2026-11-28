# CodingFrontend Checkout for ActorConsole

CodingFrontend collects a one-time Razorpay payment for one calendar month or year of ActorConsole Pro. ActorConsole records the payment and activates the purchasing workspace after its signed notification arrives. The workspace returns to Free after the prepaid period. A full processed refund ends the matching period early. Partial refunds update the payment history and leave the access period intact. Test payments appear in billing history without granting live Pro access.

1. Release the CodingFrontend checkout changes and apply D1 migration `0006_signed_partner_checkout.sql`. Add `refund.processed` alongside `order.paid` on its Razorpay webhook.
2. Release the ActorConsole API, web app and worker with the ActorConsole database migration. The migration adds CodingFrontend Checkout with checkout disabled until its plans are configured. Dodo settings, existing subscription management and webhooks remain available.
3. Reuse the signed `actorconsole-pro-monthly` and `actorconsole-pro-yearly` integrations in **CodingFrontend Admin → Checkout → Integrations**. Coding Frontend’s source-controlled `src/lib/hosted-checkout/actorconsole-catalog.ts` supplies the price, currency, and prepaid period through `/api/checkout/actorconsole-catalog`. Register these URLs using ActorConsole’s public `AUTH_URL` origin:
   - Return: `https://actorconsole.com/dashboard/settings/billing`
   - Webhook: `https://actorconsole.com/api/billing/webhooks/codingfrontend?mode=live` (use `mode=test` for the test integration)
4. In **ActorConsole Admin → Payment gateways → CodingFrontend Checkout**, choose the matching profile. Set the CodingFrontend HTTPS origin and paste the corresponding plan signing secrets. Use `https://codingfrontend.in` for live and a separate CodingFrontend test host for Razorpay Test Mode.
5. Use **Test connection** to verify both catalog plans, then activate the profile. Run a test order from an ActorConsole staging deployment with the test profile active. Confirm it reaches the workspace payment history before enabling live checkout. The live switch verifies both plans and disables Dodo for new checkouts in the same database transaction. You can later re-enable Dodo from its admin tab.
6. Process refunds from the Razorpay account used by CodingFrontend. Razorpay’s confirmed refund event updates ActorConsole. If capture notification delivery fails, retry the partner webhook for the order from CodingFrontend's Orders screen.

Keep a plan’s signing secret available for late payment and refund notifications. For an interrupted checkout, select the same plan again to reopen the same order. If its price or plan was changed while payment was pending, reconcile the original order before replacing the reservation.

Deploy Coding Frontend before the ActorConsole catalog consumer. Change prices in the catalog and deploy Coding Frontend. ActorConsole picks up the prices from the catalog and checks the current signed price before reserving payment. Keep the gateway origin, mode, and signing secrets in the existing payment profile.

For saved-details checkout, release CodingFrontend's signed `openPayment` support and apply ActorConsole migrations `20261124090000_billing_contact_phone` and `20261124100000_hosted_checkout_flow` before deploying the updated ActorConsole API and web app. Test both **Pay** and **Review checkout or apply coupon** in Razorpay Test Mode.

**Pay** opens Razorpay with the saved contact details. Use **Review checkout or apply coupon** before starting payment to enter a coupon. If a payment window is dismissed or fails to open, retry the same checkout. A pending checkout stays on its original path. Check the order in CodingFrontend and reconcile any capture before issuing a replacement for a different total.

For a no-charge checkout, apply CodingFrontend D1 migration `0007_single_use_partner_coupons.sql` and deploy ActorConsole's complimentary webhook handler before issuing any codes. In **CodingFrontend Admin → Checkout → Coupons**, create a 100% percentage code for one specific ActorConsole plan. Each code can complete one signed checkout and grants the selected period through a signed `checkout.complimentary` event. Regular prices and capture checks still apply when a customer does not use a coupon.
