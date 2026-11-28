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
import { TrickVault } from './components/tricks/TrickVault';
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
    trainer.activeView === 'guided' && trainer.currentKeyIndex < activeStep.expectedKeys.length
      ? activeStep.expectedKeys[trainer.currentKeyIndex]
      : null;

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
    if (t.activeView !== 'guided') return;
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
  }, [stopAutoPlay, syncToStepStart]);

  const handlePracticeFromTrick = useCallback(
    (problemId: string) => {
      useTrainerStore.getState().selectProblem(problemId);
      useTrainerStore.getState().setActiveView('guided');
      syncToStepStart(0);
      setMobileTab('problem');
    },
    [syncToStepStart]
  );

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

      {/* Mobile Tab Switcher (in Guided & Trick Vault views) */}
      {trainer.activeView !== 'sandbox' && (
        <div
          className="lg:hidden sticky top-13 z-20 px-4 py-2 border-b"
          style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-hairline)' }}
        >
          <div
            className="grid grid-cols-2 gap-1 p-0.5 rounded-md border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            <button
              type="button"
              onClick={() => setMobileTab('problem')}
              className="py-1.5 rounded-[4px] text-xs font-semibold cursor-pointer transition"
              style={
                mobileTab === 'problem'
                  ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-app)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              {trainer.activeView === 'tricks' ? dict.tabs.tricks : dict.tabs.problem}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('calculator')}
              className="py-1.5 rounded-[4px] text-xs font-semibold cursor-pointer transition"
              style={
                mobileTab === 'calculator'
                  ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-app)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              {dict.tabs.calculator}
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-5">
        {trainer.activeView === 'sandbox' ? (
          <div className="drafting-stage py-8 min-h-[calc(100vh-8rem)] flex items-center justify-center rounded-xl my-4 border" style={{ borderColor: 'var(--border-hairline)' }}>
            <Calculator />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Column: Open Swiss Editorial Exam Monograph or Trick Vault */}
            <div
              className={`lg:col-span-7 py-5 lg:pr-9 lg:border-r ${
                mobileTab === 'calculator' ? 'hidden lg:block' : 'block'
              }`}
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              {trainer.activeView === 'tricks' ? (
                <TrickVault onPracticeProblem={handlePracticeFromTrick} />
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

            {/* Right Column: Architectural Drafting Stage with Sticky Handheld SC-X1 */}
            <div
              className={`lg:col-span-5 drafting-stage relative py-5 lg:pl-8 ${
                mobileTab === 'problem' ? 'hidden lg:block' : 'block'
              }`}
            >
              {/* Subtle Architectural Registration Marks */}
              <span className="hidden lg:block absolute top-3 left-3 font-mono-tech text-[10px] opacity-25 select-none" aria-hidden="true">+</span>
              <span className="hidden lg:block absolute top-3 right-3 font-mono-tech text-[10px] opacity-25 select-none" aria-hidden="true">+</span>

              <div className="lg:sticky lg:top-[4.25rem]">
                <Calculator
                  highlightedKeyId={highlightedKeyId}
                  onUserKeyPress={handleUserKeyPress}
                  externalPressedKeyId={autoPressedKey}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <LegalFooter />
    </div>
  );
}

export default App;
