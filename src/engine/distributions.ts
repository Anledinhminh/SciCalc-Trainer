import jStat from 'jstat';
import type { DistType } from '../types/calculator';

export function computeDistribution(
  distType: DistType,
  params: Record<string, number>
): number {
  switch (distType) {
    case 'NORMAL_PD': {
      const { x = 0, sigma = 1, mu = 0 } = params;
      if (sigma <= 0) throw new Error('Math ERROR: σ > 0 required');
      return jStat.normal.pdf(x, mu, sigma);
    }
    case 'NORMAL_CD': {
      const { lower = -1e9, upper = 0, sigma = 1, mu = 0 } = params;
      if (sigma <= 0) throw new Error('Math ERROR: σ > 0 required');
      return jStat.normal.cdf(upper, mu, sigma) - jStat.normal.cdf(lower, mu, sigma);
    }
    case 'INV_NORMAL': {
      const { area = 0.95, sigma = 1, mu = 0 } = params;
      if (sigma <= 0 || area <= 0 || area >= 1) throw new Error('Math ERROR: 0 < Area < 1');
      return jStat.normal.inv(area, mu, sigma);
    }
    case 'BINOMIAL_PD': {
      const { k = 0, n = 10, p = 0.5 } = params;
      if (n < 0 || !Number.isInteger(n) || k < 0 || k > n || p < 0 || p > 1) {
        throw new Error('Math ERROR');
      }
      return jStat.binomial.pdf(k, n, p);
    }
    case 'BINOMIAL_CD': {
      const { k = 0, n = 10, p = 0.5 } = params;
      if (n < 0 || !Number.isInteger(n) || k < 0 || k > n || p < 0 || p > 1) {
        throw new Error('Math ERROR');
      }
      return jStat.binomial.cdf(k, n, p);
    }
    case 'POISSON_PD': {
      const { k = 0, lambda = 1 } = params;
      if (lambda <= 0 || k < 0 || !Number.isInteger(k)) throw new Error('Math ERROR');
      return jStat.poisson.pdf(k, lambda);
    }
    case 'POISSON_CD': {
      const { k = 0, lambda = 1 } = params;
      if (lambda <= 0 || k < 0 || !Number.isInteger(k)) throw new Error('Math ERROR');
      return jStat.poisson.cdf(k, lambda);
    }
    case 'STUDENT_T_CD': {
      const { lower = -1e9, upper = 1.96, df = 10 } = params;
      if (df <= 0) throw new Error('Math ERROR: df > 0');
      return jStat.studentt.cdf(upper, df) - jStat.studentt.cdf(lower, df);
    }
    case 'STUDENT_T_INV': {
      const { area = 0.975, df = 10 } = params;
      if (df <= 0 || area <= 0 || area >= 1) throw new Error('Math ERROR');
      return jStat.studentt.inv(area, df);
    }
  }
}
