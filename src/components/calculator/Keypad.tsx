import React from 'react';
import type { KeyId } from '../../types/keyIds';

interface KeyDef {
  id: KeyId;
  label: string;
  shiftLabel?: string;
  alphaLabel?: string;
  topColor?: 'amber' | 'pink' | 'white';
  styleKind: 'pill' | 'sci' | 'num' | 'op' | 'accent';
}

interface KeypadProps {
  onKeyPress: (keyId: KeyId) => void;
  highlightedKeyId?: KeyId | null;
  pressedKeyId?: KeyId | null;
}

const HARDWARE_KEY_ALIAS: Partial<Record<KeyId, KeyId>> = {
  KEY_SOLVE: 'KEY_CALC',
  KEY_EQ: 'KEY_CALC',
  KEY_DIFF: 'KEY_INT',
  KEY_SIGMA: 'KEY_LOGBASE',
  KEY_A: 'KEY_NEG',
  KEY_B: 'KEY_ABS',
  KEY_C: 'KEY_LOG',
  KEY_D: 'KEY_SIN',
  KEY_E: 'KEY_COS',
  KEY_F: 'KEY_TAN',
  KEY_Y: 'KEY_SD',
  KEY_PI: 'KEY_EXP',
  KEY_E_CONST: 'KEY_EXP',
  KEY_COMMA: 'KEY_RPAREN',
};

function resolvePhysicalKey(id?: KeyId | null): KeyId | null {
  if (!id) return null;
  return HARDWARE_KEY_ALIAS[id] ?? id;
}

// 3 full rows × 6 columns of matte-black compact scientific keys (580-class muscle memory)
const SCI_ROWS: KeyDef[][] = [
  [
    { id: 'KEY_FRAC', label: '□/□', shiftLabel: 'd/c', styleKind: 'sci' },
    { id: 'KEY_SQRT', label: '√□', shiftLabel: '³√', styleKind: 'sci' },
    { id: 'KEY_SQR', label: 'x²', shiftLabel: 'x³', styleKind: 'sci' },
    { id: 'KEY_POW', label: 'x^□', shiftLabel: 'x⁻¹', styleKind: 'sci' },
    { id: 'KEY_LOGBASE', label: 'logₐ', shiftLabel: '∑', styleKind: 'sci' },
    { id: 'KEY_LN', label: 'ln', shiftLabel: 'eˣ', styleKind: 'sci' },
  ],
  [
    { id: 'KEY_NEG', label: '(−)', alphaLabel: 'A', styleKind: 'sci' },
    { id: 'KEY_ABS', label: 'Abs', shiftLabel: 'FACT', alphaLabel: 'B', styleKind: 'sci' },
    { id: 'KEY_LOG', label: 'log', shiftLabel: '10ˣ', alphaLabel: 'C', styleKind: 'sci' },
    { id: 'KEY_SIN', label: 'sin', shiftLabel: 'sin⁻¹', alphaLabel: 'D', styleKind: 'sci' },
    { id: 'KEY_COS', label: 'cos', shiftLabel: 'cos⁻¹', alphaLabel: 'E', styleKind: 'sci' },
    { id: 'KEY_TAN', label: 'tan', shiftLabel: 'tan⁻¹', alphaLabel: 'F', styleKind: 'sci' },
  ],
  [
    { id: 'KEY_STO', label: 'STO', shiftLabel: 'RCL', styleKind: 'sci' },
    { id: 'KEY_I', label: 'ENG', shiftLabel: '∠', alphaLabel: 'i', styleKind: 'sci' },
    { id: 'KEY_LPAREN', label: '(', shiftLabel: 'x!', styleKind: 'sci' },
    { id: 'KEY_RPAREN', label: ')', shiftLabel: ',', alphaLabel: 'x', styleKind: 'sci' },
    { id: 'KEY_SD', label: 'S⇔D', shiftLabel: '°\'"', alphaLabel: 'y', styleKind: 'sci' },
    { id: 'KEY_MPLUS', label: 'M+', shiftLabel: 'M−', alphaLabel: 'M', styleKind: 'sci' },
  ],
];

