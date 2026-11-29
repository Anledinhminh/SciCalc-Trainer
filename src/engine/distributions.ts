import jStat from 'jstat';
import type { DistTail, DistType } from '../types/calculator';
import { CalcError } from './parser/errors';

export interface InverseDistResult {
  value: number; // Primary value (or upper bound for CENTER)
  lower?: number; // Lower bound when tail === 'CENTER'
  upper?: number; // Upper bound when tail === 'CENTER'
}

export function computeDistribution(
  distType: DistType,
  params: Record<string, number>,
  tail: DistTail = 'LEFT'
): number {
  switch (distType) {
    case 'NORMAL_PD': {
      const { x = 0, sigma = 1, mu = 0 } = params;
      if (sigma <= 0) throw new CalcError('MATH', 'Math ERROR');
      return jStat.normal.pdf(x, mu, sigma);
    }
    case 'NORMAL_CD': {
      const { lower = -1e9, upper = 0, sigma = 1, mu = 0 } = params;
      if (sigma <= 0) throw new CalcError('MATH', 'Math ERROR');
      if (lower > upper) return 0;
      return jStat.normal.cdf(upper, mu, sigma) - jStat.normal.cdf(lower, mu, sigma);
    }
    case 'INV_NORMAL': {
      const { area = 0.95, sigma = 1, mu = 0 } = params;
      if (sigma <= 0 || area <= 0 || area >= 1) throw new CalcError('MATH', 'Math ERROR');
      if (tail === 'RIGHT') return jStat.normal.inv(1 - area, mu, sigma);
      if (tail === 'CENTER') return jStat.normal.inv(0.5 + area / 2, mu, sigma);
      return jStat.normal.inv(area, mu, sigma);
    }
    case 'BINOMIAL_PD': {
      const { k = 0, n = 10, p = 0.5 } = params;
      if (n < 0 || !Number.isInteger(n) || k < 0 || !Number.isInteger(k) || k > n || p < 0 || p > 1) {
        throw new CalcError('MATH', 'Math ERROR');
      }
      return jStat.binomial.pdf(k, n, p);
    }
    case 'BINOMIAL_CD': {
      const { k = 0, n = 10, p = 0.5 } = params;
      if (n < 0 || !Number.isInteger(n) || k < 0 || !Number.isInteger(k) || k > n || p < 0 || p > 1) {
        throw new CalcError('MATH', 'Math ERROR');
      }
      return jStat.binomial.cdf(k, n, p);
    }
    case 'POISSON_PD': {
      const { k = 0, lambda = 1 } = params;
      if (lambda <= 0 || k < 0 || !Number.isInteger(k)) throw new CalcError('MATH', 'Math ERROR');
      return jStat.poisson.pdf(k, lambda);
    }
    case 'POISSON_CD': {
      const { k = 0, lambda = 1 } = params;
      if (lambda <= 0 || k < 0 || !Number.isInteger(k)) throw new CalcError('MATH', 'Math ERROR');
      return jStat.poisson.cdf(k, lambda);
    }
    case 'STUDENT_T_CD': {
      const { lower = -1e9, upper = 1.96, df = 10 } = params;
      if (df <= 0) throw new CalcError('MATH', 'Math ERROR');
      if (lower > upper) return 0;
      return jStat.studentt.cdf(upper, df) - jStat.studentt.cdf(lower, df);
    }
    case 'STUDENT_T_INV': {
      const { area = 0.975, df = 10 } = params;
      if (df <= 0 || area <= 0 || area >= 1) throw new CalcError('MATH', 'Math ERROR');
      if (tail === 'RIGHT') return jStat.studentt.inv(1 - area, df);
      if (tail === 'CENTER') return jStat.studentt.inv(0.5 + area / 2, df);
      return jStat.studentt.inv(area, df);
    }
  }
}

export function computeInverseDistributionBounds(
  distType: 'INV_NORMAL' | 'STUDENT_T_INV',
  params: Record<string, number>,
  tail: DistTail = 'LEFT'
): InverseDistResult {
  const { area = 0.95, sigma = 1, mu = 0, df = 10 } = params;
  if (area <= 0 || area >= 1) throw new CalcError('MATH', 'Math ERROR');
  if (distType === 'INV_NORMAL') {
    if (sigma <= 0) throw new CalcError('MATH', 'Math ERROR');
    if (tail === 'CENTER') {
      const lower = jStat.normal.inv(0.5 - area / 2, mu, sigma);
      const upper = jStat.normal.inv(0.5 + area / 2, mu, sigma);
      return { value: upper, lower, upper };
    }
    const v = computeDistribution('INV_NORMAL', params, tail);
    return { value: v };
  }
  if (df <= 0) throw new CalcError('MATH', 'Math ERROR');
  if (tail === 'CENTER') {
    const lower = jStat.studentt.inv(0.5 - area / 2, df);
    const upper = jStat.studentt.inv(0.5 + area / 2, df);
    return { value: upper, lower, upper };
  }
  const v = computeDistribution('STUDENT_T_INV', params, tail);
  return { value: v };
}
