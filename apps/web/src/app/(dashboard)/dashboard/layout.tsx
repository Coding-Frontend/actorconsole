import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DeletionPendingScreen } from "@/components/dashboard/deletion-pending-screen";
import { OnboardingGate } from "@/components/dashboard/onboarding-gate";
import { canRecoverMimicSession } from "@/lib/session-recovery";
import { getServerWorkspaceAccess } from "@/lib/server-workspace-access";
import { SessionProvider } from "@/lib/session-client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const metadata = {
  title: { default: "Dashboard", template: "%s · ActorConsole" },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Both reads authorize independently. Middleware supplies access directly for
  // restricted pages, so those page renders do not issue a second access read.
  const [session, workspaceAccess] = await Promise.all([auth(), getServerWorkspaceAccess()]);
  if (!session?.user?.id) {
    if (await canRecoverMimicSession()) redirect("/mimic-ended");
    redirect("/login?callbackUrl=/dashboard");
  }
  const user = session.user;
  if (!user) redirect("/login?error=session_expired");
  if (user.suspendedAt && !user.deletionScheduledFor) redirect("/login?error=account_suspended");

  return (
    <SessionProvider initialSession={session}>
      <DashboardShell
        skipWorkspaceAccess={Boolean(user.deletionScheduledFor)}
        mimicStatus={session.mimic ?? null}
        initialAccess={user.deletionScheduledFor ? null : workspaceAccess}
      >
        {user.deletionScheduledFor ? (
          <DeletionPendingScreen scheduledFor={user.deletionScheduledFor} />
        ) : (
          <OnboardingGate>{children}</OnboardingGate>
        )}
      </DashboardShell>
    </SessionProvider>
  );
}
