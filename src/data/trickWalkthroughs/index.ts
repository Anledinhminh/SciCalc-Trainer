import type { CalculatorTrick } from '../tricks';
import { CALCULATOR_TRICKS } from '../tricks';
import type { Difficulty, MathProblem, ProblemOption, WalkthroughStep } from '../../types/problem';
import { compileKeys, PHYSICAL_KEY_IDS, PHYSICAL_KEY_SET } from './keyCompiler';
import type { TrickWalkthroughSpec } from './types';
import { SPECS_01_02 } from './specs01_02';
import { SPECS_03_04 } from './specs03_04';
import { SPECS_05_06 } from './specs05_06';
import { SPECS_07_08 } from './specs07_08';
import { SPECS_09_10 } from './specs09_10';
import { SPECS_11_13 } from './specs11_13';

export { compileKeys, PHYSICAL_KEY_IDS, PHYSICAL_KEY_SET };
export type { TrickWalkthroughSpec };

export const TRICK_WALKTHROUGH_SPECS: Record<string, TrickWalkthroughSpec> = {
  ...SPECS_01_02,
  ...SPECS_03_04,
  ...SPECS_05_06,
  ...SPECS_07_08,
  ...SPECS_09_10,
  ...SPECS_11_13,
};

const OPTION_LABELS: readonly ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

function mapSpeedTagToDifficulty(tag: CalculatorTrick['speedTag']): Difficulty {
  if (tag === 'fast') return 'basic';
  if (tag === 'clutch') return 'intermediate';
  return 'advanced';
}

/**
 * Deterministic option rotation based on trick code so correct answers are
 * evenly distributed across A / B / C / D while keeping each spec concise and auditable.
 */
function rotateOptions(
  rawOptions: [string, string, string, string],
  rawCorrect: 'A' | 'B' | 'C' | 'D',
  codeStr: string
): { options: ProblemOption[]; correctOption: 'A' | 'B' | 'C' | 'D' } {
  const shift = (parseInt(codeStr, 10) || 1) % 4;
  const origCorrectIdx = OPTION_LABELS.indexOf(rawCorrect);
  const rotated: ProblemOption[] = OPTION_LABELS.map((label, idx) => ({
    label,
    latex: rawOptions[(idx - shift + 4) % 4],
  }));
  const newCorrectIdx = (origCorrectIdx + shift) % 4;
  return { options: rotated, correctOption: OPTION_LABELS[newCorrectIdx] };
}

/**
 * Builds a complete, interactive, SC-X1-executable MathProblem for any of the 212 Trick Vault entries.
 */
export function buildTrickGuidedProblem(trick: CalculatorTrick): MathProblem {
  const spec = TRICK_WALKTHROUGH_SPECS[trick.id];
  if (!spec) {
    throw new Error(`Missing guided walkthrough spec for trick "${trick.id}" (#${trick.code})`);
  }

  const { options, correctOption } = rotateOptions(spec.options, spec.correct, trick.code);
  const correctLabel = correctOption;

  const steps: WalkthroughStep[] = spec.steps.map((st, idx) => {
    const isLast = idx === spec.steps.length - 1;
    // Update the hint's option letter if it referenced "(Đáp án A)" / "(Option A)" after rotation
    const patchHint = (txt: string): string => {
      if (!isLast) return txt;
      return txt
        .replace(/\(Đáp án [A-D]\)/g, `(Đáp án ${correctLabel})`)
        .replace(/\(Option [A-D]\)/g, `(Option ${correctLabel})`)
        .replace(/Đáp án [A-D]/g, `Đáp án ${correctLabel}`)
        .replace(/Option [A-D]/g, `Option ${correctLabel}`);
    };
    return {
      stepNumber: idx + 1,
      title: st.title,
      explanation: st.explanation,
      expectedKeys: compileKeys(st.keys),
      expectedResultHint: {
        vi: patchHint(st.hint.vi),
        en: patchHint(st.hint.en),
      },
      verifyMode: st.verifyMode,
      verifyOutputContains: st.verifyOutputContains,
    };
  });

  return {
    id: trick.id,
    level: trick.level,
    topicKey: trick.categoryKey,
    topic: trick.category,
    modeFocus: trick.modeFocus,
    title: {
      vi: `[#${trick.code}] ${trick.title.vi}`,
      en: `[#${trick.code}] ${trick.title.en}`,
    },
    sourceTag: {
      vi: `Trick Lỏ #${trick.code} / 212`,
      en: `Trick Vault #${trick.code} / 212`,
    },
    difficulty: mapSpeedTagToDifficulty(trick.speedTag),
    statementLatex: spec.statementLatex,
    options,
    correctOption,
    trickSummary: trick.procedure,
    steps,
    trickMeta: {
      trickId: trick.id,
      code: trick.code,
      speedTag: trick.speedTag,
      magicNumbers: trick.magicNumbers,
      trapWarning: trick.trapWarning,
      trigger: trick.trigger,
    },
  };
}

export function getTrickGuidedProblemById(trickId: string): MathProblem | null {
  const trick = CALCULATOR_TRICKS.find((t) => t.id === trickId);
  return trick ? buildTrickGuidedProblem(trick) : null;
}

export function getAllTrickGuidedProblems(): MathProblem[] {
  return CALCULATOR_TRICKS.map((t) => buildTrickGuidedProblem(t));
}
