"use client";

import type { SkillGroupView } from "@/lib/career/views";
import { useCareer } from "@/components/career/CareerProvider";

/** UI strings for the skills block, from `site.labels.skills`. */
export interface SkillLabels {
  hint: string;
  usedAt: string;
  clear: string;
  /** Visually hidden unit after a chip's count of 1 (e.g. "role"), so screen readers don't hear a bare number. */
  countOne: string;
  /** Visually hidden unit after any other count (e.g. "roles"). */
  countMany: string;
}

/**
 * Skill chips grouped by area (mockup `.sk`) plus the receipt line (`aria-live="polite"`). Each chip
 * is a `<button aria-pressed>` showing the skill and how many roles it appears in (the count is followed
 * by visually hidden `countOne` / `countMany` text, so the accessible name reads "Skill 2 roles"); clicking selects it
 * in `CareerProvider` (dimming non-matching career rows), clicking it again or "Clear" deselects.
 * With no selection the receipt shows the hint. Client component (selection); text arrives in props.
 * Consumer: `SkillsSection`.
 */
export function SkillReceipts({ groups, labels }: { groups: SkillGroupView[]; labels: SkillLabels }) {
  const { selectedSkill, toggleSkill, clearSkill } = useCareer();
  const active = groups.flatMap((g) => g.skills).find((s) => s.name === selectedSkill?.name);
  return (
    <div className="sk-root">
      <div className="sk">
        {groups.map((group) => (
          <div key={group.name} className="sk-g">
            <h3 className="sk-cap">{group.name}</h3>
            <div className="sk-chips">
              {group.skills.map((skill) => (
                <button
                  key={skill.name}
                  type="button"
                  className="sk-chip"
                  aria-pressed={skill.name === selectedSkill?.name}
                  onClick={() => toggleSkill({ name: skill.name, roleIds: skill.roleIds })}
                >
                  {skill.name} <span className="sk-count">{skill.roleIds.length}</span>
                  <span className="sk-sr">
                    {" "}
                    {skill.roleIds.length === 1 ? labels.countOne : labels.countMany}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="sk-receipt" data-show={active !== undefined ? "true" : undefined} aria-live="polite">
        {active !== undefined ? (
          <>
            <b>{active.name}</b>
            <span>{active.receipt}</span>
            <small>
              {labels.usedAt} {active.usedAt}
            </small>
            <button type="button" className="sk-clear" onClick={clearSkill}>
              {labels.clear}
            </button>
          </>
        ) : (
          <span className="sk-hint">{labels.hint}</span>
        )}
      </div>
    </div>
  );
}
