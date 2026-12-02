import { create } from 'zustand';
import type { EducationLevel, Locale, MathProblem } from '../types/problem';

export type ThemeMode = 'dark' | 'light';
export type AutoPlaySpeed = 0.25 | 0.5 | 1 | 1.5;
export type AppViewMode = 'guided' | 'tricks' | 'sandbox';
export type GuidedSource = 'core' | 'tricks' | 'random';

interface PersistedData {
  locale: Locale;
  theme: ThemeMode;
  completedProblemIds: string[];
  completedTrickIds: string[];
  solvedOptions: Record<string, 'A' | 'B' | 'C' | 'D'>;
}

const STORAGE_KEY = 'scicalc_trainer_v1';

function loadPersisted(): PersistedData {
  try {
    if (typeof window === 'undefined') {
      return { locale: 'vi', theme: 'dark', completedProblemIds: [], completedTrickIds: [], solvedOptions: {} };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { locale: 'vi', theme: 'dark', completedProblemIds: [], completedTrickIds: [], solvedOptions: {} };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    return {
      locale: parsed.locale === 'en' ? 'en' : 'vi',
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      completedProblemIds: Array.isArray(parsed.completedProblemIds) ? parsed.completedProblemIds : [],
      completedTrickIds: Array.isArray(parsed.completedTrickIds) ? parsed.completedTrickIds : [],
      solvedOptions: parsed.solvedOptions && typeof parsed.solvedOptions === 'object' ? parsed.solvedOptions : {},
    };
  } catch {
    return { locale: 'vi', theme: 'dark', completedProblemIds: [], completedTrickIds: [], solvedOptions: {} };
  }
}

function savePersisted(data: PersistedData) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore quota errors
  }
}

export interface TrainerState {
  locale: Locale;
  theme: ThemeMode;
  activeView: AppViewMode;
  guidedSource: GuidedSource;
  sandboxMode: boolean;
  legalModalOpen: boolean;

  // Filters
  levelFilter: 'all' | EducationLevel;
  topicFilter: string;
  searchQuery: string;

  // Active Problem & Walkthrough
  activeProblemId: string;
  activeTrickId: string;
  dynamicProblem: MathProblem | null;
  activeStepIndex: number;
  currentKeyIndex: number;
  completedSteps: number[]; // step indices completed in active problem

  // Auto-play
  isAutoPlaying: boolean;
  autoPlaySpeed: AutoPlaySpeed;

  // Progress persisted
  completedProblemIds: string[];
  completedTrickIds: string[];
  solvedOptions: Record<string, 'A' | 'B' | 'C' | 'D'>;

  // Actions
  setLocale: (locale: Locale) => void;
  toggleTheme: () => void;
  setActiveView: (view: AppViewMode) => void;
  setGuidedSource: (source: GuidedSource) => void;
  setSandboxMode: (sandbox: boolean) => void;
  setLegalModalOpen: (open: boolean) => void;
  setLevelFilter: (level: 'all' | EducationLevel) => void;
  setTopicFilter: (topic: string) => void;
  setSearchQuery: (q: string) => void;
  selectProblem: (id: string) => void;
  selectTrickProblem: (problem: MathProblem) => void;
  setDynamicProblem: (problem: MathProblem | null) => void;
  selectStep: (stepIdx: number) => void;
  advanceKey: (totalKeysInStep: number, totalSteps: number) => void;
  resetCurrentStep: () => void;
  setAutoPlaying: (playing: boolean) => void;
  setAutoPlaySpeed: (speed: AutoPlaySpeed) => void;
  chooseOption: (problemId: string, option: 'A' | 'B' | 'C' | 'D', isCorrect: boolean) => void;
}

const initial = loadPersisted();

