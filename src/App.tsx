import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PROBLEMS } from './data/problems';
import { useCalculatorStore } from './store/calculatorStore';
import { useTrainerStore } from './store/trainerStore';
import type { KeyId } from './types/keyIds';
import { vi } from './i18n/vi';
import { en } from './i18n/en';
import { Header } from './components/layout/Header';
import { LegalFooter } from './components/layout/LegalFooter';
import { Calculator } from './components/calculator/Calculator';
import { WalkthroughPanel } from './components/walkthrough/WalkthroughPanel';
import { KEY_LABELS } from './components/walkthrough/keyLabels';

export function App() {
  const trainer = useTrainerStore();
  const dict = trainer.locale === 'vi' ? vi : en;

  const [mobileTab, setMobileTab] = useState<'problem' | 'calculator'>('problem');
  const [autoPressedKey, setAutoPressedKey] = useState<KeyId | null>(null);
  const [wrongKeyNotice, setWrongKeyNotice] = useState<string | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);

  const problem = PROBLEMS.find((p) => p.id === trainer.activeProblemId) ?? PROBLEMS[0];
  const activeStep = problem.steps[trainer.activeStepIndex] ?? problem.steps[0];

  const highlightedKeyId: KeyId | null =
    !trainer.sandboxMode && trainer.currentKeyIndex < activeStep.expectedKeys.length
      ? activeStep.expectedKeys[trainer.currentKeyIndex]
      : null;

  // Sync HTML theme class
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(trainer.theme);
  }, [trainer.theme]);

  const stopAutoPlay = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setAutoPressedKey(null);
    useTrainerStore.getState().setAutoPlaying(false);
  }, []);

  /**
   * Resets calculator and replays all steps strictly before targetStepIdx
   * so the LCD matches the exact starting state of that step.
   */
  const syncToStepStart = useCallback(
    (targetStepIdx: number) => {
      stopAutoPlay();
      setWrongKeyNotice(null);
      const calc = useCalculatorStore.getState();
      calc.resetAll();
      const currentProblem =
        PROBLEMS.find((p) => p.id === useTrainerStore.getState().activeProblemId) ?? PROBLEMS[0];
      for (let i = 0; i < targetStepIdx; i++) {
        for (const kId of currentProblem.steps[i].expectedKeys) {
          useCalculatorStore.getState().pressKey(kId);
        }
      }
      useTrainerStore.getState().resetCurrentStep();
    },
    [stopAutoPlay]
  );

  const handleReplayStep = useCallback(() => {
    syncToStepStart(useTrainerStore.getState().activeStepIndex);
  }, [syncToStepStart]);

  const handleUserKeyPress = useCallback((keyId: KeyId) => {
    const t = useTrainerStore.getState();
    if (t.sandboxMode) return;
    const prob = PROBLEMS.find((p) => p.id === t.activeProblemId) ?? PROBLEMS[0];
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
  }, []);

  const startAutoPlay = useCallback(() => {
    const t = useTrainerStore.getState();
    const prob = PROBLEMS.find((p) => p.id === t.activeProblemId) ?? PROBLEMS[0];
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
      const p = PROBLEMS.find((item) => item.id === state.activeProblemId) ?? PROBLEMS[0];
      const st = p.steps[state.activeStepIndex];
      if (!st || state.currentKeyIndex >= st.expectedKeys.length) {
        stopAutoPlay();
        return;
      }

      const nextKey = st.expectedKeys[state.currentKeyIndex];
      setAutoPressedKey(nextKey);
      useCalculatorStore.getState().pressKey(nextKey);
      state.advanceKey(st.expectedKeys.length, p.steps.length);

      window.setTimeout(() => {
        setAutoPressedKey((prev) => (prev === nextKey ? null : prev));
      }, 150);

      const delay = state.autoPlaySpeed === 0.5 ? 700 : state.autoPlaySpeed === 1.5 ? 280 : 450;
      autoTimerRef.current = window.setTimeout(tick, delay);
    };

    autoTimerRef.current = window.setTimeout(tick, 240);
  }, [stopAutoPlay, syncToStepStart]);

  useEffect(
    () => () => {
      stopAutoPlay();
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
    },
    [stopAutoPlay]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Mobile Tab Switcher (only in Guided Mode) */}
      {!trainer.sandboxMode && (
        <div
          className="lg:hidden sticky top-14 z-20 px-4 py-2 border-b"
          style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-subtle)' }}
        >
          <div
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border"
            style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => setMobileTab('problem')}
              className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                mobileTab === 'problem' ? 'bg-orange-500 text-white' : 'opacity-70'
              }`}
            >
              {dict.tabs.problem}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('calculator')}
              className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                mobileTab === 'calculator' ? 'bg-orange-500 text-white' : 'opacity-70'
              }`}
            >
              {dict.tabs.calculator}
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-3.5">
        {trainer.sandboxMode ? (
          <div className="max-w-lg mx-auto">
            <Calculator />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Problems & Walkthrough */}
            <div className={`lg:col-span-7 ${mobileTab === 'calculator' ? 'hidden lg:block' : 'block'}`}>
              <WalkthroughPanel
                onSyncToStepStart={syncToStepStart}
                onReplayStep={handleReplayStep}
                onStartAutoPlay={startAutoPlay}
                onStopAutoPlay={stopAutoPlay}
                wrongKeyNotice={wrongKeyNotice}
              />
            </div>

            {/* Right Column: Sticky Industrial Scientific Calculator (fits cleanly inside 900px viewport) */}
            <div className={`lg:col-span-5 lg:sticky lg:top-[4.25rem] ${mobileTab === 'problem' ? 'hidden lg:block' : 'block'}`}>
              <Calculator
                highlightedKeyId={highlightedKeyId}
                onUserKeyPress={handleUserKeyPress}
                externalPressedKeyId={autoPressedKey}
              />
            </div>
          </div>
        )}
      </main>

      <LegalFooter />
    </div>
  );
}

export default App;
