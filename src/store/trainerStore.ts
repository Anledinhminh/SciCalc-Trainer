import { create } from 'zustand';
import type { EducationLevel, Locale, MathProblem } from '../types/problem';

export type ThemeMode = 'dark' | 'light';
export type AutoPlaySpeed = 0.25 | 0.5 | 1 | 1.5;
export type AppViewMode = 'guided' | 'tricks' | 'sandbox';

interface PersistedData {
  locale: Locale;
  theme: ThemeMode;
  completedProblemIds: string[];
  solvedOptions: Record<string, 'A' | 'B' | 'C' | 'D'>;
}

const STORAGE_KEY = 'scicalc_trainer_v1';

function loadPersisted(): PersistedData {
  try {
    if (typeof window === 'undefined') {
      return { locale: 'vi', theme: 'dark', completedProblemIds: [], solvedOptions: {} };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { locale: 'vi', theme: 'dark', completedProblemIds: [], solvedOptions: {} };
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    return {
      locale: parsed.locale === 'en' ? 'en' : 'vi',
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      completedProblemIds: Array.isArray(parsed.completedProblemIds) ? parsed.completedProblemIds : [],
      solvedOptions: parsed.solvedOptions && typeof parsed.solvedOptions === 'object' ? parsed.solvedOptions : {},
    };
  } catch {
    return { locale: 'vi', theme: 'dark', completedProblemIds: [], solvedOptions: {} };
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
  sandboxMode: boolean;
  legalModalOpen: boolean;

  // Filters
  levelFilter: 'all' | EducationLevel;
  topicFilter: string;
  searchQuery: string;

  // Active Problem & Walkthrough
  activeProblemId: string;
  dynamicProblem: MathProblem | null;
  activeStepIndex: number;
  currentKeyIndex: number;
  completedSteps: number[]; // step indices completed in active problem

  // Auto-play
  isAutoPlaying: boolean;
  autoPlaySpeed: AutoPlaySpeed;

  // Progress persisted
  completedProblemIds: string[];
  solvedOptions: Record<string, 'A' | 'B' | 'C' | 'D'>;

  // Actions
  setLocale: (locale: Locale) => void;
  toggleTheme: () => void;
  setActiveView: (view: AppViewMode) => void;
  setSandboxMode: (sandbox: boolean) => void;
  setLegalModalOpen: (open: boolean) => void;
  setLevelFilter: (level: 'all' | EducationLevel) => void;
  setTopicFilter: (topic: string) => void;
  setSearchQuery: (q: string) => void;
  selectProblem: (id: string) => void;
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
  sandboxMode: false,
  legalModalOpen: false,

  levelFilter: 'all',
  topicFilter: 'all',
  searchQuery: '',

  activeProblemId: 'hs-01-calc-log',
  dynamicProblem: null,
  activeStepIndex: 0,
  currentKeyIndex: 0,
  completedSteps: [],

  isAutoPlaying: false,
  autoPlaySpeed: 1,

  completedProblemIds: initial.completedProblemIds,
  solvedOptions: initial.solvedOptions,

  setLocale: (locale) => {
    const s = get();
    savePersisted({
      locale,
      theme: s.theme,
      completedProblemIds: s.completedProblemIds,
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
      solvedOptions: s.solvedOptions,
    });
    set({ theme: nextTheme });
  },

  setActiveView: (view) => set({ activeView: view, sandboxMode: view === 'sandbox', isAutoPlaying: false }),
  setSandboxMode: (sandbox) => set({ sandboxMode: sandbox, activeView: sandbox ? 'sandbox' : 'guided', isAutoPlaying: false }),
  setLegalModalOpen: (open) => set({ legalModalOpen: open }),
  setLevelFilter: (level) => set({ levelFilter: level, topicFilter: 'all' }),
  setTopicFilter: (topic) => set({ topicFilter: topic }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  selectProblem: (id) =>
    set({
      activeProblemId: id,
      dynamicProblem: null,
      activeStepIndex: 0,
      currentKeyIndex: 0,
      completedSteps: [],
      isAutoPlaying: false,
    }),

  setDynamicProblem: (problem) =>
    set((s) => ({
      dynamicProblem: problem,
      activeProblemId: problem ? problem.id : s.activeProblemId,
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
      if (completedSteps.length >= totalSteps && !completedProblemIds.includes(s.activeProblemId)) {
        completedProblemIds = [...completedProblemIds, s.activeProblemId];
        savePersisted({
          locale: s.locale,
          theme: s.theme,
          completedProblemIds,
          solvedOptions: s.solvedOptions,
        });
      }

      set({
        currentKeyIndex: totalKeysInStep,
        completedSteps,
        completedProblemIds,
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
    const completedProblemIds =
      isCorrect && !s.completedProblemIds.includes(problemId)
        ? [...s.completedProblemIds, problemId]
        : s.completedProblemIds;
    savePersisted({
      locale: s.locale,
      theme: s.theme,
      completedProblemIds,
      solvedOptions,
    });
    set({ solvedOptions, completedProblemIds });
  },
}));
