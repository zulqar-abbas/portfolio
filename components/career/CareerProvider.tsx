"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/** The selected skill: its name (identity) and the role ids it lights up. */
export interface SelectedSkill {
  name: string;
  roleIds: readonly string[];
}

/** Shared selection state for the career graph, phone list, detail card and skills section. */
export interface CareerState {
  selectedRoleId: string;
  selectedSkill: SelectedSkill | null;
  selectRole: (id: string) => void;
  /** Selects the skill, or clears it when the same skill (by name) is already selected. */
  toggleSkill: (skill: SelectedSkill) => void;
  clearSkill: () => void;
  /** True when a skill is selected and this role is not one of its roles (rows render `data-dim`). */
  isDimmed: (roleId: string) => boolean;
}

const CareerContext = createContext<CareerState | null>(null);

/**
 * Client provider for career/skills selection (R21). Holds `selectedRoleId` (starts at
 * `defaultRoleId`, i.e. `site.career.defaultRoleId`, so server HTML already shows that role's detail
 * card) and `selectedSkill` (starts null). Wrap BOTH `CareerSection` and `SkillsSection` in one
 * provider: selecting a skill dims non-matching rows in the graph and the list. Takes only a string
 * prop, never the whole `site`. Consumers: `CareerGraph`, `CareerList`, `RoleDetail`, `SkillReceipts`.
 */
export function CareerProvider({ defaultRoleId, children }: { defaultRoleId: string; children: ReactNode }) {
  const [selectedRoleId, setSelectedRoleId] = useState(defaultRoleId);
  const [selectedSkill, setSelectedSkill] = useState<SelectedSkill | null>(null);

  const toggleSkill = useCallback((skill: SelectedSkill) => {
    setSelectedSkill((current) => (current?.name === skill.name ? null : skill));
  }, []);
  const clearSkill = useCallback(() => setSelectedSkill(null), []);

  const value = useMemo<CareerState>(
    () => ({
      selectedRoleId,
      selectedSkill,
      selectRole: setSelectedRoleId,
      toggleSkill,
      clearSkill,
      isDimmed: (roleId) => selectedSkill !== null && !selectedSkill.roleIds.includes(roleId),
    }),
    [selectedRoleId, selectedSkill, toggleSkill, clearSkill],
  );

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>;
}

/**
 * Reads the career selection state. Throws when rendered outside `CareerProvider`, so a page that
 * forgets the provider fails loudly at build time instead of rendering a dead graph.
 */
export function useCareer(): CareerState {
  const state = useContext(CareerContext);
  if (state === null) throw new Error("useCareer must be used inside <CareerProvider>");
  return state;
}
