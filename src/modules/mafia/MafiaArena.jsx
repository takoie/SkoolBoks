import { useState } from "react";
import { ScrollText } from "lucide-react";
import { checkVictoryCondition, assignRoles, ROLES, ROLE_DETAILS } from "../../lib/mafia";
import { useAppStore } from "../../store/useAppStore";
import { usePresenting } from "../../lib/appWindow";
import ModulePage from "../../components/ui/ModulePage";
import Modal from "../../components/ui/Modal";
import MafiaSetup from "./MafiaSetup";
import MafiaNight from "./MafiaNight";
import MafiaDay from "./MafiaDay";
import MafiaVictory from "./MafiaVictory";
import MafiaGamemasterModal from "./MafiaGamemasterModal";

function MafiaArena() {
  const mafiaSession = useAppStore((s) => s.mafiaSession);
  const setMafiaSession = useAppStore((s) => s.setMafiaSession);
  const resetMafiaSession = useAppStore((s) => s.resetMafiaSession);

  const { gameState, players, roundNumber, gameConfig, nightResult, gameLog, winner } = mafiaSession;

  const presenting = usePresenting();
  const [isGamemasterOpen, setIsGamemasterOpen] = useState(false);
  const [isConfirmingEnd, setIsConfirmingEnd] = useState(false);

  function handleStartGame({
    players: assignedPlayers,
    roleDistribution,
    discussionMinutes,
    revealRoleOnDeath,
    isNightOneRegistration,
  }) {
    setMafiaSession({
      gameState: "night",
      players: assignedPlayers,
      roundNumber: 1,
      gameConfig: {
        discussionMinutes,
        revealRoleOnDeath,
        roleDistribution,
        isNightOneRegistration,
        // The flag above is cleared after night 1. This one remembers that the
        // roles are on paper cards, so a new round registers them again.
        usesPaperCards: isNightOneRegistration,
      },
      nightResult: null,
      winner: null,
      gameLog: [
        {
          title: "Spill startet",
          description: `Spillet startet med ${assignedPlayers.length} spillere. Rollefordeling: ${roleDistribution.mafia} Mafia, ${roleDistribution.doctor} Lege, ${roleDistribution.detective} Detektiv, ${roleDistribution.civilian} Sivile.`,
        },
      ],
    });
  }

  function handleRegisterRoles(updatedPlayers) {
    setMafiaSession({
      players: updatedPlayers,
      gameConfig: {
        ...gameConfig,
        isNightOneRegistration: false,
      },
    });
  }

  function handleCompleteNight({ mafiaTargetId, doctorTargetId, detectiveTargetId }) {
    const targetPlayer = players.find((p) => p.id === mafiaTargetId);
    const isSaved = mafiaTargetId && mafiaTargetId === doctorTargetId;

    let killedPlayer = null;
    let updatedPlayers = [...players];

    if (!isSaved && targetPlayer) {
      killedPlayer = targetPlayer;
      updatedPlayers = updatedPlayers.map((p) =>
        p.id === targetPlayer.id ? { ...p, alive: false } : p
      );
    }

    const nightLogDesc = isSaved
      ? `Mafiaen angrep ${targetPlayer?.name}, men legen reddet offeret.`
      : targetPlayer
      ? `Mafiaen angrep og eliminerte ${targetPlayer.name}.`
      : "Ingen ble angrepet i natt.";

    const newLog = [
      { title: `Natt ${roundNumber}`, description: nightLogDesc },
      ...(gameLog || []),
    ];

    const winCheck = checkVictoryCondition(updatedPlayers);

    setMafiaSession({
      players: updatedPlayers,
      nightResult: { killedPlayer, isSavedByDoctor: isSaved },
      gameLog: newLog,
      winner: winCheck,
      gameState: winCheck ? "victory" : "day",
    });
  }

  function handleEliminatePlayer(eliminatedId) {
    const eliminated = players.find((p) => p.id === eliminatedId);
    if (!eliminated) return;

    const updatedPlayers = players.map((p) =>
      p.id === eliminatedId ? { ...p, alive: false } : p
    );

    const logMsg = gameConfig.revealRoleOnDeath
      ? `${eliminated.name} ble stemt ut i avstemningen. Rollen var ${ROLE_DETAILS[eliminated.role]?.name}.`
      : `${eliminated.name} ble stemt ut i avstemningen.`;

    const newLog = [
      { title: `Dag ${roundNumber}`, description: logMsg },
      ...(gameLog || []),
    ];

    const winCheck = checkVictoryCondition(updatedPlayers);

    setMafiaSession({
      players: updatedPlayers,
      gameLog: newLog,
      winner: winCheck,
      gameState: winCheck ? "victory" : "night",
      roundNumber: winCheck ? roundNumber : roundNumber + 1,
    });
  }

  function handleProceedNoElimination() {
    const newLog = [
      { title: `Dag ${roundNumber}`, description: "Det ble uavgjort. Ingen røk ut i dagens avstemning." },
      ...(gameLog || []),
    ];

    setMafiaSession({
      gameLog: newLog,
      gameState: "night",
      roundNumber: roundNumber + 1,
    });
  }

  function handleRestartSamePlayers() {
    const { usesPaperCards = false } = gameConfig;
    const newDeck = usesPaperCards
      ? players.map((p) => ({ ...p, role: ROLES.CIVILIAN, alive: true }))
      : assignRoles(
          players.map((p) => ({ id: p.id, name: p.name })),
          gameConfig.roleDistribution
        );

    setMafiaSession({
      players: newDeck,
      gameConfig: { ...gameConfig, isNightOneRegistration: usesPaperCards },
      roundNumber: 1,
      winner: null,
      nightResult: null,
      gameState: "night",
      gameLog: [
        {
          title: "Ny omgang startet",
          description: "Spillet ble startet på nytt med samme spillere.",
        },
      ],
    });
  }

  function handleNewSetup() {
    setIsConfirmingEnd(false);
    resetMafiaSession();
  }

  if (gameState === "setup") {
    return (
      <MafiaSetup
        onStartGame={handleStartGame}
        savedConfig={{
          players,
          discussionMinutes: gameConfig.discussionMinutes,
          revealRoleOnDeath: gameConfig.revealRoleOnDeath,
          roleDistribution: gameConfig.roleDistribution,
        }}
      />
    );
  }

  const title = { night: `Mafia: natt ${roundNumber}`, day: `Mafia: dag ${roundNumber}` };

  return (
    <ModulePage
      title={title[gameState] ?? "Mafia"}
      width="full"
      fill
      hideHeader={presenting}
      actions={
        gameState !== "victory" && (
          <>
            <button type="button" onClick={() => setIsGamemasterOpen(true)} className="btn">
              <ScrollText className="size-5" aria-hidden="true" />
              Spilleder
            </button>
            <button type="button" onClick={() => setIsConfirmingEnd(true)} className="btn">
              Avslutt spillet
            </button>
          </>
        )
      }
    >
      {gameState === "night" && (
        <MafiaNight
          players={players}
          roundNumber={roundNumber}
          isNightOneRegistration={gameConfig.isNightOneRegistration}
          roleDistribution={gameConfig.roleDistribution}
          onCompleteNight={handleCompleteNight}
          onRegisterRoles={handleRegisterRoles}
        />
      )}

      {gameState === "day" && (
        <MafiaDay
          players={players}
          nightResult={nightResult}
          discussionMinutes={gameConfig.discussionMinutes}
          revealRoleOnDeath={gameConfig.revealRoleOnDeath}
          onEliminatePlayer={handleEliminatePlayer}
          onProceedNoElimination={handleProceedNoElimination}
        />
      )}

      {gameState === "victory" && (
        <MafiaVictory
          winner={winner}
          players={players}
          roundNumber={roundNumber}
          onRestartSamePlayers={handleRestartSamePlayers}
          onNewSetup={handleNewSetup}
        />
      )}

      {isGamemasterOpen && (
        <MafiaGamemasterModal
          onClose={() => setIsGamemasterOpen(false)}
          players={players}
          gameLog={gameLog}
          roundNumber={roundNumber}
        />
      )}

      {isConfirmingEnd && (
        <Modal
          title="Avslutte spillet?"
          size="sm"
          onClose={() => setIsConfirmingEnd(false)}
          actions={
            <>
              <button type="button" onClick={() => setIsConfirmingEnd(false)} className="btn">
                Fortsett spillet
              </button>
              <button type="button" onClick={handleNewSetup} className="btn btn-error">
                Avslutt
              </button>
            </>
          }
        >
          <p className="text-lg">Rollene og runden blir slettet, og dere må starte på nytt.</p>
        </Modal>
      )}
    </ModulePage>
  );
}

export default MafiaArena;
