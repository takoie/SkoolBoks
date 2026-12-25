import { useState } from "react";
import { Check, Minus, Play, Plus, UserCheck, X } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { getRecommendedRoles, assignRoles, ROLES, ROLE_DETAILS } from "../../lib/mafia";
import ModulePage from "../../components/ui/ModulePage";
import { ROLE_STYLE } from "./roleStyle";

const ROLE_KEYS = [ROLES.MAFIA, ROLES.DOCTOR, ROLES.DETECTIVE];

const ASSIGNMENT_MODES = [
  {
    id: "nightOneReg",
    title: "Kort på papir (anbefalt)",
    text: "Del ut kort i klassen. Første natt trykker du på navnene til mafiaen, legen og detektiven.",
  },
  {
    id: "manual",
    title: "Velg roller selv",
    text: "Velg rolle for hver spiller i listen før start. Klassen må ikke se skjermen.",
  },
  {
    id: "random",
    title: "Tilfeldig i appen",
    text: "Appen trekker rollene. Du finner dem under «Spilleder» når spillet er i gang.",
  },
];

function MafiaSetup({ onStartGame, savedConfig }) {
  const activeClass = useAppStore((s) => s.classes[s.activeClassId] ?? { name: "", students: [] });

  const [players, setPlayers] = useState(() => {
    if (savedConfig?.players?.length > 0) return savedConfig.players;
    if (activeClass.students.length > 0) {
      return activeClass.students.map((name) => ({
        id: crypto.randomUUID(),
        name,
        role: ROLES.CIVILIAN,
      }));
    }
    return [
      "Spiller 1",
      "Spiller 2",
      "Spiller 3",
      "Spiller 4",
      "Spiller 5",
      "Spiller 6",
      "Spiller 7",
      "Spiller 8",
    ].map((name) => ({ id: crypto.randomUUID(), name, role: ROLES.CIVILIAN }));
  });

  const [newPlayerName, setNewPlayerName] = useState("");
  const [discussionMinutes, setDiscussionMinutes] = useState(savedConfig?.discussionMinutes ?? 3);
  const [revealRoleOnDeath, setRevealRoleOnDeath] = useState(savedConfig?.revealRoleOnDeath ?? true);

  // null means "use the recommended numbers", which follow the player count.
  const [customRoles, setCustomRoles] = useState(savedConfig?.roleDistribution ?? null);

  // Role assignment mode: 'nightOneReg' (Physical cards + Natt 1 registration) | 'manual' | 'random'
  const [assignmentMode, setAssignmentMode] = useState("nightOneReg");

  function handleAddPlayer(e) {
    e?.preventDefault();
    const trimmed = newPlayerName.trim();
    if (!trimmed) return;
    setPlayers((prev) => [...prev, { id: crypto.randomUUID(), name: trimmed, role: ROLES.CIVILIAN }]);
    setNewPlayerName("");
  }

  function handleRemovePlayer(id) {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  }

  function handleImportFromClass() {
    if (activeClass.students.length === 0) return;
    setPlayers(
      activeClass.students.map((name) => ({
        id: crypto.randomUUID(),
        name,
        role: ROLES.CIVILIAN,
      }))
    );
    setCustomRoles(null);
  }

  const isManual = assignmentMode === "manual";
  const roleDistribution = isManual
    ? Object.fromEntries(
        ROLE_KEYS.map((role) => [role, players.filter((p) => p.role === role).length])
      )
    : (customRoles ?? getRecommendedRoles(players.length));
  const specialRoleCount = ROLE_KEYS.reduce((sum, role) => sum + roleDistribution[role], 0);

  const currentCivilians = Math.max(0, players.length - specialRoleCount);

  function updateRoleCount(roleKey, delta) {
    setCustomRoles({
      ...roleDistribution,
      [roleKey]: Math.max(0, roleDistribution[roleKey] + delta),
    });
  }

  function setPlayerRole(id, role) {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, role } : p)));
  }

  let problem = null;
  if (players.length < 3) problem = "Dere må være minst 3 spillere.";
  else if (roleDistribution.mafia < 1) problem = "Velg minst én mafia.";
  else if (specialRoleCount > players.length) problem = "Det er flere roller enn spillere.";

  function handleStartGameConfirmed() {
    if (problem) return;

    let finalPlayers = [...players];

    if (assignmentMode === "random") {
      finalPlayers = assignRoles(players, {
        ...roleDistribution,
        civilian: currentCivilians,
      });
    } else if (assignmentMode === "nightOneReg") {
      // Set all roles to civilian initially; roles will be registered on Natt 1
      finalPlayers = players.map((p) => ({ ...p, role: ROLES.CIVILIAN, alive: true }));
    } else {
      // Manual mode: keep assigned roles
      finalPlayers = players.map((p) => ({ ...p, alive: true }));
    }

    onStartGame({
      players: finalPlayers,
      roleDistribution: { ...roleDistribution, civilian: currentCivilians },
      discussionMinutes,
      revealRoleOnDeath,
      isNightOneRegistration: assignmentMode === "nightOneReg",
    });
  }

  return (
    <ModulePage
      title="Mafia"
      actions={
        <>
          {problem && <p className="text-lg text-ink">{problem}</p>}
          <button
            type="button"
            onClick={handleStartGameConfirmed}
            disabled={problem !== null}
            className="btn btn-lg btn-primary"
          >
            <Play className="size-6" aria-hidden="true" />
            Start natt 1
          </button>
        </>
      }
    >
      <div className="grid items-start gap-5 @min-[60rem]:grid-cols-2">
        <div className="flex flex-col gap-5">
          <Card title="Hvordan får elevene rollene sine?">
            <div className="flex flex-col gap-2">
              {ASSIGNMENT_MODES.map((mode) => {
                const active = assignmentMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setAssignmentMode(mode.id)}
                    aria-pressed={active}
                    className={`flex cursor-pointer items-start gap-3 rounded-field border-2 p-4 text-left ${
                      active ? "border-primary bg-primary/10" : "border-base-300 hover:border-primary"
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 ${
                        active
                          ? "border-primary bg-primary text-primary-content"
                          : "border-ink-subtle"
                      }`}
                    >
                      {active && <Check className="size-4" aria-hidden="true" />}
                    </span>
                    <span>
                      <span className="block font-heading text-lg font-bold text-ink">
                        {mode.title}
                      </span>
                      {mode.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card
            title="Antall av hver rolle"
            action={
              !isManual &&
              customRoles && (
                <button type="button" onClick={() => setCustomRoles(null)} className="btn">
                  Bruk anbefalt
                </button>
              )
            }
          >
            <ul className="grid gap-2 @min-[40rem]:grid-cols-2 @min-[60rem]:grid-cols-1 @min-[90rem]:grid-cols-2">
              {[...ROLE_KEYS, ROLES.CIVILIAN].map((role) => {
                const { icon: Icon, fill } = ROLE_STYLE[role];
                const name = ROLE_DETAILS[role].name;
                const count = role === ROLES.CIVILIAN ? currentCivilians : roleDistribution[role];
                const canEdit = !isManual && role !== ROLES.CIVILIAN;
                return (
                  <li key={role} className="flex min-h-11 items-center gap-3">
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-field ${fill}`}
                    >
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <span className="flex-1 font-heading text-lg font-bold text-ink">{name}</span>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => updateRoleCount(role, -1)}
                        disabled={count === 0}
                        aria-label={`Færre: ${name}`}
                        className="btn btn-square"
                      >
                        <Minus className="size-5" aria-hidden="true" />
                      </button>
                    )}
                    <span className="w-8 text-center font-heading text-2xl font-extrabold text-ink tabular-nums">
                      {count}
                    </span>
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() => updateRoleCount(role, 1)}
                        aria-label={`Flere: ${name}`}
                        className="btn btn-square"
                      >
                        <Plus className="size-5" aria-hidden="true" />
                      </button>
                    ) : (
                      <span className="w-11" />
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card title="Regler">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-lg">Tid til diskusjon</span>
              <div className="tabs-box tabs flex-nowrap">
                {[1, 2, 3, 5].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDiscussionMinutes(mins)}
                    aria-pressed={discussionMinutes === mins}
                    className={`tab h-11 text-base font-semibold ${
                      discussionMinutes === mins ? "tab-active" : "text-ink"
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>
            <label className="mt-3 flex min-h-11 cursor-pointer items-center justify-between gap-3 text-lg">
              Vis rollen når noen blir tatt om natten
              <input
                type="checkbox"
                checked={revealRoleOnDeath}
                onChange={(e) => setRevealRoleOnDeath(e.target.checked)}
                className="toggle toggle-primary"
              />
            </label>
          </Card>
        </div>

        <Card
          title={`Spillere (${players.length})`}
          action={
            activeClass.students.length > 0 && (
              <button type="button" onClick={handleImportFromClass} className="btn">
                <UserCheck className="size-5" aria-hidden="true" />
                Hent {activeClass.name}
              </button>
            )
          }
        >
          <form onSubmit={handleAddPlayer} className="mb-4 flex gap-2">
            <input
              type="text"
              placeholder="Navn på ny spiller"
              aria-label="Navn på ny spiller"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              className="input min-w-0 flex-1 text-lg"
            />
            <button type="submit" disabled={!newPlayerName.trim()} className="btn">
              <Plus className="size-5" aria-hidden="true" />
              Legg til
            </button>
          </form>
          <ul
            className={`grid gap-2 ${
              isManual
                ? "grid-cols-[repeat(auto-fill,minmax(min(100%,22rem),1fr))]"
                : "grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))]"
            }`}
          >
            {players.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-2 rounded-field border border-base-300 bg-base-200 pl-4"
              >
                <span className="min-w-0 flex-1 truncate text-lg">{p.name}</span>
                {isManual && (
                  <select
                    value={p.role}
                    onChange={(e) => setPlayerRole(p.id, e.target.value)}
                    aria-label={`Rolle for ${p.name}`}
                    className="select w-32 shrink-0"
                  >
                    {[ROLES.CIVILIAN, ...ROLE_KEYS].map((role) => (
                      <option key={role} value={role}>
                        {ROLE_DETAILS[role].name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => handleRemovePlayer(p.id)}
                  aria-label={`Fjern ${p.name}`}
                  title="Fjern"
                  className="btn btn-square btn-ghost"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </ModulePage>
  );
}

function Card({ title, action, children }) {
  return (
    <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-clay">
      <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default MafiaSetup;
