import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Calculator as CalcIcon, Eye, Flame, RefreshCw } from 'lucide-react';
import { PROBLEMS } from './data/problems';
import { useCalculatorStore } from './store/calculatorStore';
import { useTrainerStore } from './store/trainerStore';
import type { KeyId } from './types/keyIds';
import type { CalculatorTrick } from './data/tricks';
import { vi } from './i18n/vi';
import { en } from './i18n/en';
import { Header } from './components/layout/Header';
import { LegalFooter } from './components/layout/LegalFooter';
import { Calculator } from './components/calculator/Calculator';
import { WalkthroughPanel } from './components/walkthrough/WalkthroughPanel';
import { KEY_LABELS } from './components/walkthrough/keyLabels';
import { KeystrokeRecorderBar } from './components/recorder/KeystrokeRecorderBar';
import { parseRecipeFromHash, recipeToMathProblemJson } from './utils/recipeCodec';
import { SW_UPDATE_EVENT, applyServiceWorkerUpdate } from './utils/registerSW';

const TrickVault = lazy(() =>
  import('./components/tricks/TrickVault').then((m) => ({ default: m.TrickVault }))
);
const VisualMathInspector = lazy(() =>
  import('./components/visuals/VisualMathInspector').then((m) => ({
    default: m.VisualMathInspector,
  }))
);

function getActiveProblem() {
  const t = useTrainerStore.getState();
  return t.dynamicProblem ?? PROBLEMS.find((p) => p.id === t.activeProblemId) ?? PROBLEMS[0];
}

