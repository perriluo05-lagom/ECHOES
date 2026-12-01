import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Generic per-case investigation state. Phases and evidence ids are plain strings;
// each case's data layer defines its own unions. Observation stays per phase:
// seeing an object at 07:12 does not mean it was seen at 07:40.
type CaseState = {
  phase: string;
  selected: string | null;
  archiveOpen: boolean;
  collected: string[];
  observed: Partial<Record<string, string[]>>;
  newEvidence: string | null;
  connected: string[];
  timelineOrder: string[];
  timelineSolved: boolean;
  hintLevel: Partial<Record<string, number>>;
  answers: Partial<Record<string, number>>;
  // Hidden evidence found across the case (series variable V1).
  hiddenFound: string[];
  gameFinished: boolean;
  setPhase: (phase: string) => void;
  inspect: (selected: string | null) => void;
  closeInspection: () => void;
  setArchiveOpen: (open: boolean) => void;
  collect: (id: string) => void;
  observe: (id: string) => void;
  connect: (id: string) => void;
  setTimelineOrder: (order: string[]) => void;
  solveTimeline: () => void;
  requestHint: (topic: string) => void;
  answerQuestion: (id: string, option: number) => void;
  findHidden: (id: string) => void;
  finishGame: () => void;
  dismissNewEvidence: () => void;
};

export function createInvestigationStore(storageName: string, version: number, initialPhase: string) {
  return create<CaseState>()(persist((set) => ({
    phase: initialPhase,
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
    hiddenFound: [],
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
    findHidden: (id) => set((state) => state.hiddenFound.includes(id) ? state : { hiddenFound: [...state.hiddenFound, id] }),
    finishGame: () => set({ gameFinished: true }),
    dismissNewEvidence: () => set({ newEvidence: null }),
  }), {
    name: storageName,
    version,
    storage: createJSONStorage(() => localStorage),
    skipHydration: true,
    partialize: ({ phase, observed, collected, connected, timelineOrder, timelineSolved, hintLevel, answers, hiddenFound, gameFinished }) => ({ phase, observed, collected, connected, timelineOrder, timelineSolved, hintLevel, answers, hiddenFound, gameFinished }),
  }));
}

// Case 01 keeps its legacy storage key so existing player progress survives the refactor.
// Each case starts in its own default phase (case01: after; case02: night).
export const useInvestigation = createInvestigationStore("echoes-investigation-v4", 4, "after");
export const useCase02Investigation = createInvestigationStore("echoes-case02-v1", 1, "night");
