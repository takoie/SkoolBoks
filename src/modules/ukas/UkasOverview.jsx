import { CalendarDays, Plus, Download, Share2, Settings, Trash2, ArrowRight } from "lucide-react";
import ModulePage from "../../components/ui/ModulePage";

const TEMPLATES = [
  { title: "Forskerframlegg", groupSize: 2 },
  { title: "Ukens aktuelt", groupSize: 1 },
  { title: "Ordenselever", groupSize: 2 },
];

export default function UkasOverview({
  plans,
  onSelectPlan,
  onCreatePlan,
  onCreateFromTemplate,
  onEditPlan,
  onDeletePlan,
  onExportPlan,
  onImportPlan,
}) {
  const planList = Object.values(plans || {});

  return (
    <ModulePage
      title="Ukas.."
      actions={
        <>
          <button type="button" onClick={onImportPlan} className="btn">
            <Download className="size-5" aria-hidden="true" />
            Importer
          </button>
          <button type="button" onClick={onCreatePlan} className="btn btn-primary">
            <Plus className="size-5" aria-hidden="true" />
            Nytt opplegg
          </button>
        </>
      }
    >
      {planList.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-box border-2 border-dashed border-base-300 p-12 text-center">
          <CalendarDays className="size-14 text-ink-muted" aria-hidden="true" />
          <h2 className="font-heading text-2xl font-bold">Hvem har ansvaret denne uka?</h2>
          <p className="max-w-lg text-lg text-ink-muted">
            Fordel elever eller grupper på uker. Start med en mal, så hentes elevene fra den aktive
            klassen.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.title}
                type="button"
                onClick={() => onCreateFromTemplate(t.title, t.groupSize)}
                className="btn btn-lg"
              >
                {t.title}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(26rem,100%),1fr))] gap-4">
          {planList.map((plan) => {
            const groups = plan.groups || [];
            const completedCount = groups.filter((g) => g.status === "completed").length;
            const nextGroup = groups.find((g) => g.status !== "completed");

            return (
              <article
                key={plan.id}
                className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-clay"
              >
                <div>
                  <h2 className="font-heading text-xl font-bold">{plan.title}</h2>
                  {plan.subject && <p className="text-ink-muted">{plan.subject}</p>}
                </div>

                <p className="flex-1 text-lg">
                  {nextGroup ? (
                    <>
                      <span className="text-ink-muted">
                        Neste ut{nextGroup.assignedWeek && `, uke ${nextGroup.assignedWeek}`}:{" "}
                      </span>
                      <strong>{nextGroup.name}</strong>
                    </>
                  ) : (
                    <span className="text-ink-muted">
                      {groups.length > 0 ? "Alle er ferdige" : "Ingen grupper ennå"}
                    </span>
                  )}
                </p>

                <div>
                  <progress
                    className="progress h-3 progress-success"
                    value={completedCount}
                    max={groups.length || 1}
                    aria-label="Gjennomførte grupper"
                  />
                  <p className="text-ink-muted">
                    {completedCount} av {groups.length} gjennomført
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onExportPlan(plan)}
                    className="btn btn-square btn-ghost"
                    aria-label={`Eksporter ${plan.title}`}
                    title="Eksporter"
                  >
                    <Share2 className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditPlan(plan)}
                    className="btn btn-square btn-ghost"
                    aria-label={`Innstillinger for ${plan.title}`}
                    title="Innstillinger"
                  >
                    <Settings className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePlan(plan)}
                    className="btn btn-square btn-ghost text-error"
                    aria-label={`Slett ${plan.title}`}
                    title="Slett"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    className="btn ml-auto btn-primary"
                  >
                    Åpne
                    <ArrowRight className="size-5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </ModulePage>
  );
}
