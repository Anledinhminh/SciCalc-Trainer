import type { CalculatorMode } from '../../types/calculator';
import type { LocalizedText } from '../../types/problem';

export interface TrickStepSpec {
  title: LocalizedText;
  explanation: LocalizedText;
  /** Compact physical-key DSL string compiled by compileKeys() into KeyId[] */
  keys: string;
  hint: LocalizedText;
  verifyMode?: CalculatorMode;
  verifyOutputContains?: string;
}

export interface TrickWalkthroughSpec {
  statementLatex: LocalizedText;
  options: [string, string, string, string];
  correct: 'A' | 'B' | 'C' | 'D';
  steps: TrickStepSpec[];
}
