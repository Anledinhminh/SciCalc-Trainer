import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PROBLEMS } from '../../data/problems';
import { PROCEDURAL_TEMPLATES } from '../../data/proceduralTemplates';
import { useTrainerStore, type AutoPlaySpeed } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import type { KeyId } from '../../types/keyIds';
import { KatexMath, MixedLatexText } from '../common/KatexMath';
import { KEY_LABELS } from './keyLabels';
import {
  Play,
  Pause,
  RotateCcw,
  RefreshCw,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  Shuffle,
  X,
} from 'lucide-react';

interface WalkthroughPanelProps {
  onSyncToStepStart: (stepIdx: number) => void;
  onReplayStep: () => void;
  onStartAutoPlay: () => void;
  onStopAutoPlay: () => void;
  wrongKeyNotice?: string | null;
}

function getHardwareChipClass(kId: KeyId, pressed: boolean, current: boolean): string {
  if (pressed) {
    return 'bg-emerald-500/15 border-emerald-500/50 text-emerald-500';
  }
  if (current) {
    return 'bg-[#e85d2a] text-white border-[#e85d2a] shadow-[0_0_0_2px_rgba(232,93,42,0.3)]';
  }
  if (kId === 'KEY_SHIFT') return 'border-amber-500/50 text-amber-500 bg-amber-500/10';
  if (kId === 'KEY_ALPHA') return 'border-rose-400/50 text-rose-400 bg-rose-500/10';
  if (kId === 'KEY_AC' || kId === 'KEY_DEL') return 'border-[#e85d2a]/45 text-[#e85d2a] bg-[#e85d2a]/8';
  return 'opacity-80';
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

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('any');

  const hsCount = PROBLEMS.filter((p) => p.level === 'high_school').length;
  const uniCount = PROBLEMS.filter((p) => p.level === 'university').length;

  const isDynamic = t.dynamicProblem !== null;
  const problem = t.dynamicProblem ?? PROBLEMS.find((p) => p.id === t.activeProblemId) ?? PROBLEMS[0];
  const problemGlobalIdx = PROBLEMS.findIndex((p) => p.id === problem.id);
  const currentFilteredIdx = filteredProblems.findIndex((p) => p.id === problem.id);
  const activeStep = problem.steps[t.activeStepIndex] ?? problem.steps[0];
  const isStepDone =
    t.completedSteps.includes(t.activeStepIndex) ||
    t.currentKeyIndex >= activeStep.expectedKeys.length;
  const chosenOpt = t.solvedOptions[problem.id];
  const activePillRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activePillRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }, [problem.id]);

  const handleSelectProblem = (id: string) => {
    t.selectProblem(id);
    onSyncToStepStart(0);
  };

  const handleGenerateRandom = async (templateOverride?: string) => {
    const tpl = templateOverride ?? selectedTemplateId;
    const { generateProceduralProblem } = await import('../../data/proceduralGenerator');
    const generated = generateProceduralProblem(tpl === 'any' ? undefined : tpl);
    t.setDynamicProblem(generated);
    onSyncToStepStart(0);
  };

  const goRelativeProblem = (delta: number) => {
    const list = filteredProblems.length > 0 ? filteredProblems : PROBLEMS;
    const idx = list.findIndex((p) => p.id === problem.id);
    const nextIdx = (idx + delta + list.length) % list.length;
    handleSelectProblem(list[nextIdx].id);
  };

  return (
    <div className="space-y-6">
      {/* 1. EDITORIAL INDEX & FILTER STRIP (Flat Swiss Hairlines — Zero Card-in-Card) */}
      <section className="space-y-3 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Underline Level Tabs */}
          <div className="flex items-center gap-4 text-xs font-medium">
            {([
              ['all', `${dict.levelAll} (${PROBLEMS.length})`],
              ['high_school', `${dict.levelHS} (${hsCount})`],
              ['university', `${dict.levelUni} (${uniCount})`],
            ] as const).map(([lvl, label]) => {
              const active = t.levelFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => t.setLevelFilter(lvl)}
                  className="pb-1.5 border-b-2 transition cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Inline Topic Select + Hairline Search */}
          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <select
              aria-label={dict.topicAll}
              value={t.topicFilter}
              onChange={(e) => t.setTopicFilter(e.target.value)}
              className="px-2 py-1 rounded-md text-xs border outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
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

            <div className="relative w-36 sm:w-44">
              <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 opacity-45" />
              <input
                type="text"
                value={t.searchQuery}
                onChange={(e) => t.setSearchQuery(e.target.value)}
                placeholder={dict.searchPlaceholder}
                className="w-full pl-7 pr-2 py-1 rounded-md text-xs border outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Crisp Numbered Problem Index Strip (01 .. 12) with Pinned Prev/Next Controls */}
        <div className="flex items-center gap-2">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto flex-1 min-w-0">
            {filteredProblems.map((p) => {
              const gIdx = PROBLEMS.findIndex((item) => item.id === p.id) + 1;
              const selected = p.id === problem.id;
              const done = t.completedProblemIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  ref={selected ? activePillRef : undefined}
                  type="button"
                  onClick={() => handleSelectProblem(p.id)}
                  title={`${String(gIdx).padStart(2, '0')} · ${p.title[t.locale]}`}
                  className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-left transition cursor-pointer shrink-0"
                  style={{
                    borderColor: selected ? 'var(--accent)' : 'var(--border-hairline)',
                    backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <span
                    className="font-mono-tech text-[11px] font-bold"
                    style={{ color: selected ? 'var(--accent)' : 'var(--text-primary)' }}
                  >
                    {String(gIdx).padStart(2, '0')}
                  </span>
                  <span
                    className="font-mono-tech text-[9.5px] uppercase tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {p.modeFocus}
                  </span>
                  {done && (
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: 'var(--success)' }}
                      aria-label={dict.completedBadge}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {filteredProblems.length > 1 && (
            <div className="flex items-center gap-1 shrink-0 pl-1 border-l" style={{ borderColor: 'var(--border-hairline)' }}>
              <button
                type="button"
                aria-label={t.locale === 'vi' ? 'Bài trước' : 'Previous problem'}
                title={t.locale === 'vi' ? 'Bài trước' : 'Previous problem'}
                onClick={() => goRelativeProblem(-1)}
                className="p-1.5 rounded-md border cursor-pointer hover:opacity-80"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={t.locale === 'vi' ? 'Bài tiếp theo' : 'Next problem'}
                title={t.locale === 'vi' ? 'Bài tiếp theo' : 'Next problem'}
                onClick={() => goRelativeProblem(1)}
                className="p-1.5 rounded-md border cursor-pointer hover:opacity-80"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Infinite Procedural Practice Generator Strip (#2) */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span
              className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.1em] shrink-0"
              style={{ color: 'var(--accent)' }}
            >
              ∞ {t.locale === 'vi' ? 'Đề vô hạn' : 'Infinite Drill'}
            </span>
            <select
              aria-label={t.locale === 'vi' ? 'Chọn dạng sinh đề ngẫu nhiên' : 'Select procedural template'}
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
              className="px-2 py-1 rounded-md text-xs border outline-none cursor-pointer min-w-0 flex-1 sm:max-w-[230px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="any">
                {t.locale === 'vi' ? 'Ngẫu nhiên tất cả (10 dạng THPT & ĐH)' : 'Random Any (10 HS & Uni Templates)'}
              </option>
              {PROCEDURAL_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  [{tpl.level === 'high_school' ? (t.locale === 'vi' ? 'THPT' : 'HS') : (t.locale === 'vi' ? 'ĐH' : 'UNI')}] {tpl.label[t.locale]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleGenerateRandom()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-white cursor-pointer transition hover:opacity-90"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Shuffle className="w-3.5 h-3.5" />
              {t.locale === 'vi' ? 'Sinh đề mới' : 'New Random'}
            </button>
            {isDynamic && (
              <button
                type="button"
                onClick={() => handleSelectProblem(PROBLEMS[0].id)}
                title={t.locale === 'vi' ? 'Quay về 26 bài mẫu gốc' : 'Back to 26 curated problems'}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs border cursor-pointer hover:opacity-80"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                <X className="w-3 h-3" />
                {t.locale === 'vi' ? '26 bài gốc' : '26 Core'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL EXAM MONOGRAPH SHEET */}
      <article className="space-y-5">
        {/* Monospace Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.1em]">
          <div className="flex items-center gap-2 flex-wrap">
            <span style={{ color: 'var(--accent)' }} className="font-bold">
              {isDynamic
                ? problem.id.startsWith('custom-')
                  ? t.locale === 'vi'
                    ? 'SHARED RECIPE'
                    : 'SHARED RECIPE'
                  : '∞ RANDOM'
                : `${String(problemGlobalIdx + 1).padStart(2, '0')} / ${String(PROBLEMS.length).padStart(2, '0')}`}
            </span>
            <span className="opacity-30">·</span>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {problem.modeFocus}
            </span>
            <span className="opacity-30">·</span>
            <span style={{ color: 'var(--text-secondary)' }}>{problem.topic[t.locale]}</span>
            <span className="opacity-30 hidden sm:inline">·</span>
            <span className="hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
              {problem.sourceTag[t.locale]}
            </span>
          </div>
          <span style={{ color: 'var(--text-muted)' }}>
            {currentFilteredIdx >= 0 ? dict.difficulty[problem.difficulty] : dict.difficulty[problem.difficulty]}
          </span>
        </div>

        {/* High-Craft Editorial Serif Headline */}
        <h1 className="font-display text-2xl sm:text-[27px] font-semibold leading-[1.2] tracking-[-0.015em]">
          {problem.title[t.locale]}
        </h1>

        {/* Open Statement Block with Crisp Architectural Accent Rule (No Nested Gray Box!) */}
        <div
          className="pl-4 py-1 border-l-2 text-[15px] sm:text-base leading-[1.75]"
          style={{ borderColor: 'var(--accent)', color: 'var(--text-primary)' }}
        >
          <MixedLatexText text={problem.statementLatex[t.locale]} />
        </div>

        {/* Clean 2×2 Swiss Multiple-Choice Grid */}
        <div className="space-y-2.5 pt-1">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
            {dict.chooseAnswerPrompt}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {problem.options.map((opt) => {
              const isChosen = chosenOpt === opt.label;
              const isRight = opt.label === problem.correctOption;
              let border = 'var(--border-hairline)';
              let bg = 'var(--bg-surface)';
              if (isChosen) {
                border = isRight ? 'var(--success)' : '#ef4444';
                bg = isRight ? 'var(--success-soft)' : 'rgba(239, 68, 68, 0.1)';
              }
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => t.chooseOption(problem.id, opt.label, isRight)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-md border text-left transition cursor-pointer hover:border-[var(--accent)]"
                  style={{ borderColor: border, backgroundColor: bg }}
                >
                  <span
                    className="font-mono-tech text-xs font-bold w-6 h-6 rounded-[4px] flex items-center justify-center border shrink-0"
                    style={{
                      borderColor: isChosen && isRight ? 'var(--success)' : 'var(--border-strong)',
                      color: isChosen && isRight ? 'var(--success)' : 'var(--text-secondary)',
                    }}
                  >
                    {opt.label}
                  </span>
                  <span className="text-[14.5px] overflow-x-auto">
                    <KatexMath latex={opt.latex} />
                  </span>
                </button>
              );
            })}
          </div>

          {chosenOpt && (
            <div
              className="text-xs font-medium pt-1 flex items-center gap-2"
              style={{ color: chosenOpt === problem.correctOption ? 'var(--success)' : '#ef4444' }}
            >
              <span className="font-mono-tech font-bold">
                {chosenOpt === problem.correctOption ? '✓' : '×'}
              </span>
              <span>
                {chosenOpt === problem.correctOption ? dict.correctAnswer : dict.wrongAnswer}
              </span>
            </div>
          )}
        </div>

        {/* Editorial Marginalia Callout (Top & Bottom Hairline — Zero Glowing SaaS Alert Box) */}
        <div
          className="py-3.5 border-y space-y-1 text-[13.5px] leading-relaxed"
          style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
        >
          <div
            className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em]"
            style={{ color: 'var(--accent)' }}
          >
            // {dict.trickBoxTitle}
          </div>
          <p>
            <MixedLatexText text={problem.trickSummary[t.locale]} />
          </p>
        </div>
      </article>

      {/* 3. PRECISION INTERACTIVE KEYSTROKE TIMELINE */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
            {dict.stepsTitle}
          </h2>
          <div
            className="inline-flex items-center border rounded-md p-0.5 font-mono-tech text-[10px]"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
          >
            {([0.25, 0.5, 1, 1.5] as AutoPlaySpeed[]).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => t.setAutoPlaySpeed(sp)}
                className="px-2 py-0.5 rounded-[3px] cursor-pointer transition font-semibold"
                style={
                  t.autoPlaySpeed === sp
                    ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-app)' }
                    : { color: 'var(--text-muted)' }
                }
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y border-t" style={{ borderColor: 'var(--border-hairline)' }}>
          {problem.steps.map((step, idx) => {
            const isActive = idx === t.activeStepIndex;
            const done = t.completedSteps.includes(idx);

            return (
              <div
                key={step.stepNumber}
                className="py-3.5 transition"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    t.selectStep(idx);
                    onSyncToStepStart(idx);
                  }}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-6 h-6 rounded-[4px] font-mono-tech text-[11px] font-bold flex items-center justify-center shrink-0 border transition"
                      style={
                        done
                          ? { backgroundColor: 'var(--success)', borderColor: 'var(--success)', color: '#fff' }
                          : isActive
                          ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: '#fff' }
                          : { borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }
                      }
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : String(step.stepNumber).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-[14.5px] font-semibold transition ${
                        isActive ? '' : 'opacity-70 group-hover:opacity-100'
                      }`}
                    >
                      {step.title[t.locale]}
                    </span>
                  </div>
                  <span className="font-mono-tech text-[10.5px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {isActive
                      ? `${Math.min(t.currentKeyIndex, step.expectedKeys.length)}/${step.expectedKeys.length}`
                      : `${step.expectedKeys.length} ${dict.keysUnit}`}
                  </span>
                </button>

                {isActive && (
                  <div className="mt-3 pl-9 space-y-3.5">
                    <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      <MixedLatexText text={step.explanation[t.locale]} />
                    </p>

                    {wrongKeyNotice && (
                      <div className="text-xs font-mono-tech px-3 py-1.5 rounded-md border border-amber-500/45 bg-amber-500/10 text-amber-500">
                        {wrongKeyNotice}
                      </div>
                    )}

                    {/* Hardware-Matched Keystroke Sequence Strip */}
                    <div className="flex flex-wrap gap-1.5">
                      {step.expectedKeys.map((kId, kIdx) => {
                        const pressed = kIdx < t.currentKeyIndex;
                        const current = kIdx === t.currentKeyIndex;
                        return (
                          <span
                            key={`${kId}-${kIdx}`}
                            className={`px-2 py-0.5 rounded-[4px] font-mono-tech text-[11px] font-semibold border transition ${getHardwareChipClass(
                              kId,
                              pressed,
                              current
                            )}`}
                            style={
                              !pressed &&
                              !current &&
                              kId !== 'KEY_SHIFT' &&
                              kId !== 'KEY_ALPHA' &&
                              kId !== 'KEY_AC' &&
                              kId !== 'KEY_DEL'
                                ? { borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }
                                : undefined
                            }
                          >
                            {KEY_LABELS[kId]}
                          </span>
                        );
                      })}
                    </div>

                    {/* Expected LCD Output Line */}
                    <div
                      className="flex flex-wrap items-baseline gap-1.5 text-xs font-mono-tech pt-0.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span>{dict.expectedHint}</span>
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {step.expectedResultHint[t.locale]}
                      </span>
                    </div>

                    {/* Sharp Editorial Controls */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {!t.isAutoPlaying ? (
                        <button
                          type="button"
                          onClick={onStartAutoPlay}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-white text-xs font-semibold cursor-pointer transition hover:brightness-110"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {dict.watchAutoPlay}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onStopAutoPlay}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer transition"
                        >
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          {dict.stopAutoPlay}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={onReplayStep}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition hover:opacity-80"
                        style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {dict.replayStep}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSyncToStepStart(idx)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition hover:opacity-80"
                        style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        {dict.syncToStep}
                      </button>

                      {isStepDone && idx < problem.steps.length - 1 && (
                        <button
                          type="button"
                          onClick={() => t.selectStep(idx + 1)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-white text-xs font-semibold cursor-pointer ml-auto transition hover:brightness-110"
                          style={{ backgroundColor: 'var(--success)' }}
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
      </section>
    </div>
  );
};
