"use client";

import type { DetailView } from "@/lib/career/views";
import { useCareer } from "./CareerProvider";

/** Section labels for the detail card, from `site.labels.career`. */
export interface RoleDetailLabels {
  walkedInto: string;
  leftBehind: string;
}

/**
 * Career detail card (mockup `.cg-detail`, `aria-live="polite"`): company, title, month span, then
 * "Walked into" / "Left behind" for the selected role. Falls back to the first role if the selected
 * id is unknown. Server HTML shows the provider's default role, so the card is filled without JS.
 * Client component (selection); all text arrives in props.
 */
export function RoleDetail({ roles, labels }: { roles: DetailView[]; labels: RoleDetailLabels }) {
  const { selectedRoleId } = useCareer();
  const role = roles.find((r) => r.id === selectedRoleId) ?? roles[0];
  if (role === undefined) return null;
  return (
    <div className="cg-detail" aria-live="polite">
      <div className="cg-dh">
        <h3>{role.company}</h3>
        <span>{role.title}</span>
        <span className="cg-dh-range">{role.range}</span>
      </div>
      <div className="cg-io">
        <div>
          <small className="cg-cap">{labels.walkedInto}</small>
          <p>{role.walkedInto}</p>
        </div>
        <div>
          <small className="cg-cap">{labels.leftBehind}</small>
          <p>{role.leftBehind}</p>
        </div>
      </div>
    </div>
  );
}
