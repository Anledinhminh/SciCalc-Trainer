import { create, all } from 'mathjs';

/**
 * Shared singleton mathjs instance used by COMP & CMPLX evaluators
 * to avoid duplicate factory initialization overhead.
 */
export const sharedMath = create(all, {
  number: 'number',
  precision: 16,
});