// 4 rows × 5 columns of high-contrast pearl-white numeric & light-gray operator keys
const NUM_ROWS: KeyDef[][] = [
  [
    { id: 'KEY_7', label: '7', shiftLabel: 'CONST', styleKind: 'num' },
    { id: 'KEY_8', label: '8', shiftLabel: 'CONV', styleKind: 'num' },
    { id: 'KEY_9', label: '9', shiftLabel: 'CLR', styleKind: 'num' },
    { id: 'KEY_DEL', label: 'DEL', shiftLabel: 'INS', styleKind: 'accent' },
    { id: 'KEY_AC', label: 'AC', shiftLabel: 'OFF', styleKind: 'accent' },
  ],
  [
    { id: 'KEY_4', label: '4', styleKind: 'num' },
    { id: 'KEY_5', label: '5', styleKind: 'num' },
    { id: 'KEY_6', label: '6', styleKind: 'num' },
    { id: 'KEY_MUL', label: '×', shiftLabel: 'nPr', styleKind: 'op' },
    { id: 'KEY_DIV', label: '÷', shiftLabel: 'nCr', styleKind: 'op' },
  ],
  [
    { id: 'KEY_1', label: '1', styleKind: 'num' },
    { id: 'KEY_2', label: '2', styleKind: 'num' },
    { id: 'KEY_3', label: '3', styleKind: 'num' },
    { id: 'KEY_ADD', label: '+', shiftLabel: 'Pol', styleKind: 'op' },
    { id: 'KEY_SUB', label: '−', shiftLabel: 'Rec', styleKind: 'op' },
  ],
  [
    { id: 'KEY_0', label: '0', shiftLabel: 'Rnd', styleKind: 'num' },
    { id: 'KEY_DOT', label: '.', styleKind: 'num' },
    { id: 'KEY_EXP', label: '×10ˣ', shiftLabel: 'π', alphaLabel: 'e', styleKind: 'num' },
    { id: 'KEY_ANS', label: 'Ans', shiftLabel: '%', styleKind: 'num' },
    { id: 'KEY_EXE', label: '=', shiftLabel: '≈', styleKind: 'op' },
  ],
];

