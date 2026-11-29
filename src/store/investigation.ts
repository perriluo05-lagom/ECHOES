import { create } from "zustand";
import type { EvidenceId, Phase } from "@/data/case";

type InvestigationState = {
  phase: Phase;
  selected: EvidenceId | null;
  archiveOpen: boolean;
  collected: EvidenceId[];
  observed: EvidenceId[];
  newEvidence: EvidenceId | null;
  setPhase: (phase: Phase) => void;
  inspect: (id: EvidenceId) => void;
  closeInspection: () => void;
  setArchiveOpen: (open: boolean) => void;
  collect: (id: EvidenceId) => void;
  observe: (id: EvidenceId) => void;
  dismissNewEvidence: () => void;
};

export const useInvestigation = create<InvestigationState>((set) => ({
  phase: "after",
  selected: null,
  archiveOpen: false,
  collected: [],
  observed: [],
  newEvidence: null,
  setPhase: (phase) => set({ phase, selected: null, archiveOpen: false, newEvidence: null }),
  inspect: (selected) => set({ selected, archiveOpen: false, newEvidence: null }),
  closeInspection: () => set({ selected: null }),
  setArchiveOpen: (archiveOpen) => set({ archiveOpen, selected: null, newEvidence: null }),
  collect: (id) => set((state) => state.collected.includes(id)
    ? { newEvidence: null }
    : { collected: [...state.collected, id], newEvidence: id }),
  observe: (id) => set((state) => state.observed.includes(id) ? state : { observed: [...state.observed, id] }),
  dismissNewEvidence: () => set({ newEvidence: null }),
}));
