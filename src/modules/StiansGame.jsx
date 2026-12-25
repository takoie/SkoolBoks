import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { getCurrentReviewGroupId } from "../lib/stiansGame";
import { usePresenting } from "../lib/appWindow";
import ModulePage from "../components/ui/ModulePage";

import StiansGameHome from "./stiansgame/StiansGameHome";
import StiansScoreBoard from "./stiansgame/StiansScoreBoard";
import StiansSetup from "./stiansgame/StiansSetup";
import StiansIdle from "./stiansgame/StiansIdle";
import StiansWriting from "./stiansgame/StiansWriting";
import StiansEnded from "./stiansgame/StiansEnded";
import StiansReview from "./stiansgame/StiansReview";

function StiansGame() {
  const [view, setView] = useState("home");
  const presenting = usePresenting();
  const phase = useAppStore((s) => s.stiansGame.phase);
  const groups = useAppStore((s) => s.stiansGame.groups);
  const categories = useAppStore((s) => s.stiansGame.categories);
  const scores = useAppStore((s) => s.stiansGame.scores);
  const review = useAppStore((s) => s.stiansGame.review);
  const pointsPerRound = useAppStore((s) => s.stiansGame.pointsPerRound);
  const bonusEnabled = useAppStore((s) => s.stiansGame.bonusEnabled);
  const reviewingGroupId = review
    ? getCurrentReviewGroupId({ review, categories })
    : null;

  if (view === "home") {
    return <StiansGameHome onEnterGame={() => setView("game")} />;
  }

  // A finished game goes straight into the history when leaving it.
  const goHome = () => {
    if (phase === "ended") useAppStore.getState().resetStiansGameFull();
    setView("home");
  };
  if (phase === "setup") return <StiansSetup onBack={goHome} />;

  // Letter and clock need the whole screen while the groups write. The totals
  // are on the group buttons instead.
  const showScoreBoard = phase !== "writing";

  return (
    <ModulePage
      title="Stians game"
      onBack={goHome}
      backLabel="Tilbake til oversikten"
      width="full"
      fill
      hideHeader={presenting}
      className="gap-5 @min-[64rem]:flex-row"
    >
      {phase === "idle" && <StiansIdle />}
      {phase === "writing" && <StiansWriting />}
      {phase === "reviewing" && <StiansReview />}
      {phase === "ended" && <StiansEnded />}
      {showScoreBoard && (
        <StiansScoreBoard
          groups={groups}
          categories={categories}
          scores={scores}
          review={review}
          pointsPerRound={pointsPerRound}
          bonusEnabled={bonusEnabled}
          reviewingGroupId={reviewingGroupId}
        />
      )}
    </ModulePage>
  );
}

export default StiansGame;