export function App() {
  const trainer = useTrainerStore();
  const dict = trainer.locale === 'vi' ? vi : en;

  const [mobileTab, setMobileTab] = useState<'calculator' | 'problem' | 'visual' | 'tricks'>('calculator');
  const [swUpdateAvailable, setSwUpdateAvailable] = useState(false);
  const [autoPressedKey, setAutoPressedKey] = useState<KeyId | null>(null);
  const [wrongKeyNotice, setWrongKeyNotice] = useState<string | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);

  // Feature #1: Keystroke Recorder & Shareable Link state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedKeys, setRecordedKeys] = useState<KeyId[]>([]);
  const [recipeTitle, setRecipeTitle] = useState('');
  const [recipeNote, setRecipeNote] = useState('');
  const [isRecorderReplaying, setIsRecorderReplaying] = useState(false);
  const recorderTimerRef = useRef<number | null>(null);

  const problem =
    trainer.dynamicProblem ?? PROBLEMS.find((p) => p.id === trainer.activeProblemId) ?? PROBLEMS[0];
  const activeStep = problem.steps[trainer.activeStepIndex] ?? problem.steps[0];

  const highlightedKeyId: KeyId | null =
    trainer.activeView === 'guided' &&
    !isRecording &&
    trainer.currentKeyIndex < activeStep.expectedKeys.length
      ? activeStep.expectedKeys[trainer.currentKeyIndex]
      : null;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(trainer.theme);
    root.lang = trainer.locale;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', trainer.theme === 'dark' ? '#0d0f12' : '#f5f2ea');
    }
  }, [trainer.theme, trainer.locale]);

  useEffect(() => {
    const onSwUpdate = () => setSwUpdateAvailable(true);
    window.addEventListener(SW_UPDATE_EVENT, onSwUpdate);
    return () => window.removeEventListener(SW_UPDATE_EVENT, onSwUpdate);
  }, []);

  const handleSelectMobileTab = useCallback((tab: 'calculator' | 'problem' | 'visual' | 'tricks') => {
    setMobileTab(tab);
    if (tab === 'problem') {
      useTrainerStore.getState().setActiveView('guided');
    } else if (tab === 'tricks') {
      useTrainerStore.getState().setActiveView('tricks');
    }
  }, []);

  const stopAutoPlay = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setAutoPressedKey(null);
    useTrainerStore.getState().setAutoPlaying(false);
  }, []);

  const stopRecorderReplay = useCallback(() => {
    if (recorderTimerRef.current !== null) {
      window.clearTimeout(recorderTimerRef.current);
      recorderTimerRef.current = null;
    }
    setAutoPressedKey(null);
    setIsRecorderReplaying(false);
  }, []);

  const syncToStepStart = useCallback(
    (targetStepIdx: number) => {
      stopAutoPlay();
      stopRecorderReplay();
      setWrongKeyNotice(null);
      const calc = useCalculatorStore.getState();
      calc.resetAll();
      const currentProblem = getActiveProblem();
      for (let i = 0; i < targetStepIdx; i++) {
        for (const kId of currentProblem.steps[i].expectedKeys) {
          useCalculatorStore.getState().pressKey(kId);
        }
      }
      useTrainerStore.getState().resetCurrentStep();
    },
    [stopAutoPlay, stopRecorderReplay]
  );

  // Decode shared #recipe=<token> link on load / hashchange
  useEffect(() => {
    const loadFromHash = () => {
      const recipe = parseRecipeFromHash(window.location.hash);
      if (!recipe) return;
      setRecipeTitle(recipe.title);
      setRecipeNote(recipe.note ?? '');
      setRecordedKeys(recipe.keys);
      const sharedProblem = recipeToMathProblemJson(recipe);
      useTrainerStore.getState().setDynamicProblem(sharedProblem);
      useTrainerStore.getState().setActiveView('guided');
      useCalculatorStore.getState().resetAll();
    };
    loadFromHash();
    window.addEventListener('hashchange', loadFromHash);
    return () => window.removeEventListener('hashchange', loadFromHash);
  }, []);

  const handleReplayStep = useCallback(() => {
    syncToStepStart(useTrainerStore.getState().activeStepIndex);
  }, [syncToStepStart]);

  const handleUserKeyPress = useCallback(
    (keyId: KeyId) => {
      if (isRecording) {
        setRecordedKeys((prev) => (prev.length < 180 ? [...prev, keyId] : prev));
        return;
      }

      const t = useTrainerStore.getState();
      if (t.activeView !== 'guided') return;
      const prob = getActiveProblem();
      const step = prob.steps[t.activeStepIndex];
      if (!step) return;
      const expected = step.expectedKeys[t.currentKeyIndex];
      if (!expected) return;

      if (keyId === expected) {
        setWrongKeyNotice(null);
        t.advanceKey(step.expectedKeys.length, prob.steps.length);
      } else {
        const currentDict = t.locale === 'vi' ? vi : en;
        setWrongKeyNotice(`${currentDict.wrongKeyHint} [${KEY_LABELS[expected]}]`);
        if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = window.setTimeout(() => setWrongKeyNotice(null), 2600);
      }
    },
    [isRecording]
  );

  const handleToggleRecord = useCallback(() => {
    stopAutoPlay();
    stopRecorderReplay();
    setIsRecording((prev) => {
      const next = !prev;
      if (next) {
        useCalculatorStore.getState().resetAll();
        setRecordedKeys([]);
      }
      return next;
    });
  }, [stopAutoPlay, stopRecorderReplay]);

  const handleReplayRecorded = useCallback(() => {
    if (recordedKeys.length === 0) return;
    stopAutoPlay();
    stopRecorderReplay();
    setIsRecording(false);
    useCalculatorStore.getState().resetAll();
    setIsRecorderReplaying(true);

    let idx = 0;
    const keysCopy = [...recordedKeys];
    const stepTick = () => {
      if (idx >= keysCopy.length) {
        stopRecorderReplay();
        return;
      }
      const nextKey = keysCopy[idx++];
      setAutoPressedKey(nextKey);
      useCalculatorStore.getState().pressKey(nextKey);
      window.setTimeout(() => {
        setAutoPressedKey((prev) => (prev === nextKey ? null : prev));
      }, 190);
      recorderTimerRef.current = window.setTimeout(stepTick, 520);
    };
    recorderTimerRef.current = window.setTimeout(stepTick, 280);
  }, [recordedKeys, stopAutoPlay, stopRecorderReplay]);

  const startAutoPlay = useCallback(() => {
    stopRecorderReplay();
    setIsRecording(false);
    const t = useTrainerStore.getState();
    const prob = getActiveProblem();
    const step = prob.steps[t.activeStepIndex];
    if (!step) return;

    if (t.currentKeyIndex >= step.expectedKeys.length || t.currentKeyIndex === 0) {
      syncToStepStart(t.activeStepIndex);
    }

    setWrongKeyNotice(null);
    setMobileTab('calculator');
    useTrainerStore.getState().setAutoPlaying(true);

    const tick = () => {
      const state = useTrainerStore.getState();
      if (!state.isAutoPlaying) return;
      const p = getActiveProblem();
      const st = p.steps[state.activeStepIndex];
      if (!st || state.currentKeyIndex >= st.expectedKeys.length) {
        stopAutoPlay();
        return;
      }

      const nextKey = st.expectedKeys[state.currentKeyIndex];
      setAutoPressedKey(nextKey);
      useCalculatorStore.getState().pressKey(nextKey);
      state.advanceKey(st.expectedKeys.length, p.steps.length);

      const pressDuration =
        state.autoPlaySpeed === 0.25 ? 320 : state.autoPlaySpeed === 0.5 ? 240 : state.autoPlaySpeed === 1 ? 200 : 160;
      window.setTimeout(() => {
        setAutoPressedKey((prev) => (prev === nextKey ? null : prev));
      }, pressDuration);

      const delay =
        state.autoPlaySpeed === 0.25
          ? 1800
          : state.autoPlaySpeed === 0.5
          ? 1150
          : state.autoPlaySpeed === 1.5
          ? 480
          : 750;
      autoTimerRef.current = window.setTimeout(tick, delay);
    };

    autoTimerRef.current = window.setTimeout(tick, 350);
  }, [stopAutoPlay, stopRecorderReplay, syncToStepStart]);

  const handlePracticeFromTrick = useCallback(
    async (trick: CalculatorTrick) => {
      const { buildTrickGuidedProblem } = await import('./data/trickWalkthroughs');
      const trickProblem = buildTrickGuidedProblem(trick);
      useTrainerStore.getState().selectTrickProblem(trickProblem);
      useTrainerStore.getState().setActiveView('guided');
      syncToStepStart(0);
      setMobileTab('problem');
    },
    [syncToStepStart]
  );

  useEffect(
    () => () => {
      stopAutoPlay();
      stopRecorderReplay();
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
    },
    [stopAutoPlay, stopRecorderReplay]
  );

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Header />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-2.5 sm:px-5 pb-20 lg:pb-0">
        {trainer.activeView === 'sandbox' ? (
          <div
            className="drafting-stage py-4 sm:py-6 px-2.5 sm:px-6 min-h-[calc(100vh-8rem)] grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start rounded-xl my-3 sm:my-4 border"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className={`lg:col-span-5 flex justify-center ${mobileTab === 'visual' ? 'hidden lg:flex' : 'flex'}`}>
              <Calculator
                onUserKeyPress={handleUserKeyPress}
                externalPressedKeyId={autoPressedKey}
              />
            </div>
            <div className="lg:col-span-7 space-y-4">
              <div className={mobileTab === 'visual' ? 'block' : 'hidden lg:block'}>
                <Suspense
                  fallback={
                    <div
                      className="rounded-lg border p-4 text-xs font-mono-tech opacity-60"
                      style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      Loading Visual Inspector...
                    </div>
                  }
                >
                  <VisualMathInspector defaultOpen />
                </Suspense>
              </div>
              <div className={mobileTab === 'calculator' ? 'block' : 'hidden lg:block'}>
                <KeystrokeRecorderBar
                  isRecording={isRecording}
                  recordedKeys={recordedKeys}
                  recipeTitle={recipeTitle}
                  recipeNote={recipeNote}
                  isReplaying={isRecorderReplaying}
                  onToggleRecord={handleToggleRecord}
                  onTitleChange={setRecipeTitle}
                  onNoteChange={setRecipeNote}
                  onUndoKey={() => setRecordedKeys((prev) => prev.slice(0, -1))}
                  onClearKeys={() => {
                    stopRecorderReplay();
                    setRecordedKeys([]);
                  }}
                  onReplay={handleReplayRecorded}
                  onStopReplay={stopRecorderReplay}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Column: Open Swiss Editorial Exam Monograph or Trick Vault */}
            <div
              className={`lg:col-span-7 py-4 sm:py-5 lg:pr-9 lg:border-r ${
                mobileTab === 'problem' || mobileTab === 'tricks' ? 'block' : 'hidden lg:block'
              }`}
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {trainer.activeView === 'tricks' ? (
                <Suspense
                  fallback={
                    <div
                      className="rounded-lg border p-6 text-xs font-mono-tech opacity-60"
                      style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      {trainer.locale === 'vi' ? 'Đang tải Kho 212 Trick Lỏ...' : 'Loading 212 Trick Vault...'}
                    </div>
                  }
                >
                  <TrickVault onPracticeTrick={handlePracticeFromTrick} />
                </Suspense>
              ) : (
                <WalkthroughPanel
                  onSyncToStepStart={syncToStepStart}
                  onReplayStep={handleReplayStep}
                  onStartAutoPlay={startAutoPlay}
                  onStopAutoPlay={stopAutoPlay}
                  wrongKeyNotice={wrongKeyNotice}
                />
              )}
            </div>

            {/* Right Column: Architectural Drafting Stage with Sticky Handheld SC-X1 + Visual Inspector */}
            <div
              className={`lg:col-span-5 drafting-stage relative py-4 sm:py-5 lg:pl-8 ${
                mobileTab === 'calculator' || mobileTab === 'visual' ? 'block' : 'hidden lg:block'
              }`}
            >
              {/* Subtle Architectural Registration Marks */}
              <span className="hidden lg:block absolute top-3 left-3 font-mono-tech text-[10px] opacity-25 select-none" aria-hidden="true">+</span>
              <span className="hidden lg:block absolute top-3 right-3 font-mono-tech text-[10px] opacity-25 select-none" aria-hidden="true">+</span>

              <div className="lg:sticky lg:top-[4.25rem] space-y-3 max-w-[380px] mx-auto">
                <div className={mobileTab === 'visual' ? 'hidden lg:block' : 'block'}>
                  <Calculator
                    highlightedKeyId={highlightedKeyId}
                    onUserKeyPress={handleUserKeyPress}
                    externalPressedKeyId={autoPressedKey}
                  />
                </div>
                {/* Dedicated full-open Visual Inspector when user taps Mobile "Trực quan" tab */}
                {mobileTab === 'visual' && (
                  <div className="lg:hidden">
                    <Suspense
                      fallback={
                        <div
                          className="rounded-lg border p-4 text-xs font-mono-tech opacity-60"
                          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                        >
                          Loading Visual Inspector...
                        </div>
                      }
                    >
                      <VisualMathInspector defaultOpen />
                    </Suspense>
                  </div>
                )}
                {/* Desktop collapsible compact Visual Inspector */}
                <div className="hidden lg:block">
                  <Suspense fallback={null}>
                    <VisualMathInspector defaultOpen={false} compact />
                  </Suspense>
                </div>
                <div className={mobileTab === 'visual' ? 'hidden lg:block' : 'block'}>
                  <KeystrokeRecorderBar
                    isRecording={isRecording}
                    recordedKeys={recordedKeys}
                    recipeTitle={recipeTitle}
                    recipeNote={recipeNote}
                    isReplaying={isRecorderReplaying}
                    onToggleRecord={handleToggleRecord}
                    onTitleChange={setRecipeTitle}
                    onNoteChange={setRecipeNote}
                    onUndoKey={() => setRecordedKeys((prev) => prev.slice(0, -1))}
                    onClearKeys={() => {
                      stopRecorderReplay();
                      setRecordedKeys([]);
                    }}
                    onReplay={handleReplayRecorded}
                    onStopReplay={stopRecorderReplay}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <div className="pb-16 lg:pb-0">
        <LegalFooter />
      </div>

      {/* PWA Update Available Toast */}
      {swUpdateAvailable && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 lg:bottom-4 right-3 left-3 sm:left-auto sm:max-w-sm z-40 rounded-lg border px-3 py-2 shadow-xl flex items-center justify-between gap-2 text-xs font-medium"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--accent-border)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <RefreshCw className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
            <span className="truncate">{dict.pwa.updateReady}</span>
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSwUpdateAvailable(false)}
              className="px-2 py-1 rounded text-[11px] opacity-70 hover:opacity-100 cursor-pointer"
            >
              {dict.pwa.dismiss}
            </button>
            <button
              type="button"
              onClick={applyServiceWorkerUpdate}
              className="px-2.5 py-1 rounded text-[11px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {dict.pwa.reloadNow}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sticky 4-Tab Bottom Navigation Bar (< 1024px) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
        style={{
          backgroundColor:
            trainer.theme === 'dark' ? 'rgba(13, 15, 18, 0.95)' : 'rgba(245, 242, 234, 0.96)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="grid grid-cols-4 max-w-lg mx-auto">
          {(
            [
              ['calculator', dict.tabs.calculator, CalcIcon],
              ['problem', dict.tabs.problemShort, BookOpen],
              ['visual', dict.tabs.visual, Eye],
              ['tricks', dict.tabs.tricksShort, Flame],
            ] as const
          ).map(([id, label, Icon]) => {
            const active = mobileTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectMobileTab(id)}
                aria-current={active ? 'page' : undefined}
                className="mobile-tab-btn min-h-[52px] flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 cursor-pointer transition-colors"
                style={{
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[10.5px] font-semibold leading-tight truncate max-w-full">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
