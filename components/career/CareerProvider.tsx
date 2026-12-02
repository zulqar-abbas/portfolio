"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

/** Shared selection state for the career graph, phone list and detail card. */
export interface CareerState {
  selectedRoleId: string;
  selectRole: (id: string) => void;
}

const CareerContext = createContext<CareerState | null>(null);

/**
 * Client provider for career role selection (R21). Holds `selectedRoleId` (starts at
 * `defaultRoleId`, i.e. `site.career.defaultRoleId`, so server HTML already shows that role's detail
 * card). Wrap `CareerSection` in it. Takes only a string prop, never the whole `site`.
 * Consumers: `CareerGraph`, `CareerList`, `RoleDetail`.
 */
export function CareerProvider({ defaultRoleId, children }: { defaultRoleId: string; children: ReactNode }) {
  const [selectedRoleId, setSelectedRoleId] = useState(defaultRoleId);
  const value = useMemo<CareerState>(
    () => ({
      selectedRoleId,
      selectRole: setSelectedRoleId,
    }),
    [selectedRoleId],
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
