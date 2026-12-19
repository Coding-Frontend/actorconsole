import { authenticatedServerFetch } from "@/lib/server-api";
import { Alert } from "@/components/ui/alert";
import { Panel } from "@/components/ui/panel";
import { KeywordResearch } from "@/components/dashboard/keyword-research";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-workbench";
import { ChartNoAxesCombined, Layers3 } from "lucide-react";

type ActorOption = {
  id: string;
  actorName: string;
  username: string;
};

export default async function KeywordsPage() {
  let actors: ActorOption[] = [];
  let actorsUnavailable = false;
  try {
    const response = await authenticatedServerFetch("/account/actor-options");
    if (response.ok) {
      const body = await response.json().catch(() => null);
      actors = Array.isArray(body?.data)
        ? body.data.filter(
            (actor: unknown): actor is ActorOption =>
              Boolean(
                actor &&
                typeof actor === "object" &&
                typeof (actor as ActorOption).id === "string" &&
                typeof (actor as ActorOption).actorName === "string" &&
                typeof (actor as ActorOption).username === "string",
              ),
          )
        : [];
    } else {
      actorsUnavailable = true;
    }
  } catch {
    actorsUnavailable = true;
  }
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        context="Workspace / Demand signals"
        title="Keyword research"
        description="Explore Store demand, shortlist opportunities, and compare competing Actors."
        breadcrumbs={[{ label: "Workspace" }, { label: "Keyword research" }]}
        secondaryActions={[
          {
            label: "Actor portfolio",
            href: "/dashboard/actors",
            icon: <Layers3 className="h-3.5 w-3.5" />,
          },
          {
            label: "Revenue comparison",
            href: "/dashboard/revenue",
            icon: <ChartNoAxesCombined className="h-3.5 w-3.5" />,
          },
        ]}
      />

      {actorsUnavailable ? (
        <Alert tone="warning" title="Workspace Actor matching is temporarily unavailable">
          Keyword research still works. Your tracked Actors will be marked as “In workspace” again
          once the workspace list can load.
        </Alert>
      ) : null}

      <Panel variant="default" radius="panel">
        <KeywordResearch actors={actors} />
      </Panel>
    </div>
  );
}