export const Keypad: React.FC<KeypadProps> = ({
  onKeyPress,
  highlightedKeyId,
  pressedKeyId,
}) => {
  const activeGuidedPhysical = resolvePhysicalKey(highlightedKeyId);
  const activePressedPhysical = resolvePhysicalKey(pressedKeyId);

  const renderPillKey = (
    id: KeyId,
    topLabel: string,
    topClass: string,
    subShift?: string
  ) => {
    const isGuided = activeGuidedPhysical === id;
    const isPressed = activePressedPhysical === id;
    return (
      <div className="flex flex-col items-center">
        <div className="h-[12px] flex items-end justify-center gap-0.5 leading-none select-none mb-0.5">
          <span className={`text-[8px] font-mono-tech font-extrabold tracking-tight ${topClass}`}>
            {topLabel}
          </span>
          {subShift && (
            <span className="text-[7.5px] font-mono-tech font-bold text-amber-400">
              {subShift}
            </span>
          )}
        </div>
        <button
          type="button"
          data-key-id={id}
          aria-label={topLabel}
          onClick={() => onKeyPress(id)}
          className={`hw-key hw-key-pill w-full h-[22px] sm:h-[18px] text-[8px] font-mono-tech font-bold ${
            isGuided ? 'keycap-guided' : ''
          } ${isPressed ? 'keycap-pressed' : ''}`}
        />
      </div>
    );
  };

  const renderKey = (k: KeyDef) => {
    const isGuided = activeGuidedPhysical === k.id;
    const isPressed = activePressedPhysical === k.id;
    const kindClass =
      k.styleKind === 'num'
        ? 'hw-key-num h-[38px] sm:h-[32px] text-[15px] font-bold'
        : k.styleKind === 'op'
        ? 'hw-key-op h-[38px] sm:h-[32px] text-[16px] font-bold'
        : k.styleKind === 'accent'
        ? 'hw-key-accent h-[38px] sm:h-[32px] text-[12px] font-extrabold tracking-wide'
        : 'hw-key-sci h-[28px] sm:h-[24px] text-[10.5px] font-semibold';

    return (
      <div key={k.id} className="flex flex-col items-stretch">
        <div className="flex items-end justify-between px-0.5 h-[11px] leading-none text-[8px] font-mono-tech font-bold select-none mb-0.5">
          <span className="text-amber-400 truncate">{k.shiftLabel ?? ''}</span>
          <span className="text-rose-400 truncate">{k.alphaLabel ?? ''}</span>
          {!k.shiftLabel && !k.alphaLabel && <span>&nbsp;</span>}
        </div>
        <button
          type="button"
          data-key-id={k.id}
          onClick={() => onKeyPress(k.id)}
          className={`hw-key w-full font-mono-tech ${kindClass} ${
            isGuided ? 'keycap-guided' : ''
          } ${isPressed ? 'keycap-pressed' : ''}`}
        >
          {k.label}
        </button>
      </div>
    );
  };

  const renderDpadDir = (
    id: KeyId,
    symbol: string,
    ariaLabel: string,
    posClass: string
  ) => {
    const isGuided = activeGuidedPhysical === id;
    const isPressed = activePressedPhysical === id;
    return (
      <button
        type="button"
        data-key-id={id}
        aria-label={ariaLabel}
        onClick={() => onKeyPress(id)}
        className={`absolute flex items-center justify-center rounded-full cursor-pointer text-[10px] font-bold text-[#272c35] transition-transform active:scale-90 ${posClass} ${
          isGuided
            ? 'ring-2 ring-orange-500 bg-orange-500/45 text-white animate-pulse z-20'
            : 'hover:bg-black/10'
        } ${isPressed ? 'scale-90 bg-black/15' : ''}`}
      >
        {symbol}
      </button>
    );
  };

  return (
    <div className="space-y-1 select-none">
      {/* TOP HARDWARE CLUSTER: Metallic Oval Pills + Big Metallic Circular 4-Way D-Pad + Flanking Function Keys */}
      <div className="grid grid-cols-6 gap-1.5 items-center">
        {/* Left Flanking Block (Cols 1-2) */}
        <div className="col-span-2 space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            {renderPillKey('KEY_SHIFT', 'SHIFT', 'text-amber-400')}
            {renderPillKey('KEY_ALPHA', 'ALPHA', 'text-rose-400')}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {renderKey({ id: 'KEY_OPTN', label: 'OPTN', styleKind: 'sci' })}
            {renderKey({ id: 'KEY_CALC', label: 'CALC', shiftLabel: 'SOLVE', alphaLabel: '=', styleKind: 'sci' })}
          </div>
        </div>

        {/* Center Metallic Silver Circular D-Pad (Cols 3-4) */}
        <div className="col-span-2 flex items-center justify-center pt-1">
          <div className="hw-dpad relative w-[88px] h-[76px] sm:w-[84px] sm:h-[72px] rounded-[44px/38px] flex items-center justify-center">
            {renderDpadDir('KEY_UP', '▲', 'Up', 'top-0.5 left-1/2 -translate-x-1/2 w-9 h-7 sm:w-8 sm:h-6')}
            {renderDpadDir('KEY_DOWN', '▼', 'Down', 'bottom-0.5 left-1/2 -translate-x-1/2 w-9 h-7 sm:w-8 sm:h-6')}
            {renderDpadDir('KEY_LEFT', '◄', 'Left', 'left-0.5 top-1/2 -translate-y-1/2 w-7 h-9 sm:w-6 sm:h-8')}
            {renderDpadDir('KEY_RIGHT', '►', 'Right', 'right-0.5 top-1/2 -translate-y-1/2 w-7 h-9 sm:w-6 sm:h-8')}
            <div
              className="w-5 h-5 rounded-full border border-[#848c99] pointer-events-none"
              style={{
                background: 'radial-gradient(circle at 35% 30%, #d5dae2, #9aa2af)',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.28)',
              }}
            />
          </div>
        </div>

        {/* Right Flanking Block (Cols 5-6) */}
        <div className="col-span-2 space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            {renderPillKey('KEY_MODE', 'MENU', 'text-zinc-200', 'SET')}
            {renderPillKey('KEY_ON', 'ON', 'text-zinc-200')}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {renderKey({ id: 'KEY_INT', label: '∫□', shiftLabel: 'd/dx', alphaLabel: ':', styleKind: 'sci' })}
            {renderKey({ id: 'KEY_X', label: 'x', styleKind: 'sci' })}
          </div>
        </div>
      </div>

      {/* JET-BLACK SCIENTIFIC FUNCTION DECK (3 rows × 6 cols) */}
      <div className="space-y-0.5 pt-0.5">
        {SCI_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-6 gap-1.5">
            {row.map((k) => renderKey(k))}
          </div>
        ))}
      </div>

      {/* PEARL-WHITE NUMERIC & OPERATOR DECK (4 rows × 5 cols) */}
      <div className="space-y-1 pt-2 mt-1 border-t border-white/10">
        {NUM_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-5 gap-1.5">
            {row.map((k) => renderKey(k))}
          </div>
        ))}
      </div>
    </div>
  );
};
