import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PROBLEMS } from '../../data/problems';
import { PROCEDURAL_TEMPLATES } from '../../data/proceduralTemplates';
import type { CalculatorTrick } from '../../data/tricks';
import type { MathProblem } from '../../types/problem';
import { useTrainerStore, type AutoPlaySpeed, type GuidedSource } from '../../store/trainerStore';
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
  AlertTriangle,
  Flame,
  Zap,
  Target,
  GraduationCap,
  BookOpen,
} from 'lucide-react';

interface WalkthroughPanelProps {
  onSyncToStepStart: (stepIdx: number) => void;
  onReplayStep: () => void;
  onStartAutoPlay: () => void;
  onStopAutoPlay: () => void;
  wrongKeyNotice?: string | null;
}

// Module-level lazy cache so 212 tricks + walkthrough specs stay in an async chunk
interface TrickEngineBundle {
  tricks: CalculatorTrick[];
  buildTrickGuidedProblem: (trick: CalculatorTrick) => MathProblem;
}
let cachedTrickBundle: TrickEngineBundle | null = null;
let trickBundlePromise: Promise<TrickEngineBundle> | null = null;

async function loadTrickBundle(): Promise<TrickEngineBundle> {
  if (cachedTrickBundle) return cachedTrickBundle;
  if (!trickBundlePromise) {
    trickBundlePromise = Promise.all([
      import('../../data/tricks'),
      import('../../data/trickWalkthroughs'),
    ]).then(([tricksMod, wtMod]) => {
      cachedTrickBundle = {
        tricks: tricksMod.CALCULATOR_TRICKS,
        buildTrickGuidedProblem: wtMod.buildTrickGuidedProblem,
      };
      return cachedTrickBundle;
    });
  }
  return trickBundlePromise;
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

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('any');
  const [trickBundle, setTrickBundle] = useState<TrickEngineBundle | null>(cachedTrickBundle);
  const isLoadingTricks = t.guidedSource === 'tricks' && trickBundle === null;

  // Lazy-load 212 trick catalog when user activates Interactive Tricks tab or opens a trick from TrickVault
  useEffect(() => {
    if (t.guidedSource !== 'tricks' && !t.dynamicProblem?.trickMeta) return;
    if (trickBundle) return;
    let cancelled = false;
    loadTrickBundle()
      .then((bundle) => {
        if (cancelled) return;
        setTrickBundle(bundle);
        // If user switched to the 212 Tricks tab and no trick is loaded yet, activate activeTrickId
        const state = useTrainerStore.getState();
        if (state.guidedSource === 'tricks' && !state.dynamicProblem?.trickMeta) {
          const target =
            bundle.tricks.find((tr) => tr.id === state.activeTrickId) ?? bundle.tricks[0];
          if (target) {
            state.selectTrickProblem(bundle.buildTrickGuidedProblem(target));
            onSyncToStepStart(0);
          }
        }
      })
      .catch(() => {
        // ignore transient dynamic import failure
      });
    return () => {
      cancelled = true;
    };
  }, [t.guidedSource, t.dynamicProblem?.trickMeta, trickBundle, onSyncToStepStart]);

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

  const allTricks = useMemo(() => trickBundle?.tricks ?? [], [trickBundle]);

  const filteredTricks = useMemo(() => {
    return allTricks.filter((tr) => {
      if (t.levelFilter !== 'all' && tr.level !== t.levelFilter) return false;
      if (t.topicFilter !== 'all' && tr.categoryKey !== t.topicFilter) return false;
      if (t.searchQuery.trim()) {
        const q = t.searchQuery.toLowerCase();
        const hay = `#${tr.code} ${tr.code} ${tr.title.vi} ${tr.title.en} ${tr.category.vi} ${tr.category.en} ${tr.modeFocus} ${tr.magicNumbers.vi.join(' ')} ${tr.magicNumbers.en.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allTricks, t.levelFilter, t.topicFilter, t.searchQuery]);

  const topics = useMemo(() => {
    const map = new Map<string, string>();
    if (t.guidedSource === 'tricks') {
      for (const tr of allTricks) {
        if (t.levelFilter !== 'all' && tr.level !== t.levelFilter) continue;
        map.set(tr.categoryKey, tr.category[t.locale]);
      }
    } else {
      for (const p of PROBLEMS) {
        if (t.levelFilter !== 'all' && p.level !== t.levelFilter) continue;
        map.set(p.topicKey, p.topic[t.locale]);
      }
    }
    return Array.from(map.entries());
  }, [t.guidedSource, t.levelFilter, t.locale, allTricks]);

  const hsCount =
    t.guidedSource === 'tricks'
      ? allTricks.filter((tr) => tr.level === 'high_school').length
      : PROBLEMS.filter((p) => p.level === 'high_school').length;
  const uniCount =
    t.guidedSource === 'tricks'
      ? allTricks.filter((tr) => tr.level === 'university').length
      : PROBLEMS.filter((p) => p.level === 'university').length;
  const totalInSource = t.guidedSource === 'tricks' ? allTricks.length || 212 : PROBLEMS.length;

  const isDynamic = t.dynamicProblem !== null;
  const problem = t.dynamicProblem ?? PROBLEMS.find((p) => p.id === t.activeProblemId) ?? PROBLEMS[0];
  const isTrickProblem = Boolean(problem.trickMeta);
  const problemGlobalIdx = PROBLEMS.findIndex((p) => p.id === problem.id);
  const activeStep = problem.steps[t.activeStepIndex] ?? problem.steps[0];
  const isStepDone =
    t.completedSteps.includes(t.activeStepIndex) ||
    t.currentKeyIndex >= activeStep.expectedKeys.length;
  const isAllStepsDone = t.completedSteps.length >= problem.steps.length;
  const chosenOpt = t.solvedOptions[problem.id];
  const activePillRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activePillRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }, [problem.id, t.guidedSource]);

  const handleSelectProblem = useCallback(
    (id: string) => {
      t.selectProblem(id);
      onSyncToStepStart(0);
    },
    [t, onSyncToStepStart]
  );

  const handleSelectTrick = useCallback(
    (trick: CalculatorTrick) => {
      if (!trickBundle) return;
      const prob = trickBundle.buildTrickGuidedProblem(trick);
      t.selectTrickProblem(prob);
      onSyncToStepStart(0);
    },
    [trickBundle, t, onSyncToStepStart]
  );

  const handleGenerateRandom = useCallback(
    async (templateOverride?: string) => {
      const tpl = templateOverride ?? selectedTemplateId;
      const { generateProceduralProblem } = await import('../../data/proceduralGenerator');
      const generated = generateProceduralProblem(tpl === 'any' ? undefined : tpl);
      t.setDynamicProblem(generated);
      onSyncToStepStart(0);
    },
    [selectedTemplateId, t, onSyncToStepStart]
  );

  const handleSwitchGuidedSource = useCallback(
    async (source: GuidedSource) => {
      t.setGuidedSource(source);
      if (source === 'core') {
        const coreProb = PROBLEMS.find((p) => p.id === t.activeProblemId) ?? PROBLEMS[0];
        t.selectProblem(coreProb.id);
        onSyncToStepStart(0);
      } else if (source === 'tricks') {
        const bundle = await loadTrickBundle();
        setTrickBundle(bundle);
        const state = useTrainerStore.getState();
        const target =
          bundle.tricks.find((tr) => tr.id === state.activeTrickId) ?? bundle.tricks[0];
        if (target) {
          state.selectTrickProblem(bundle.buildTrickGuidedProblem(target));
          onSyncToStepStart(0);
        }
      } else {
        if (!t.dynamicProblem || t.dynamicProblem.trickMeta) {
          await handleGenerateRandom();
        }
      }
    },
    [t, onSyncToStepStart, handleGenerateRandom]
  );

  const goRelativeProblem = (delta: number) => {
    const list = filteredProblems.length > 0 ? filteredProblems : PROBLEMS;
    const idx = list.findIndex((p) => p.id === problem.id);
    const nextIdx = (idx + delta + list.length) % list.length;
    handleSelectProblem(list[nextIdx].id);
  };

  const goRelativeTrick = (delta: number) => {
    const list = filteredTricks.length > 0 ? filteredTricks : allTricks;
    if (list.length === 0) return;
    const currentId = problem.trickMeta?.trickId ?? t.activeTrickId;
    const idx = list.findIndex((tr) => tr.id === currentId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
    handleSelectTrick(list[nextIdx]);
  };

  const nextTrickObj = useMemo(() => {
    const list = filteredTricks.length > 0 ? filteredTricks : allTricks;
    if (list.length === 0) return null;
    const currentId = problem.trickMeta?.trickId ?? t.activeTrickId;
    const idx = list.findIndex((tr) => tr.id === currentId);
    return list[(idx + 1 + list.length) % list.length];
  }, [filteredTricks, allTricks, problem.trickMeta?.trickId, t.activeTrickId]);

  const tricksCompletedCount = t.completedTrickIds.length;
  const tricksProgressPct = Math.min(100, Math.round((tricksCompletedCount / 212) * 100));

  const renderTrickSpeedPill = (tag: NonNullable<MathProblem['trickMeta']>['speedTag']) => {
    if (tag === 'vdc') {
      return (
        <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-500/45 text-rose-500 bg-rose-500/10">
          <Flame className="w-2.5 h-2.5" aria-hidden="true" />
          {t.locale === 'vi' ? 'VDC 9+' : '9+ VDC'}
        </span>
      );
    }
    if (tag === 'fast') {
      return (
        <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/40 text-emerald-500 bg-emerald-500/10">
          <Zap className="w-2.5 h-2.5" aria-hidden="true" />
          {t.locale === 'vi' ? '5–10 giây' : '5–10 sec'}
        </span>
      );
    }
    if (tag === 'clutch') {
      return (
        <span
          className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border"
          style={{ borderColor: 'var(--accent-border)', color: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }}
        >
          <Target className="w-2.5 h-2.5" aria-hidden="true" />
          {t.locale === 'vi' ? 'Vận dụng 8+' : 'Exam 8+'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border border-sky-500/40 text-sky-500 bg-sky-500/10">
        <GraduationCap className="w-2.5 h-2.5" aria-hidden="true" />
        {t.locale === 'vi' ? 'Đại học' : 'University'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. GUIDED SOURCE SWITCHER + EDITORIAL INDEX & FILTER STRIP */}
      <section className="space-y-3 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
        {/* Segmented Source Switcher: Bài tập chuẩn (26) | 212 Trick Lỏ (Interactive) | Sinh đề ngẫu nhiên */}
        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-lg border"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
          role="tablist"
          aria-label={t.locale === 'vi' ? 'Nguồn bài luyện tập' : 'Guided practice source'}
        >
          {(
            [
              ['core', dict.guidedTabs.core, BookOpen],
              ['tricks', dict.guidedTabs.tricks, Flame],
              ['random', dict.guidedTabs.random, Shuffle],
            ] as const
          ).map(([src, label, Icon]) => {
            const active = t.guidedSource === src;
            return (
              <button
                key={src}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchGuidedSource(src)}
                className="inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition cursor-pointer min-w-0"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', color: '#fff' }
                    : { color: 'var(--text-secondary)' }
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* 212 Interactive Tricks Progress Bar + Quick Next Trick */}
        {t.guidedSource === 'tricks' && (
          <div className="space-y-1.5 pt-0.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-mono-tech text-[11px]">
                <span className="font-bold" style={{ color: 'var(--success)' }}>
                  {tricksCompletedCount} / 212
                </span>
                <span style={{ color: 'var(--text-secondary)' }}>{dict.tricksProgressLabel}</span>
                <span style={{ color: 'var(--text-muted)' }}>({tricksProgressPct}%)</span>
              </div>
              {nextTrickObj && (
                <button
                  type="button"
                  onClick={() => goRelativeTrick(1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-mono-tech text-[10.5px] font-semibold cursor-pointer transition hover:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {dict.nextTrickBtn} #{nextTrickObj.code}
                  <ArrowRight className="w-3 h-3" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${tricksProgressPct}%`, backgroundColor: 'var(--success)' }}
              />
            </div>
          </div>
        )}

        {/* Filter Row (Shared cleanly for Core 26 & 212 Interactive Tricks) */}
        {t.guidedSource !== 'random' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Underline Level Tabs */}
              <div className="flex items-center gap-4 text-xs font-medium">
                {([
                  ['all', `${dict.levelAll} (${totalInSource})`],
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
                  className="px-2 py-1 rounded-md text-xs border outline-none cursor-pointer max-w-[155px]"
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
                    placeholder={
                      t.guidedSource === 'tricks' ? dict.tricks.searchPlaceholder : dict.searchPlaceholder
                    }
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

            {/* Numbered Index Strip: Core 01..26 OR Interactive Tricks #01..#212 */}
            {t.guidedSource === 'tricks' ? (
              isLoadingTricks ? (
                <div className="py-2 text-xs font-mono-tech opacity-65">{dict.loadingTricks}</div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto flex-1 min-w-0">
                    {filteredTricks.map((tr) => {
                      const selected = problem.trickMeta?.trickId === tr.id;
                      const done = t.completedTrickIds.includes(tr.id);
                      return (
                        <button
                          key={tr.id}
                          ref={selected ? activePillRef : undefined}
                          type="button"
                          onClick={() => handleSelectTrick(tr)}
                          title={`#${tr.code} · ${tr.title[t.locale]}`}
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
                            #{tr.code}
                          </span>
                          <span
                            className="font-mono-tech text-[9.5px] uppercase tracking-wider"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {tr.modeFocus}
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

                  {filteredTricks.length > 1 && (
                    <div
                      className="flex items-center gap-1 shrink-0 pl-1 border-l"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <button
                        type="button"
                        aria-label={dict.prevTrickBtn}
                        title={dict.prevTrickBtn}
                        onClick={() => goRelativeTrick(-1)}
                        className="p-1.5 rounded-md border cursor-pointer hover:opacity-80"
                        style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={dict.nextTrickBtn}
                        title={dict.nextTrickBtn}
                        onClick={() => goRelativeTrick(1)}
                        className="p-1.5 rounded-md border cursor-pointer hover:opacity-80"
                        style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )
            ) : (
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
                  <div
                    className="flex items-center gap-1 shrink-0 pl-1 border-l"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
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
            )}
          </>
        )}

        {/* Infinite Procedural Generator Strip (Shown prominently in Random tab) */}
        {t.guidedSource === 'random' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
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
                className="px-2 py-1 rounded-md text-xs border outline-none cursor-pointer min-w-0 flex-1 sm:max-w-[260px]"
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

            <button
              type="button"
              onClick={() => handleGenerateRandom()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white cursor-pointer transition hover:opacity-90 shrink-0"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Shuffle className="w-3.5 h-3.5" />
              {t.locale === 'vi' ? 'Sinh đề mới' : 'New Random'}
            </button>
          </div>
        )}
      </section>

      {/* 2. EDITORIAL EXAM MONOGRAPH SHEET */}
      <article className="space-y-5">
        {/* Monospace Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.1em]">
          <div className="flex items-center gap-2 flex-wrap">
            <span style={{ color: 'var(--accent)' }} className="font-bold">
              {problem.trickMeta
                ? `TRICK #${problem.trickMeta.code} / 212`
                : isDynamic
                ? problem.id.startsWith('custom-')
                  ? 'SHARED RECIPE'
                  : '∞ RANDOM'
                : `${String(problemGlobalIdx + 1).padStart(2, '0')} / ${String(PROBLEMS.length).padStart(2, '0')}`}
            </span>
            <span className="opacity-30">·</span>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {problem.modeFocus}
            </span>
            <span className="opacity-30">·</span>
            <span style={{ color: 'var(--text-secondary)' }}>{problem.topic[t.locale]}</span>
            {!problem.trickMeta && (
              <>
                <span className="opacity-30 hidden sm:inline">·</span>
                <span className="hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
                  {problem.sourceTag[t.locale]}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {problem.trickMeta && t.completedTrickIds.includes(problem.trickMeta.trickId) && (
              <span
                className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border"
                style={{
                  borderColor: 'var(--success)',
                  color: 'var(--success)',
                  backgroundColor: 'var(--success-soft)',
                }}
              >
                <Check className="w-2.5 h-2.5" aria-hidden="true" />
                {dict.tricks.masteredBadge}
              </span>
            )}
            {problem.trickMeta ? (
              renderTrickSpeedPill(problem.trickMeta.speedTag)
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>{dict.difficulty[problem.difficulty]}</span>
            )}
          </div>
        </div>

        {/* High-Craft Editorial Serif Headline */}
        <h1 className="font-display text-2xl sm:text-[27px] font-semibold leading-[1.2] tracking-[-0.015em]">
          <MixedLatexText text={problem.title[t.locale]} />
        </h1>

        {/* Open Statement Block with Crisp Architectural Accent Rule */}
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

        {/* Editorial Marginalia Callout + Trick Magic Numbers & Trap Warning */}
        <div
          className="py-3.5 border-y space-y-2.5 text-[13.5px] leading-relaxed"
          style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
        >
          <div
            className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em]"
            style={{ color: 'var(--accent)' }}
          >
            // {dict.trickBoxTitle}
          </div>

          {problem.trickMeta && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="font-mono-tech text-[10px] uppercase tracking-wider font-bold"
                style={{ color: 'var(--text-muted)' }}
              >
                {dict.tricks.magicProbes}:
              </span>
              {problem.trickMeta.magicNumbers[t.locale].map((num, idx) => (
                <code
                  key={`${problem.id}-mn-${idx}`}
                  className="px-1.5 py-0.5 rounded-[4px] border font-mono-tech text-[10.5px] font-semibold"
                  style={{
                    borderColor: 'var(--accent-border)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  {num}
                </code>
              ))}
            </div>
          )}

          <p>
            <MixedLatexText text={problem.trickSummary[t.locale]} />
          </p>

          {problem.trickMeta && (
            <div
              className="flex items-start gap-2 px-3 py-2 rounded-md border text-[12.5px] leading-relaxed"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong className="font-mono-tech text-[10.5px] uppercase tracking-wider text-amber-500 mr-1.5">
                  {dict.tricks.trapLabel}:
                </strong>
                <MixedLatexText text={problem.trickMeta.trapWarning[t.locale]} />
              </div>
            </div>
          )}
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

                      {isTrickProblem && isStepDone && idx === problem.steps.length - 1 && nextTrickObj && (
                        <button
                          type="button"
                          onClick={() => goRelativeTrick(1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-white text-xs font-semibold cursor-pointer ml-auto transition hover:brightness-110"
                          style={{ backgroundColor: 'var(--success)' }}
                        >
                          {dict.nextTrickBtn} #{nextTrickObj.code}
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

        {/* Continuous Grind Footer Bar for 212 Interactive Tricks */}
        {isTrickProblem && nextTrickObj && (
          <div
            className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <span className="font-mono-tech text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isAllStepsDone
                ? t.locale === 'vi'
                  ? `✓ Đã hoàn thành Trick #${problem.trickMeta?.code} — tiếp tục cày Trick kế tiếp!`
                  : `✓ Completed Trick #${problem.trickMeta?.code} — continue to the next trick!`
                : t.locale === 'vi'
                ? `Tiến độ: ${tricksCompletedCount} / 212 Tricks đã luyện`
                : `Progress: ${tricksCompletedCount} / 212 Tricks practiced`}
            </span>
            <button
              type="button"
              onClick={() => goRelativeTrick(1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-white text-xs font-semibold cursor-pointer transition hover:brightness-110"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {dict.nextTrickBtn} (#{nextTrickObj.code})
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
