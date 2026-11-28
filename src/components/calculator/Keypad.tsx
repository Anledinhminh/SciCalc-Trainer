import React from 'react';
import type { KeyId } from '../../types/keyIds';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';

interface KeyDef {
  id: KeyId;
  label: string;
  shiftLabel?: string;
  variant?: 'fn' | 'num' | 'op' | 'accent' | 'danger' | 'shift' | 'alpha' | 'reg';
}

interface KeypadProps {
  onKeyPress: (keyId: KeyId) => void;
  highlightedKeyId?: KeyId | null;
  pressedKeyId?: KeyId | null;
}

const FUNC_ROWS: KeyDef[][] = [
  [
    { id: 'KEY_CALC', label: 'CALC', shiftLabel: 'SOLVE', variant: 'fn' },
    { id: 'KEY_SOLVE', label: 'SOLVE', variant: 'fn' },
    { id: 'KEY_INT', label: '∫ dx', variant: 'fn' },
    { id: 'KEY_DIFF', label: 'd/dx', variant: 'fn' },
    { id: 'KEY_SIGMA', label: '∑', shiftLabel: '∏', variant: 'fn' },
    { id: 'KEY_STO', label: 'STO', variant: 'fn' },
  ],
  [
    { id: 'KEY_FRAC', label: 'a/b', variant: 'fn' },
    { id: 'KEY_SQRT', label: '√□', shiftLabel: '³√', variant: 'fn' },
    { id: 'KEY_SQR', label: 'x²', shiftLabel: 'x³', variant: 'fn' },
    { id: 'KEY_POW', label: 'x^□', variant: 'fn' },
    { id: 'KEY_LOGBASE', label: 'logₐ', variant: 'fn' },
    { id: 'KEY_LN', label: 'ln', shiftLabel: 'eˣ', variant: 'fn' },
  ],
  [
    { id: 'KEY_SIN', label: 'sin', shiftLabel: 'sin⁻¹', variant: 'fn' },
    { id: 'KEY_COS', label: 'cos', shiftLabel: 'cos⁻¹', variant: 'fn' },
    { id: 'KEY_TAN', label: 'tan', shiftLabel: 'tan⁻¹', variant: 'fn' },
    { id: 'KEY_LOG', label: 'log', shiftLabel: '10ˣ', variant: 'fn' },
    { id: 'KEY_ABS', label: 'Abs', shiftLabel: 'Arg', variant: 'fn' },
    { id: 'KEY_I', label: 'i', shiftLabel: 'Conjg', variant: 'fn' },
  ],
  [
    { id: 'KEY_LPAREN', label: '(', variant: 'fn' },
    { id: 'KEY_RPAREN', label: ')', variant: 'fn' },
    { id: 'KEY_X', label: 'X', variant: 'op' },
    { id: 'KEY_EQ', label: '=', variant: 'fn' },
    { id: 'KEY_PI', label: 'π', shiftLabel: 'e', variant: 'fn' },
    { id: 'KEY_SD', label: 'S⇔D', variant: 'op' },
  ],
];

const REGISTER_ROW: KeyDef[] = [
  { id: 'KEY_A', label: 'A', variant: 'reg' },
  { id: 'KEY_B', label: 'B', variant: 'reg' },
  { id: 'KEY_C', label: 'C', variant: 'reg' },
  { id: 'KEY_D', label: 'D', variant: 'reg' },
  { id: 'KEY_E', label: 'E', variant: 'reg' },
  { id: 'KEY_F', label: 'F', variant: 'reg' },
  { id: 'KEY_NEG', label: '(-)', variant: 'fn' },
  { id: 'KEY_COMMA', label: ',', variant: 'fn' },
];

const NUM_ROWS: KeyDef[][] = [
  [
    { id: 'KEY_7', label: '7', variant: 'num' },
    { id: 'KEY_8', label: '8', variant: 'num' },
    { id: 'KEY_9', label: '9', variant: 'num' },
    { id: 'KEY_DEL', label: 'DEL', variant: 'danger' },
    { id: 'KEY_AC', label: 'AC', variant: 'accent' },
  ],
  [
    { id: 'KEY_4', label: '4', variant: 'num' },
    { id: 'KEY_5', label: '5', variant: 'num' },
    { id: 'KEY_6', label: '6', variant: 'num' },
    { id: 'KEY_MUL', label: '×', shiftLabel: 'nPr', variant: 'op' },
    { id: 'KEY_DIV', label: '÷', shiftLabel: 'nCr', variant: 'op' },
  ],
  [
    { id: 'KEY_1', label: '1', variant: 'num' },
    { id: 'KEY_2', label: '2', variant: 'num' },
    { id: 'KEY_3', label: '3', variant: 'num' },
    { id: 'KEY_ADD', label: '+', variant: 'op' },
    { id: 'KEY_SUB', label: '−', variant: 'op' },
  ],
  [
    { id: 'KEY_0', label: '0', variant: 'num' },
    { id: 'KEY_DOT', label: '.', shiftLabel: ',', variant: 'num' },
    { id: 'KEY_EXP', label: '×10ˣ', shiftLabel: 'π', variant: 'num' },
    { id: 'KEY_ANS', label: 'Ans', variant: 'op' },
    { id: 'KEY_EXE', label: 'EXE', variant: 'accent' },
  ],
];

