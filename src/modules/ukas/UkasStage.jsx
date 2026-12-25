import ModulePage from "../../components/ui/ModulePage";
import { getListedStudents } from "./UkasGroupItem";

const UPCOMING_COUNT = 5;

/** What the class sees while presenting: who is up now, and who comes next. */
export default function UkasStage({ plan, nextGroup, onBack }) {
  const groups = plan.groups || [];
  const upcoming = nextGroup
    ? groups
        .slice(groups.indexOf(nextGroup) + 1)
        .filter((g) => g.status !== "completed")
        .slice(0, UPCOMING_COUNT)
    : [];
  const students = nextGroup ? getListedStudents(nextGroup) : [];

  return (
    <ModulePage
      title={plan.title}
      onBack={onBack}
      width="full"
      fill
      className="gap-5 @min-[60rem]:flex-row"
    >
      <section className="flex min-h-0 min-w-0 flex-1 rounded-box bg-primary p-6 text-primary-content">
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-[4cqh] text-center [container-type:size]">
          {nextGroup ? (
            <>
              {nextGroup.assignedWeek && (
                <p className="text-[min(6cqw,9cqh)] leading-none">Uke {nextGroup.assignedWeek}</p>
              )}
              <h2 className="max-w-full text-[min(11cqw,20cqh)] leading-[1.05] font-extrabold text-balance wrap-anywhere">
                {nextGroup.name}
              </h2>
              {students.length > 0 && (
                <p className="text-[min(8cqw,15cqh)] leading-tight font-semibold text-balance">
                  {students.join(", ")}
                </p>
              )}
            </>
          ) : (
            <h2 className="text-[min(9cqw,18cqh)] leading-tight font-extrabold">
              Alle er ferdige
            </h2>
          )}
        </div>
      </section>

      {upcoming.length > 0 && (
        <section className="flex min-h-0 shrink-0 flex-col gap-3 @min-[60rem]:w-[30cqw]">
          <h2 className="text-2xl font-bold text-ink-muted">Deretter</h2>
          <ol className="flex min-h-0 flex-1 flex-col gap-3">
            {upcoming.map((group) => (
              <li
                key={group.id}
                className="flex max-h-[18cqh] min-h-0 flex-1 items-center gap-4 rounded-box border border-base-300 bg-base-100 px-5 text-[min(2.4cqw,4cqh)] leading-tight"
              >
                {group.assignedWeek && (
                  <span className="shrink-0 text-ink-muted">Uke {group.assignedWeek}</span>
                )}
                <span className="line-clamp-2 min-w-0 font-bold">
                  {getListedStudents(group).join(", ") || group.name}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </ModulePage>
  );
}
