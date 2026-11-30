import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { EvidenceId, Phase } from "@/data/case";

// Observation is per phase: seeing an object at 00:08 does not mean it was seen at 23:58.
type InvestigationState = {
  phase: Phase;
  selected: EvidenceId | null;
  archiveOpen: boolean;
  collected: EvidenceId[];
  observed: Partial<Record<Phase, EvidenceId[]>>;
  newEvidence: EvidenceId | null;
  connected: string[];
  timelineOrder: string[];
  timelineSolved: boolean;
  hintLevel: Partial<Record<string, number>>;
  answers: Partial<Record<string, number>>;
  gameFinished: boolean;
  setPhase: (phase: Phase) => void;
  inspect: (id: EvidenceId) => void;
  closeInspection: () => void;
  setArchiveOpen: (open: boolean) => void;
  collect: (id: EvidenceId) => void;
  observe: (id: EvidenceId) => void;
  connect: (id: string) => void;
  setTimelineOrder: (order: string[]) => void;
  solveTimeline: () => void;
  requestHint: (topic: string) => void;
  answerQuestion: (id: string, option: number) => void;
  finishGame: () => void;
  dismissNewEvidence: () => void;
};

export const useInvestigation = create<InvestigationState>()(persist((set) => ({
  phase: "after",
  selected: null,
  archiveOpen: false,
  collected: [],
  observed: {},
  newEvidence: null,
  connected: [],
  timelineOrder: [],
  timelineSolved: false,
  hintLevel: {},
  answers: {},
  gameFinished: false,
  setPhase: (phase) => set({ phase, selected: null, archiveOpen: false, newEvidence: null }),
  inspect: (selected) => set({ selected, archiveOpen: false, newEvidence: null }),
  closeInspection: () => set({ selected: null }),
  setArchiveOpen: (archiveOpen) => set({ archiveOpen, selected: null, newEvidence: null }),
  collect: (id) => set((state) => state.collected.includes(id)
    ? { newEvidence: null }
    : { collected: [...state.collected, id], newEvidence: id }),
  observe: (id) => set((state) => {
    const phase = state.phase;
    const seen = state.observed[phase] ?? [];
    return seen.includes(id) ? state : { observed: { ...state.observed, [phase]: [...seen, id] } };
  }),
  connect: (id) => set((state) => state.connected.includes(id) ? state : { connected: [...state.connected, id] }),
  setTimelineOrder: (order) => set({ timelineOrder: order }),
  solveTimeline: () => set({ timelineSolved: true }),
  requestHint: (topic) => set((state) => {
    const current = state.hintLevel[topic] ?? 0;
    return { hintLevel: { ...state.hintLevel, [topic]: current + 1 } };
  }),
  answerQuestion: (id, option) => set((state) => ({ answers: { ...state.answers, [id]: option } })),
  finishGame: () => set({ gameFinished: true }),
  dismissNewEvidence: () => set({ newEvidence: null }),
}), {
  name: "echoes-investigation-v4",
  version: 4,
  storage: createJSONStorage(() => localStorage),
  skipHydration: true,
  partialize: ({ phase, observed, collected, connected, timelineOrder, timelineSolved, hintLevel, answers, gameFinished }) => ({ phase, observed, collected, connected, timelineOrder, timelineSolved, hintLevel, answers, gameFinished }),
}));
