import { useState } from "react";
import { Eye, EyeOff, ScrollText } from "lucide-react";
import { ROLES } from "../../lib/mafia";
import Modal from "../../components/ui/Modal";
import RoleRow from "./RoleRow";

/** Mount only while open, so the roles are always hidden when it opens. */
function MafiaGamemasterModal({ onClose, players, gameLog, roundNumber }) {
  const [showRoles, setShowRoles] = useState(false);

  const livingPlayers = players.filter((p) => p.alive);
  const livingMafia = livingPlayers.filter((p) => p.role === ROLES.MAFIA).length;

  const stats = [
    { label: "I live", value: livingPlayers.length },
    { label: "Ute", value: players.length - livingPlayers.length },
    { label: "Mafia i live", value: showRoles ? livingMafia : "?" },
    { label: "Andre i live", value: showRoles ? livingPlayers.length - livingMafia : "?" },
  ];

  return (
    <Modal
      title={`Oversikt for spillederen, runde ${roundNumber}`}
      icon={ScrollText}
      size="xl"
      onClose={onClose}
      actions={
        <button type="button" onClick={onClose} className="btn btn-primary">
          Lukk
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-field border-2 border-warning p-4">
        <p>
          {showRoles
            ? "Rollene er synlige. Pass på at klassen ikke ser skjermen."
            : "Rollene er skjult. Vis dem bare når klassen ikke ser skjermen."}
        </p>
        <button type="button" onClick={() => setShowRoles((v) => !v)} className="btn">
          {showRoles ? (
            <EyeOff className="size-5" aria-hidden="true" />
          ) : (
            <Eye className="size-5" aria-hidden="true" />
          )}
          {showRoles ? "Skjul roller og hendelser" : "Vis roller og hendelser"}
        </button>
      </div>

      <dl className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex flex-col rounded-field bg-base-200 p-3 text-center">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="font-heading text-3xl font-extrabold text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-2">
        {players.map((p) => (
          <RoleRow key={p.id} player={p} hidden={!showRoles} />
        ))}
      </ul>

      {showRoles && gameLog?.length > 0 && (
        <>
          <h3 className="mt-6 mb-2 text-xl font-bold">Hendelser</h3>
          <ul className="flex flex-col gap-2">
            {gameLog.map((log, idx) => (
              <li key={idx}>
                <strong>{log.title}:</strong> {log.description}
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}

export default MafiaGamemasterModal;
