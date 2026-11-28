import React, { useMemo } from 'react';
import { PROBLEMS } from '../../data/problems';
import { useTrainerStore, type AutoPlaySpeed } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { KatexMath, MixedLatexText } from '../common/KatexMath';
import { KEY_LABELS } from './keyLabels';
import {
  CheckCircle2,
  Lightbulb,
  Play,
  Pause,
  RotateCcw,
  RefreshCw,
  ArrowRight,
  Search,
  Sparkles,
} from 'lucide-react';

interface WalkthroughPanelProps {
  onSyncToStepStart: (stepIdx: number) => void;
  onReplayStep: () => void;
  onStartAutoPlay: () => void;
  onStopAutoPlay: () => void;
  wrongKeyNotice?: string | null;
}

export const WalkthroughPanel: React.FC<WalkthroughPanelProps> = ({
  onSyncToStepStart,
  onReplayStep,
  onStartAutoPlay,
  onStopAutoPlay,
  wrongKeyNotice = null,
}) => {
  const t = useTrainerStore();
  const dict = t.locale === 'vi' ? vi : en;

  const filteredProblems = useMemo(() => {
    return PROBLEMS.filter((p) => {
      if (t.levelFilter !== 'all' && p.level !== t.levelFilter) return false;
      if (t.topicFilter !== 'all' && p.topicKey !== t.topicFilter) return false;
      if (t.searchQuery.trim()) {
        const q = t.searchQuery.toLowerCase();
        const hay = `${p.title.vi} ${p.title.en} ${p.topic.vi} ${p.topic.en} ${p.modeFocus}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [t.levelFilter, t.topicFilter, t.searchQuery]);

  const topics = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of PROBLEMS) {
      if (t.levelFilter !== 'all' && p.level !== t.levelFilter) continue;
      map.set(p.topicKey, p.topic[t.locale]);
    }
    return Array.from(map.entries());
  }, [t.levelFilter, t.locale]);

  const problem = PROBLEMS.find((p) => p.id === t.activeProblemId) ?? PROBLEMS[0];
  const activeStep = problem.steps[t.activeStepIndex] ?? problem.steps[0];
  const isStepDone =
    t.completedSteps.includes(t.activeStepIndex) ||
    t.currentKeyIndex >= activeStep.expectedKeys.length;
  const chosenOpt = t.solvedOptions[problem.id];

  return (
    <div className="space-y-4">
      {/* Filter & Problem Selector Card */}
      <div
        className="rounded-2xl border p-4 space-y-3"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'high_school', 'university'] as const).map((lvl) => {
            const active = t.levelFilter === lvl;
            const label =
              lvl === 'all' ? dict.levelAll : lvl === 'high_school' ? dict.levelHS : dict.levelUni;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => t.setLevelFilter(lvl)}
                className="px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer"
                style={{
                  borderColor: active ? 'var(--accent-orange)' : 'var(--border-subtle)',
                  backgroundColor: active ? 'var(--accent-orange)' : 'var(--bg-panel-elevated)',
                  color: active ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                {label}
              </button>
            );
          })}

          <select
            value={t.topicFilter}
            onChange={(e) => t.setTopicFilter(e.target.value)}
            className="px-2.5 py-1 rounded-lg text-xs border outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-panel-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="all">{dict.topicAll}</option>
            {topics.map(([k, lbl]) => (
              <option key={k} value={k}>
                {lbl}
              </option>
            ))}
          </select>

          <div className="relative flex-1 min-w-[160px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={t.searchQuery}
              onChange={(e) => t.setSearchQuery(e.target.value)}
              placeholder={dict.searchPlaceholder}
              className="w-full pl-8 pr-3 py-1 rounded-lg text-xs border outline-none"
              style={{
                backgroundColor: 'var(--bg-panel-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        {/* Problem List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[168px] overflow-y-auto pr-1">
          {filteredProblems.map((p) => {
            const selected = p.id === problem.id;
            const done = t.completedProblemIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  t.selectProblem(p.id);
                  onSyncToStepStart(0);
                }}
                className="flex items-start justify-between gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer"
                style={{
                  borderColor: selected ? 'var(--accent-orange)' : 'var(--border-subtle)',
                  backgroundColor: selected ? 'rgba(249,115,22,0.12)' : 'var(--bg-panel-elevated)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono-tech font-bold uppercase bg-orange-500/15 text-orange-400">
                      {p.modeFocus}
                    </span>
                    <span className="text-[10px] opacity-65 font-mono-tech">
                      {p.level === 'high_school' ? dict.levelHS : dict.levelUni}
                    </span>
                  </div>
                  <div className="text-xs font-medium truncate">{p.title[t.locale]}</div>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Problem Card */}
      <div
        className="rounded-2xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono-tech font-bold uppercase bg-orange-500 text-white">
              {problem.modeFocus}
            </span>
            <span
              className="px-2 py-0.5 rounded-md text-[10px] font-medium border"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
            >
              {problem.topic[t.locale]}
            </span>
            <span className="text-[11px] opacity-65">{problem.sourceTag[t.locale]}</span>
          </div>
          <span className="text-[10px] font-mono-tech uppercase px-2 py-0.5 rounded border opacity-75" style={{ borderColor: 'var(--border-subtle)' }}>
            {dict.difficulty[problem.difficulty]}
          </span>
        </div>

        <h2 className="text-base sm:text-lg font-bold leading-snug">{problem.title[t.locale]}</h2>

        <div
          className="p-4 rounded-xl border text-sm sm:text-base leading-relaxed"
          style={{ backgroundColor: 'var(--bg-panel-elevated)', borderColor: 'var(--border-subtle)' }}
        >
          <MixedLatexText text={problem.statementLatex[t.locale]} />
        </div>

        {/* 4 Interactive Answer Choices */}
        <div className="space-y-2">
          <div className="text-xs font-medium opacity-75">{dict.chooseAnswerPrompt}</div>
          <div className="grid grid-cols-2 gap-2">
            {problem.options.map((opt) => {
              const isChosen = chosenOpt === opt.label;
              const isRight = opt.label === problem.correctOption;
              let border = 'var(--border-subtle)';
              let bg = 'var(--bg-panel-elevated)';
              if (isChosen) {
                border = isRight ? '#10b981' : '#ef4444';
                bg = isRight ? 'rgba(16,185,129,0.14)' : 'rgba(239,68,68,0.14)';
              }
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => t.chooseOption(problem.id, opt.label, isRight)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition cursor-pointer hover:border-orange-500/60"
                  style={{ borderColor: border, backgroundColor: bg }}
                >
                  <span className="w-6 h-6 rounded-md font-mono-tech text-xs font-bold flex items-center justify-center border shrink-0" style={{ borderColor: 'var(--border-strong)' }}>
                    {opt.label}
                  </span>
                  <span className="text-sm overflow-x-auto">
                    <KatexMath latex={opt.latex} />
                  </span>
                </button>
              );
            })}
          </div>
          {chosenOpt && (
            <div
              className={`text-xs font-medium px-3 py-2 rounded-lg ${
                chosenOpt === problem.correctOption
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-red-500/15 text-red-400 border border-red-500/30'
              }`}
            >
              {chosenOpt === problem.correctOption ? dict.correctAnswer : dict.wrongAnswer}
            </div>
          )}
        </div>

        {/* Trick Summary Callout */}
        <div
          className="rounded-xl border-l-4 border-l-orange-500 border p-3.5 text-xs sm:text-sm leading-relaxed"
          style={{
            backgroundColor: 'rgba(249,115,22,0.06)',
            borderColor: 'var(--border-subtle)',
            borderLeftColor: 'var(--accent-orange)',
          }}
        >
          <div className="flex items-center gap-1.5 font-bold text-orange-400 mb-1 text-xs uppercase tracking-wider">
            <Lightbulb className="w-4 h-4" />
            {dict.trickBoxTitle}
          </div>
          <MixedLatexText text={problem.trickSummary[t.locale]} />
        </div>
      </div>

      {/* Step-by-Step Interactive Walkthrough */}
      <div
        className="rounded-2xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-orange-500" />
            {dict.stepsTitle}
          </h3>
          <div className="flex items-center gap-1">
            {([0.5, 1, 1.5] as AutoPlaySpeed[]).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => t.setAutoPlaySpeed(sp)}
                className="px-2 py-0.5 rounded text-[10px] font-mono-tech border cursor-pointer"
                style={{
                  borderColor: t.autoPlaySpeed === sp ? 'var(--accent-orange)' : 'var(--border-subtle)',
                  backgroundColor: t.autoPlaySpeed === sp ? 'rgba(249,115,22,0.2)' : 'transparent',
                }}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {problem.steps.map((step, idx) => {
            const isActive = idx === t.activeStepIndex;
            const done = t.completedSteps.includes(idx);

            return (
              <div
                key={step.stepNumber}
                className="rounded-xl border p-3.5 transition"
                style={{
                  borderColor: isActive ? 'var(--accent-orange)' : done ? 'rgba(16,185,129,0.5)' : 'var(--border-subtle)',
                  backgroundColor: isActive ? 'var(--bg-panel-elevated)' : 'transparent',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    t.selectStep(idx);
                    onSyncToStepStart(idx);
                  }}
                  className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-mono-tech font-bold flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-emerald-500 text-black'
                          : isActive
                          ? 'bg-orange-500 text-white'
                          : 'border opacity-70'
                      }`}
                    >
                      {done ? '✓' : step.stepNumber}
                    </span>
                    <span className="text-sm font-semibold">{step.title[t.locale]}</span>
                  </div>
                  <span className="text-[10px] font-mono-tech opacity-65 shrink-0">
                    {isActive
                      ? `${Math.min(t.currentKeyIndex, step.expectedKeys.length)}/${step.expectedKeys.length}`
                      : `${step.expectedKeys.length} ${dict.keysUnit}`}
                  </span>
                </button>

                {isActive && (
                  <div className="mt-3 space-y-3 pl-8">
                    <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                      <MixedLatexText text={step.explanation[t.locale]} />
                    </p>

                    {wrongKeyNotice && (
                      <div className="text-xs font-mono-tech px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-400">
                        {wrongKeyNotice}
                      </div>
                    )}

                    {/* Interactive Keystroke Chips */}
                    <div className="flex flex-wrap gap-1">
                      {step.expectedKeys.map((kId, kIdx) => {
                        const pressed = kIdx < t.currentKeyIndex;
                        const current = kIdx === t.currentKeyIndex;
                        return (
                          <span
                            key={`${kId}-${kIdx}`}
                            className={`px-2 py-0.5 rounded font-mono-tech text-[11px] font-semibold border transition ${
                              pressed
                                ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-400'
                                : current
                                ? 'bg-orange-500 text-white border-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.5)]'
                                : 'opacity-65'
                            }`}
                            style={!pressed && !current ? { borderColor: 'var(--border-strong)' } : undefined}
                          >
                            {KEY_LABELS[kId]}
                          </span>
                        );
                      })}
                    </div>

                    {/* Expected Result Hint */}
                    <div
                      className="text-xs font-mono-tech px-3 py-1.5 rounded-lg border"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-panel)' }}
                    >
                      <span className="opacity-65 mr-1.5">{dict.expectedHint}</span>
                      <span className="text-orange-400 font-semibold">{step.expectedResultHint[t.locale]}</span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {!t.isAutoPlaying ? (
                        <button
                          type="button"
                          onClick={onStartAutoPlay}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer transition"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {dict.watchAutoPlay}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onStopAutoPlay}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer transition"
                        >
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          {dict.stopAutoPlay}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={onReplayStep}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium hover:border-orange-500/60 cursor-pointer"
                        style={{ borderColor: 'var(--border-strong)' }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {dict.replayStep}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSyncToStepStart(idx)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium hover:border-orange-500/60 cursor-pointer"
                        style={{ borderColor: 'var(--border-strong)' }}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        {dict.syncToStep}
                      </button>

                      {isStepDone && idx < problem.steps.length - 1 && (
                        <button
                          type="button"
                          onClick={() => t.selectStep(idx + 1)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer ml-auto"
                        >
                          {dict.nextStep}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