export const useTrainerStore = create<TrainerState>((set, get) => ({
  locale: initial.locale,
  theme: initial.theme,
  activeView: 'guided',
  guidedSource: 'core',
  sandboxMode: false,
  legalModalOpen: false,

  levelFilter: 'all',
  topicFilter: 'all',
  searchQuery: '',

  activeProblemId: 'hs-01-calc-log',
  activeTrickId: 'trick-01-asymptote-calc',
  dynamicProblem: null,
  activeStepIndex: 0,
  currentKeyIndex: 0,
  completedSteps: [],

  isAutoPlaying: false,
  autoPlaySpeed: 1,

  completedProblemIds: initial.completedProblemIds,
  completedTrickIds: initial.completedTrickIds,
  solvedOptions: initial.solvedOptions,

  setLocale: (locale) => {
    const s = get();
    savePersisted({
      locale,
      theme: s.theme,
      completedProblemIds: s.completedProblemIds,
      completedTrickIds: s.completedTrickIds,
      solvedOptions: s.solvedOptions,
    });
    set({ locale });
  },

  toggleTheme: () => {
    const s = get();
    const nextTheme: ThemeMode = s.theme === 'dark' ? 'light' : 'dark';
    savePersisted({
      locale: s.locale,
      theme: nextTheme,
      completedProblemIds: s.completedProblemIds,
      completedTrickIds: s.completedTrickIds,
      solvedOptions: s.solvedOptions,
    });
    set({ theme: nextTheme });
  },

  setActiveView: (view) => set({ activeView: view, sandboxMode: view === 'sandbox', isAutoPlaying: false }),
  setGuidedSource: (source) =>
    set({
      guidedSource: source,
      topicFilter: 'all',
      searchQuery: '',
      isAutoPlaying: false,
    }),
  setSandboxMode: (sandbox) => set({ sandboxMode: sandbox, activeView: sandbox ? 'sandbox' : 'guided', isAutoPlaying: false }),
  setLegalModalOpen: (open) => set({ legalModalOpen: open }),
  setLevelFilter: (level) => set({ levelFilter: level, topicFilter: 'all' }),
  setTopicFilter: (topic) => set({ topicFilter: topic }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  selectProblem: (id) =>
    set({
      guidedSource: 'core',
      activeProblemId: id,
      dynamicProblem: null,
      activeStepIndex: 0,
      currentKeyIndex: 0,
      completedSteps: [],
      isAutoPlaying: false,
    }),

  selectTrickProblem: (problem) =>
    set({
      guidedSource: 'tricks',
      dynamicProblem: problem,
      activeProblemId: problem.id,
      activeTrickId: problem.trickMeta?.trickId ?? problem.id,
      activeStepIndex: 0,
      currentKeyIndex: 0,
      completedSteps: [],
      isAutoPlaying: false,
    }),

  setDynamicProblem: (problem) =>
    set((s) => ({
      dynamicProblem: problem,
      guidedSource: problem?.trickMeta ? 'tricks' : problem ? 'random' : 'core',
      activeProblemId: problem ? problem.id : s.activeProblemId,
      activeTrickId: problem?.trickMeta ? problem.trickMeta.trickId : s.activeTrickId,
      activeStepIndex: 0,
      currentKeyIndex: 0,
      completedSteps: [],
      isAutoPlaying: false,
    })),

  selectStep: (stepIdx) =>
    set({
      activeStepIndex: stepIdx,
      currentKeyIndex: 0,
      isAutoPlaying: false,
    }),

  advanceKey: (totalKeysInStep, totalSteps) => {
    const s = get();
    const nextKey = s.currentKeyIndex + 1;
    if (nextKey >= totalKeysInStep) {
      const completedSteps = s.completedSteps.includes(s.activeStepIndex)
        ? s.completedSteps
        : [...s.completedSteps, s.activeStepIndex];

      let completedProblemIds = s.completedProblemIds;
      let completedTrickIds = s.completedTrickIds;
      let shouldPersist = false;

      if (completedSteps.length >= totalSteps) {
        const trickId = s.dynamicProblem?.trickMeta?.trickId;
        if (trickId) {
          if (!completedTrickIds.includes(trickId)) {
            completedTrickIds = [...completedTrickIds, trickId];
            shouldPersist = true;
          }
        } else if (!completedProblemIds.includes(s.activeProblemId)) {
          completedProblemIds = [...completedProblemIds, s.activeProblemId];
          shouldPersist = true;
        }
      }

      if (shouldPersist) {
        savePersisted({
          locale: s.locale,
          theme: s.theme,
          completedProblemIds,
          completedTrickIds,
          solvedOptions: s.solvedOptions,
        });
      }

      set({
        currentKeyIndex: totalKeysInStep,
        completedSteps,
        completedProblemIds,
        completedTrickIds,
        isAutoPlaying: false,
      });
    } else {
      set({ currentKeyIndex: nextKey });
    }
  },

  resetCurrentStep: () => set({ currentKeyIndex: 0, isAutoPlaying: false }),
  setAutoPlaying: (playing) => set({ isAutoPlaying: playing }),
  setAutoPlaySpeed: (speed) => set({ autoPlaySpeed: speed }),

  chooseOption: (problemId, option, isCorrect) => {
    const s = get();
    const solvedOptions = { ...s.solvedOptions, [problemId]: option };
    const isTrick = s.dynamicProblem?.trickMeta?.trickId === problemId || problemId.startsWith('trick-');
    const completedProblemIds =
      isCorrect && !isTrick && !s.completedProblemIds.includes(problemId)
        ? [...s.completedProblemIds, problemId]
        : s.completedProblemIds;
    const completedTrickIds =
      isCorrect && isTrick && !s.completedTrickIds.includes(problemId)
        ? [...s.completedTrickIds, problemId]
        : s.completedTrickIds;
    savePersisted({
      locale: s.locale,
      theme: s.theme,
      completedProblemIds,
      completedTrickIds,
      solvedOptions,
    });
    set({ solvedOptions, completedProblemIds, completedTrickIds });
  },
}));