function getButtonStyle(variant: KeyDef['variant']): React.CSSProperties {
  switch (variant) {
    case 'num':
      return { backgroundColor: 'var(--key-num-bg)', color: 'var(--key-num-text)' };
    case 'op':
      return { backgroundColor: 'var(--key-op-bg)', color: 'var(--key-num-text)' };
    case 'accent':
      return { backgroundColor: 'var(--accent-orange)', color: '#ffffff', borderColor: '#fb923c' };
    case 'danger':
      return { backgroundColor: '#b91c1c', color: '#ffffff', borderColor: '#ef4444' };
    case 'shift':
      return { backgroundColor: 'var(--accent-amber)', color: '#111111', borderColor: '#facc15' };
    case 'alpha':
      return { backgroundColor: 'var(--accent-coral)', color: '#ffffff', borderColor: '#f87171' };
    case 'reg':
      return { backgroundColor: 'var(--key-fn-bg)', color: '#f97316' };
    default:
      return { backgroundColor: 'var(--key-fn-bg)', color: 'var(--key-fn-text)' };
  }
}

export const Keypad: React.FC<KeypadProps> = ({
  onKeyPress,
  highlightedKeyId,
  pressedKeyId,
}) => {
  const renderKey = (k: KeyDef, compact = false) => {
    const isGuided = highlightedKeyId === k.id;
    const isPressed = pressedKeyId === k.id;
    const isBig = k.variant === 'num' || k.variant === 'accent' || k.variant === 'danger';
    return (
      <div key={k.id} className="flex flex-col items-center">
        {k.shiftLabel ? (
          <span className="text-[8.5px] font-mono-tech leading-none mb-0.5 text-amber-500 font-semibold select-none">
            {k.shiftLabel}
          </span>
        ) : (
          !compact && <span className="h-[10px]" />
        )}
        <button
          type="button"
          data-key-id={k.id}
          onClick={() => onKeyPress(k.id)}
          style={getButtonStyle(k.variant)}
          className={`keycap w-full font-mono-tech font-semibold cursor-pointer flex items-center justify-center ${
            compact ? 'h-6 text-[10.5px]' : isBig ? 'h-8 text-sm' : 'h-[26px] text-[11px]'
          } ${isGuided ? 'keycap-guided' : ''} ${isPressed ? 'keycap-pressed' : ''}`}
        >
          {k.label}
        </button>
      </div>
    );
  };

  const renderDirBtn = (id: KeyId, icon: React.ReactNode, ariaLabel: string) => {
    const isGuided = highlightedKeyId === id;
    const isPressed = pressedKeyId === id;
    return (
      <button
        type="button"
        data-key-id={id}
        aria-label={ariaLabel}
        onClick={() => onKeyPress(id)}
        style={{ backgroundColor: 'var(--key-fn-bg)', color: 'var(--key-fn-text)' }}
        className={`keycap h-6 w-full flex items-center justify-center cursor-pointer ${
          isGuided ? 'keycap-guided' : ''
        } ${isPressed ? 'keycap-pressed' : ''}`}
      >
        {icon}
      </button>
    );
  };

  return (
    <div className="space-y-1.5 select-none">
      {/* Row 0: System Controls + Industrial 4-Way D-Pad */}
      <div className="grid grid-cols-5 gap-1.5 items-center">
        <div className="space-y-1">
          {renderKey({ id: 'KEY_SHIFT', label: 'SHIFT', variant: 'shift' }, true)}
          {renderKey({ id: 'KEY_OPTN', label: 'OPTN', variant: 'fn' }, true)}
        </div>
        <div className="space-y-1">
          {renderKey({ id: 'KEY_ALPHA', label: 'ALPHA', variant: 'alpha' }, true)}
          {renderKey({ id: 'KEY_Y', label: 'Y', variant: 'fn' }, true)}
        </div>

        {/* Center D-Pad */}
        <div className="grid grid-cols-3 gap-0.5 items-center justify-items-center">
          <div />
          {renderDirBtn('KEY_UP', <ChevronUp className="w-3.5 h-3.5" />, 'Up')}
          <div />
          {renderDirBtn('KEY_LEFT', <ChevronLeft className="w-3.5 h-3.5" />, 'Left')}
          <div className="w-2 h-2 rounded-full bg-orange-500/40 border border-orange-500/70" />
          {renderDirBtn('KEY_RIGHT', <ChevronRight className="w-3.5 h-3.5" />, 'Right')}
          <div />
          {renderDirBtn('KEY_DOWN', <ChevronDown className="w-3.5 h-3.5" />, 'Down')}
          <div />
        </div>

        <div className="col-span-2 grid grid-cols-2 gap-1.5">
          {renderKey({ id: 'KEY_MODE', label: 'MODE', shiftLabel: 'SETUP', variant: 'op' }, false)}
          {renderKey({ id: 'KEY_E_CONST', label: 'e', shiftLabel: 'CONST', variant: 'fn' }, false)}
        </div>
      </div>

      {/* Scientific Function Cluster (6x4) */}
      <div className="space-y-0.5">
        {FUNC_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-6 gap-1.5">
            {row.map((k) => renderKey(k))}
          </div>
        ))}
      </div>

      {/* Quick Memory Register Strip (A-F, (-), comma) */}
      <div className="grid grid-cols-8 gap-1 pt-0.5">
        {REGISTER_ROW.map((k) => renderKey(k, true))}
      </div>

      {/* Main Numeric & Operator Deck (5x4) */}
      <div className="space-y-1 pt-1 border-t" style={{ borderColor: 'var(--chassis-border)' }}>
        {NUM_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-5 gap-1.5">
            {row.map((k) => renderKey(k))}
          </div>
        ))}
      </div>
    </div>
  );
};
