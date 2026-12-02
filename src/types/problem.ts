import type { KeyId } from './keyIds';
import type { CalculatorMode } from './calculator';

export type Locale = 'vi' | 'en';

export interface LocalizedText {
  vi: string;
  en: string;
}

export type EducationLevel = 'high_school' | 'university';

export type Difficulty = 'basic' | 'intermediate' | 'advanced';

export interface ProblemOption {
  label: 'A' | 'B' | 'C' | 'D';
  latex: string;
}

export interface WalkthroughStep {
  stepNumber: number;
  title: LocalizedText;
  explanation: LocalizedText;
  expectedKeys: KeyId[];
  expectedResultHint: LocalizedText;
  /** Optional assertion substring checked against calculator output or active mode during automated replay tests */
  verifyOutputContains?: string;
  /** Optional mode expected after completing this step */
  verifyMode?: CalculatorMode;
}

export interface TrickProblemMeta {
  trickId: string;
  code: string;
  speedTag: 'fast' | 'clutch' | 'vdc' | 'uni';
  magicNumbers: { vi: string[]; en: string[] };
  trapWarning: LocalizedText;
  trigger: LocalizedText;
}

export interface MathProblem {
  id: string;
  level: EducationLevel;
  topic: LocalizedText;
  topicKey: string;
  modeFocus: CalculatorMode;
  title: LocalizedText;
  sourceTag: LocalizedText;
  difficulty: Difficulty;
  statementLatex: LocalizedText;
  options: ProblemOption[];
  correctOption: 'A' | 'B' | 'C' | 'D';
  trickSummary: LocalizedText;
  steps: WalkthroughStep[];
  /** Present when this problem was built from one of the 212 Trick Vault recipes */
  trickMeta?: TrickProblemMeta;
}
