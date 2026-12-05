import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { featureMeta } from "@/components/marketing/features/features-meta";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";
import { WorkflowStages } from "./workflow-stages";

export function HowItWorksStages() {
  return (
    <HomeGridSection id="how-it-works" className="scroll-mt-20" aria-labelledby="home-how-title">
      <HomeGridRow className="home-grid-intro-row">
        <HomeGridCell className={cn(styles.reveal, "col-span-7 px-6 pb-8 pt-16 sm:px-8 lg:p-12 lg:pb-8")}>
          <p className="home-grid-kicker">How it works</p>
          <h2
            id="home-how-title"
            className="font-display-tight text-foreground mt-5 max-w-xl text-[38px] sm:text-[54px]"
          >
            One loop, from signal to shipped Actor.
          </h2>
        </HomeGridCell>
        <HomeGridCell className="col-span-5 flex items-end px-6 pb-8 sm:px-8 lg:p-12 lg:pb-8">
          <p className="text-muted-foreground text-[17px] leading-8">
            {featureMeta.length} tools, grouped by the job you&apos;re doing. Every one is included
            on Free; Pro removes the Actor and monthly-user limits.
          </p>
        </HomeGridCell>
      </HomeGridRow>
      <div className="px-6 pb-16 pt-8 sm:px-8 lg:px-12 lg:pb-20">
        <WorkflowStages />
      </div>
    </HomeGridSection>
  );
}
