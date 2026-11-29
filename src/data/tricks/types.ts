import type { CalculatorMode } from '../../types/calculator';
import type { KeyId } from '../../types/keyIds';
import type { EducationLevel } from '../../types/problem';

export type TrickSpeedTag = 'fast' | 'clutch' | 'vdc' | 'uni';

export interface CalculatorTrick {
  id: string;
  code: string;
  level: EducationLevel;
  categoryKey: string;
  category: { vi: string; en: string };
  modeFocus: CalculatorMode;
  speedTag: TrickSpeedTag;
  title: { vi: string; en: string };
  trigger: { vi: string; en: string };
  magicNumbers: { vi: string[]; en: string[] };
  keySequence: KeyId[];
  procedure: { vi: string; en: string };
  trapWarning: { vi: string; en: string };
  linkedProblemId?: string;
}
