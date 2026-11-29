export type { CalculatorTrick, TrickSpeedTag } from './tricks/types';
import type { CalculatorTrick } from './tricks/types';
import { TRICKS_FUNCTIONS } from './tricks/part1-functions';
import { TRICKS_EXPLOG } from './tricks/part2-explog';
import { TRICKS_INTEGRALS } from './tricks/part3-integrals';
import { TRICKS_COMPLEX } from './tricks/part4-complex';
import { TRICKS_OXYZ } from './tricks/part5-oxyz';
import { TRICKS_ALGEBRA_STAT } from './tricks/part6-algebra-stat';
import { TRICKS_UNIVERSITY } from './tricks/part7-university';
import { TRICKS_UNIVERSITY_PRO } from './tricks/part8-university-pro';
import { TRICKS_GEN2_CT2018 } from './tricks/part9-gen2-ct2018';
import { TRICKS_GEN2_STEM } from './tricks/part10-gen2-stem';
import { TRICKS_CT2018_TOOLKIT } from './tricks/part11-ct2018-toolkit';
import { TRICKS_UNI_LINALG_CALC } from './tricks/part12-uni-linalg-calc';
import { TRICKS_UNI_STATS_ECON_STEM } from './tricks/part13-uni-stats-econ-stem';

export const CALCULATOR_TRICKS: CalculatorTrick[] = [
  ...TRICKS_FUNCTIONS,
  ...TRICKS_EXPLOG,
  ...TRICKS_INTEGRALS,
  ...TRICKS_COMPLEX,
  ...TRICKS_OXYZ,
  ...TRICKS_ALGEBRA_STAT,
  ...TRICKS_UNIVERSITY,
  ...TRICKS_UNIVERSITY_PRO,
  ...TRICKS_GEN2_CT2018,
  ...TRICKS_GEN2_STEM,
  ...TRICKS_CT2018_TOOLKIT,
  ...TRICKS_UNI_LINALG_CALC,
  ...TRICKS_UNI_STATS_ECON_STEM,
];
