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

export const CALCULATOR_TRICKS: CalculatorTrick[] = [
  ...TRICKS_FUNCTIONS,
  ...TRICKS_EXPLOG,
  ...TRICKS_INTEGRALS,
  ...TRICKS_COMPLEX,
  ...TRICKS_OXYZ,
  ...TRICKS_ALGEBRA_STAT,
  ...TRICKS_UNIVERSITY,
  ...TRICKS_UNIVERSITY_PRO,
];
