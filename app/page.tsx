import type { Metadata } from "next";
import CommandBar from "@/components/directorium/dashboard/CommandBar";
import SessionPanel from "@/components/directorium/dashboard/SessionPanel";
import CouncilChamber from "@/components/directorium/dashboard/CouncilChamber";
import RecommendationPanel from "@/components/directorium/dashboard/RecommendationPanel";
import AdvisorCards from "@/components/directorium/dashboard/AdvisorCards";
import LowerPanels from "@/components/directorium/dashboard/LowerPanels";
import { bodyFont } from "@/components/directorium/fonts";

export const metadata: Metadata = {
  title: "Directorium — AI Boardroom",
  description:
    "A six-member AI board deliberating your hardest strategic decisions — structured disagreement, independent votes, and an execution plan.",
};

/**
 * The Directorium dashboard. Visual hierarchy, in order:
 *   1. the AI Boardroom (centerpiece, brightest energy on the page)
 *   2. the current decision (session + recommendation flanking it)
 *   3. the six advisors' independent reasoning
 *   4. execution intelligence (72-hour plan, history, signals)
 *
 * Screenshot-first at 1920px: the boardroom is deliberately NOT shrunk to
 * force everything above the fold; the page continues below it.
 */
export default function DirectoriumDashboardPage() {
  return (
    <div
      className={`${bodyFont.className} min-h-full`}
      style={{
        background: [
          "radial-gradient(ellipse 55% 40% at 8% 0%, rgba(0,120,190,0.14), transparent 70%)",
          "radial-gradient(ellipse 45% 45% at 100% 30%, rgba(47,230,208,0.06), transparent 70%)",
          "radial-gradient(ellipse 60% 50% at 50% 110%, rgba(18,60,110,0.25), transparent 70%)",
          "#040C18",
        ].join(","),
      }}
    >
      <div className="mx-auto flex w-full max-w-[1760px] flex-col gap-5 px-4 py-5 sm:px-6">
        <CommandBar />

        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-[330px_minmax(0,1fr)_370px]">
          {/* Chamber first in DOM: on stacked layouts the boardroom leads. */}
          <CouncilChamber className="lg:col-span-2 xl:order-2 xl:col-span-1" />
          <SessionPanel className="xl:order-1" />
          <RecommendationPanel className="xl:order-3" />
        </div>

        <AdvisorCards />
        <LowerPanels />
      </div>
    </div>
  );
}
