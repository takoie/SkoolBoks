import { ACCENT_FILL } from "../../lib/accents";
import { getActivity } from "./oktConstants";

export default function ActivityIcon({ activityId, className = "size-9" }) {
  const activity = getActivity(activityId);
  const Icon = activity.icon;
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-field ${ACCENT_FILL[activity.accent]} ${className}`}
    >
      <Icon className="size-[58%]" aria-hidden="true" />
    </span>
  );
}
