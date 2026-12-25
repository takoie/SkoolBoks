import { Search, Shield, User, VenetianMask } from "lucide-react";
import { ROLES } from "../../lib/mafia";

/** Icon and solid fill per role. Shared by the setup, the leader's overview
    and the result screen. */
export const ROLE_STYLE = {
  [ROLES.MAFIA]: { icon: VenetianMask, fill: "bg-error text-error-content" },
  [ROLES.DOCTOR]: { icon: Shield, fill: "bg-success text-success-content" },
  [ROLES.DETECTIVE]: { icon: Search, fill: "bg-accent text-accent-content" },
  [ROLES.CIVILIAN]: { icon: User, fill: "bg-base-300 text-base-content" },
};
