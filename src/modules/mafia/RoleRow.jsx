import { EyeOff } from "lucide-react";
import { ROLE_DETAILS, ROLES } from "../../lib/mafia";
import { ROLE_STYLE } from "./roleStyle";

/** One player with role. With `hidden`, neither text, icon nor colour gives
    the role away. */
function RoleRow({ player, hidden = false }) {
  const role = ROLE_STYLE[player.role] ? player.role : ROLES.CIVILIAN;
  const { icon, fill } = ROLE_STYLE[role];
  const Icon = hidden ? EyeOff : icon;

  return (
    <li className="flex items-center gap-3 rounded-field border border-base-300 bg-base-200 p-2">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-field ${
          hidden ? "bg-base-300 text-base-content" : fill
        }`}
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate font-heading text-lg leading-tight font-bold text-ink ${
            player.alive ? "" : "line-through"
          }`}
        >
          {player.name}
        </span>
        <span className="text-ink-muted">
          {hidden ? "Skjult rolle" : ROLE_DETAILS[role].name}
          {!player.alive && ", ute"}
        </span>
      </span>
    </li>
  );
}

export default RoleRow;
