import { User } from "lucide-react";
import ActivityIcon from "./ActivityIcon";
import { formatDuration, getActivity, getIntervalSeconds } from "./oktConstants";

/** The intervals of a session in order, for overviews. */
export default function IntervalChips({ intervals = [] }) {
  return (
    <ol className="flex flex-wrap gap-2">
      {intervals.map((interval, index) => (
        <li
          key={interval.id || index}
          className="flex items-center gap-2 rounded-field bg-base-200 py-1.5 pr-3 pl-1.5"
        >
          <ActivityIcon activityId={interval.activityId} className="size-7" />
          <span className="font-semibold">
            {interval.customTitle || getActivity(interval.activityId).name}
          </span>
          <span className="text-sm text-ink-muted">
            {formatDuration(getIntervalSeconds(interval))}
          </span>
          {interval.assignedStudent && (
            <span className="flex items-center gap-1 text-sm font-semibold text-primary">
              <User className="size-4" aria-hidden="true" />
              {interval.assignedStudent}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
