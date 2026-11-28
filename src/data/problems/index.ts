import type { MathProblem } from '../../types/problem';

import hs01 from './hs-01-calc-log.json';
import hs02 from './hs-02-table-minmax.json';
import hs03 from './hs-03-table-roots.json';
import hs04 from './hs-04-solve-sto.json';
import hs05 from './hs-05-integral-params.json';
import hs06 from './hs-06-complex-modulus.json';
import hs07 from './hs-07-vector-oxyz.json';
import uni01 from './uni-01-limit-calc.json';
import uni02 from './uni-02-matrix-det.json';
import uni03 from './uni-03-sigma-series.json';
import uni04 from './uni-04-dist-normal.json';
import uni05 from './uni-05-eqn-system.json';

export const PROBLEMS: MathProblem[] = [
  hs01 as MathProblem,
  hs02 as MathProblem,
  hs03 as MathProblem,
  hs04 as MathProblem,
  hs05 as MathProblem,
  hs06 as MathProblem,
  hs07 as MathProblem,
  uni01 as MathProblem,
  uni02 as MathProblem,
  uni03 as MathProblem,
  uni04 as MathProblem,
  uni05 as MathProblem,
];
