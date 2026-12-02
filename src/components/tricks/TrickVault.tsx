import React, { useMemo, useState } from 'react';
import { CALCULATOR_TRICKS, type CalculatorTrick, type TrickSpeedTag } from '../../data/tricks';
import { useTrainerStore } from '../../store/trainerStore';
import { useCalculatorStore } from '../../store/calculatorStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { MixedLatexText } from '../common/KatexMath';
import { KEY_LABELS } from '../walkthrough/keyLabels';
import type { KeyId } from '../../types/keyIds';
import {
  ArrowRight,
  Calculator as CalcIcon,
  Search,
  AlertTriangle,
  Zap,
  Flame,
  Target,
  GraduationCap,
  ChevronDown,
  Check,
} from 'lucide-react';

interface TrickVaultProps {
  onPracticeTrick: (trick: CalculatorTrick) => void;
}

function getChipTone(kId: KeyId): string {
  if (kId === 'KEY_SHIFT') return 'border-amber-500/50 text-amber-500 bg-amber-500/10';
  if (kId === 'KEY_ALPHA') return 'border-rose-400/50 text-rose-400 bg-rose-500/10';
  if (kId === 'KEY_AC' || kId === 'KEY_DEL') return 'border-[#e85d2a]/45 text-[#e85d2a] bg-[#e85d2a]/8';
  return '';
}

const PAGE_SIZE = 15;

