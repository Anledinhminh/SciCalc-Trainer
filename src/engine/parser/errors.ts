// Clean-room authentic error taxonomy for SC-X1 (580-class scientific engine)

export type CalcErrorCode =
  | 'SYNTAX'
  | 'MATH'
  | 'STACK'
  | 'DIMENSION'
  | 'CIRCULAR'
  | 'ARGUMENT'
  | 'RANGE'
  | 'CANT_SOLVE'
  | 'DATA'
  | 'INSUFFICIENT_MEM';

const DEFAULT_ERROR_MESSAGES: Record<CalcErrorCode, string> = {
  SYNTAX: 'Syntax ERROR',
  MATH: 'Math ERROR',
  STACK: 'Stack ERROR',
  DIMENSION: 'Dimension ERROR',
  CIRCULAR: 'Circular ERROR',
  ARGUMENT: 'Argument ERROR',
  RANGE: 'Range ERROR',
  CANT_SOLVE: "Can't Solve",
  DATA: 'Data ERROR',
  INSUFFICIENT_MEM: 'Insufficient MEM',
};

export class CalcError extends Error {
  readonly code: CalcErrorCode;
  readonly position?: number;
  readonly length?: number;

  constructor(
    code: CalcErrorCode,
    message?: string,
    position?: number,
    length?: number
  ) {
    super(message ?? DEFAULT_ERROR_MESSAGES[code]);
    this.name = 'CalcError';
    this.code = code;
    this.position = position;
    this.length = length;
  }
}

export function toCalcError(err: unknown, fallbackCode: CalcErrorCode = 'SYNTAX'): CalcError {
  if (err instanceof CalcError) return err;
  const rawMsg = err instanceof Error ? err.message : '';
  if (/Stack ERROR/i.test(rawMsg)) return new CalcError('STACK', 'Stack ERROR');
  if (/Math ERROR/i.test(rawMsg)) return new CalcError('MATH', 'Math ERROR');
  if (/Dimension ERROR/i.test(rawMsg)) return new CalcError('DIMENSION', 'Dimension ERROR');
  if (/Circular (ERROR|REF)/i.test(rawMsg)) return new CalcError('CIRCULAR', 'Circular ERROR');
  if (/Argument ERROR/i.test(rawMsg)) return new CalcError('ARGUMENT', 'Argument ERROR');
  if (/Range ERROR/i.test(rawMsg)) return new CalcError('RANGE', 'Range ERROR');
  if (/Can't Solve/i.test(rawMsg)) return new CalcError('CANT_SOLVE', "Can't Solve");
  if (/Data ERROR/i.test(rawMsg)) return new CalcError('DATA', 'Data ERROR');
  if (/Insufficient MEM/i.test(rawMsg)) return new CalcError('INSUFFICIENT_MEM', 'Insufficient MEM');
  if (/Syntax ERROR/i.test(rawMsg)) return new CalcError('SYNTAX', 'Syntax ERROR');
  return new CalcError(fallbackCode, DEFAULT_ERROR_MESSAGES[fallbackCode]);
}