export const TrickVault: React.FC<TrickVaultProps> = ({ onPracticeTrick }) => {
  const { locale, completedTrickIds } = useTrainerStore();
  const setCalcMode = useCalculatorStore((s) => s.setMode);
  const dict = locale === 'vi' ? vi : en;

  const [level, setLevel] = useState<'all' | 'high_school' | 'university'>('all');
  const [tier, setTier] = useState<'all' | TrickSpeedTag>('all');
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const hsCount = CALCULATOR_TRICKS.filter((t) => t.level === 'high_school').length;
  const uniCount = CALCULATOR_TRICKS.filter((t) => t.level === 'university').length;
  const vdcCount = CALCULATOR_TRICKS.filter((t) => t.speedTag === 'vdc').length;
  const clutchCount = CALCULATOR_TRICKS.filter((t) => t.speedTag === 'clutch').length;
  const fastCount = CALCULATOR_TRICKS.filter((t) => t.speedTag === 'fast').length;
  const completedCount = completedTrickIds.length;
  const progressPct = Math.min(100, Math.round((completedCount / CALCULATOR_TRICKS.length) * 100));

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const tr of CALCULATOR_TRICKS) {
      if (level !== 'all' && tr.level !== level) continue;
      map.set(tr.categoryKey, tr.category[locale]);
    }
    return Array.from(map.entries());
  }, [level, locale]);

  const filtered = useMemo(() => {
    return CALCULATOR_TRICKS.filter((tr) => {
      if (level !== 'all' && tr.level !== level) return false;
      if (tier !== 'all' && tr.speedTag !== tier) return false;
      if (category !== 'all' && tr.categoryKey !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${tr.code} ${tr.title.vi} ${tr.title.en} ${tr.trigger.vi} ${tr.trigger.en} ${tr.procedure.vi} ${tr.procedure.en} ${tr.category.vi} ${tr.category.en} ${tr.modeFocus} ${tr.magicNumbers.vi.join(' ')} ${tr.magicNumbers.en.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [level, tier, category, query]);

  const displayed = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - displayed.length);

  const renderSpeedBadge = (tag: CalculatorTrick['speedTag']) => {
    if (tag === 'vdc') {
      return (
        <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-500/45 text-rose-500 bg-rose-500/10">
          <Flame className="w-2.5 h-2.5" aria-hidden="true" />
          {locale === 'vi' ? 'VDC 9+' : '9+ Advanced'}
        </span>
      );
    }
    if (tag === 'fast') {
      return (
        <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/40 text-emerald-500 bg-emerald-500/10">
          <Zap className="w-2.5 h-2.5" aria-hidden="true" />
          {locale === 'vi' ? '5–10 giây' : '5–10 sec'}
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
          {locale === 'vi' ? 'Vận dụng 8+' : 'Exam 8+'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded border border-sky-500/40 text-sky-500 bg-sky-500/10">
        <GraduationCap className="w-2.5 h-2.5" aria-hidden="true" />
        {locale === 'vi' ? 'Đại học' : 'University'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Editorial Intro Header */}
      <header className="space-y-3 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
            // {dict.tricks.kicker}
          </div>
          <div className="flex items-center gap-2 font-mono-tech text-[10.5px]" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-bold" style={{ color: 'var(--success)' }}>
              {completedCount} / {CALCULATOR_TRICKS.length}
            </span>
            <span>{dict.tricksProgressLabel}</span>
            <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%`, backgroundColor: 'var(--success)' }}
              />
            </div>
          </div>
        </div>
        <h1 className="font-display text-2xl sm:text-[28px] font-semibold leading-[1.2] tracking-[-0.015em]">
          {dict.tricks.heading}
        </h1>
        <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {dict.tricks.subtitle}
        </p>

        {/* Row 1: Level Underline Tabs + Category + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-4 text-xs font-medium">
            {([
              ['all', `${dict.levelAll} (${CALCULATOR_TRICKS.length})`],
              ['high_school', `${dict.levelHS} (${hsCount})`],
              ['university', `${dict.levelUni} (${uniCount})`],
            ] as const).map(([lvl, label]) => {
              const active = level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevel(lvl);
                    setCategory('all');
                    setVisibleCount(PAGE_SIZE);
                  }}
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

          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <select
              aria-label={dict.topicAll}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="px-2 py-1 rounded-md text-xs border outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="all">{dict.topicAll}</option>
              {categories.map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>

            <div className="relative w-36 sm:w-48">
              <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 opacity-45" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder={dict.tricks.searchPlaceholder}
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

        {/* Row 2: Difficulty / Tier Quick Filter Pills (Highlights 9+ VDC!) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {([
            ['all', locale === 'vi' ? `Mọi cấp độ (${CALCULATOR_TRICKS.length})` : `All Tiers (${CALCULATOR_TRICKS.length})`],
            ['vdc', locale === 'vi' ? `VDC 9+ (${vdcCount})` : `9+ VDC (${vdcCount})`],
            ['clutch', locale === 'vi' ? `Vận dụng 8+ (${clutchCount})` : `Exam 8+ (${clutchCount})`],
            ['fast', locale === 'vi' ? `Nhanh 5–10s (${fastCount})` : `Fast 5–10s (${fastCount})`],
            ['uni', locale === 'vi' ? `Đại học (${uniCount})` : `University (${uniCount})`],
          ] as const).map(([key, lbl]) => {
            const active = tier === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTier(key);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="px-2.5 py-1 rounded-md border font-mono-tech text-[10.5px] font-semibold cursor-pointer transition"
                style={
                  active
                    ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                    : { borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }
                }
              >
                {lbl}
              </button>
            );
          })}
          <span className="ml-auto font-mono-tech text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
            {locale === 'vi'
              ? `Hiển thị ${displayed.length} / ${filtered.length} trick`
              : `Showing ${displayed.length} / ${filtered.length} tricks`}
          </span>
        </div>
      </header>

      {/* Editorial Playbook List */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          {dict.tricks.emptyState}
        </div>
      ) : (
        <>
          <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
            {displayed.map((tr) => {
              const isMastered = completedTrickIds.includes(tr.id);
              return (
                <article
                  key={tr.id}
                  className="py-5 first:pt-1 space-y-3"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  {/* Meta row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.1em]">
                      <span style={{ color: 'var(--accent)' }} className="font-bold">
                        #{tr.code}
                      </span>
                      <span className="opacity-30">·</span>
                      <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                        {tr.modeFocus}
                      </span>
                      <span className="opacity-30">·</span>
                      <span style={{ color: 'var(--text-muted)' }}>{tr.category[locale]}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isMastered && (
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
                      {renderSpeedBadge(tr.speedTag)}
                    </div>
                  </div>

                  {/* Title */}
                  <h2 className="font-display text-lg sm:text-[19.5px] font-semibold leading-snug">
                    <MixedLatexText text={tr.title[locale]} />
                  </h2>

                  {/* Trigger + Magic probe numbers */}
                  <div className="pl-3.5 border-l-2 space-y-1.5 text-[13.5px] leading-relaxed" style={{ borderColor: 'var(--accent)' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider font-bold mr-2" style={{ color: 'var(--text-muted)' }}>
                        {dict.tricks.whenToUse}:
                      </span>
                      <MixedLatexText text={tr.trigger[locale]} />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider font-bold" style={{ color: 'var(--text-muted)' }}>
                        {dict.tricks.magicProbes}:
                      </span>
                      {tr.magicNumbers[locale].map((num, idx) => (
                        <code
                          key={`${tr.id}-mn-${idx}`}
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
                  </div>

                  {/* Hardware Keystroke Strip */}
                  <div className="flex flex-wrap items-center gap-1">
                    {tr.keySequence.map((kId, idx) => {
                      const tone = getChipTone(kId);
                      return (
                        <span
                          key={`${tr.id}-${kId}-${idx}`}
                          className={`px-1.5 py-0.5 rounded-[4px] font-mono-tech text-[10.5px] font-semibold border ${tone}`}
                          style={
                            !tone
                              ? { borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }
                              : undefined
                          }
                        >
                          {KEY_LABELS[kId]}
                        </span>
                      );
                    })}
                  </div>

                  {/* Step-by-step recipe */}
                  <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    <MixedLatexText text={tr.procedure[locale]} />
                  </p>

                  {/* Trap Warning */}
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
                      <MixedLatexText text={tr.trapWarning[locale]} />
                    </div>
                  </div>

                  {/* Interactive Action Row — 100% 212/212 Tricks open their dedicated SC-X1 Guided Walkthrough! */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onPracticeTrick(tr)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-white text-xs font-semibold cursor-pointer transition hover:brightness-110"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      {dict.tricks.practiceBtn}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalcMode(tr.modeFocus)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition hover:opacity-80"
                      style={{
                        borderColor: 'var(--border-strong)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <CalcIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      {dict.tricks.openModeBtn} {tr.modeFocus}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Load More / Show All Pagination Bar */}
          {remaining > 0 && (
            <div className="pt-4 border-t flex flex-wrap items-center justify-center gap-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 20)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-white text-xs font-semibold cursor-pointer transition hover:brightness-110"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                {locale === 'vi'
                  ? `Xem thêm +${Math.min(20, remaining)} trick (còn ${remaining})`
                  : `Load +${Math.min(20, remaining)} more (${remaining} left)`}
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filtered.length)}
                className="px-3.5 py-2 rounded-md border text-xs font-medium cursor-pointer transition hover:opacity-80"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
              >
                {locale === 'vi' ? `Hiện toàn bộ ${filtered.length} trick` : `Show all ${filtered.length}`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
