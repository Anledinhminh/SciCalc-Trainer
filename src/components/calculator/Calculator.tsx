import React, { useEffect, useState } from 'react';
import { useCalculatorStore } from '../../store/calculatorStore';
import { useTrainerStore } from '../../store/trainerStore';
import type { KeyId } from '../../types/keyIds';
import { formatNumber } from '../../engine';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { LcdScreen } from './LcdScreen';
import { Keypad } from './Keypad';
import { RotateCcw } from 'lucide-react';

interface CalculatorProps {
  highlightedKeyId?: KeyId | null;
  onUserKeyPress?: (keyId: KeyId) => void;
  externalPressedKeyId?: KeyId | null;
}

const KEYBOARD_MAP: Record<string, KeyId> = {
  '0': 'KEY_0',
  '1': 'KEY_1',
  '2': 'KEY_2',
  '3': 'KEY_3',
  '4': 'KEY_4',
  '5': 'KEY_5',
  '6': 'KEY_6',
  '7': 'KEY_7',
  '8': 'KEY_8',
  '9': 'KEY_9',
  '.': 'KEY_DOT',
  '+': 'KEY_ADD',
  '-': 'KEY_SUB',
  '*': 'KEY_MUL',
  '/': 'KEY_DIV',
  '(': 'KEY_LPAREN',
  ')': 'KEY_RPAREN',
  '^': 'KEY_POW',
  '=': 'KEY_EQ',
  ',': 'KEY_COMMA',
  Enter: 'KEY_EXE',
  Backspace: 'KEY_DEL',
  Escape: 'KEY_AC',
  ArrowUp: 'KEY_UP',
  ArrowDown: 'KEY_DOWN',
  ArrowLeft: 'KEY_LEFT',
  ArrowRight: 'KEY_RIGHT',
  x: 'KEY_X',
  X: 'KEY_X',
  i: 'KEY_I',
};

export const Calculator: React.FC<CalculatorProps> = ({
  highlightedKeyId = null,
  onUserKeyPress,
  externalPressedKeyId = null,
}) => {
  const pressKey = useCalculatorStore((s) => s.pressKey);
  const resetAll = useCalculatorStore((s) => s.resetAll);
  const variables = useCalculatorStore((s) => s.variables);
  const locale = useTrainerStore((s) => s.locale);
  const dict = locale === 'vi' ? vi : en;

  const [flashKey, setFlashKey] = useState<KeyId | null>(null);

  const handleKeyPress = (keyId: KeyId) => {
    setFlashKey(keyId);
    window.setTimeout(() => setFlashKey((prev) => (prev === keyId ? null : prev)), 130);
    pressKey(keyId);
    onUserKeyPress?.(keyId);
  };

  // Physical keyboard support (disabled when focused in an input/select/textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const mapped = KEYBOARD_MAP[e.key];
      if (mapped) {
        e.preventDefault();
        handleKeyPress(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const activeRegs: Array<['A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'X' | 'Ans', number]> = [
    ['A', variables.A],
    ['B', variables.B],
    ['C', variables.C],
    ['D', variables.D],
    ['E', variables.E],
    ['F', variables.F],
    ['X', variables.X],
    ['Ans', variables.Ans],
  ];

  return (
    <div
      className="rounded-2xl border p-4 shadow-xl transition-colors"
      style={{
        backgroundColor: 'var(--chassis-bg)',
        borderColor: 'var(--chassis-border)',
      }}
    >
      {/* Industrial Instrument Top Plate */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]" />
          <span className="font-mono-tech text-[11px] font-bold tracking-[0.18em] uppercase opacity-80">
            SC-1200 · SCIENTIFIC INSTRUMENT
          </span>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono-tech opacity-75 hover:opacity-100 cursor-pointer"
          style={{ borderColor: 'var(--border-strong)' }}
          title={dict.calc.resetCalc}
        >
          <RotateCcw className="w-3 h-3" />
          {dict.calc.resetCalc}
        </button>
      </div>

      {/* Recessed LCD Display */}
      <LcdScreen />

      {/* Live Memory Registers Bar */}
      <div
        className="mt-2.5 mb-3 px-2 py-1.5 rounded-lg border"
        style={{ backgroundColor: 'var(--chassis-inset)', borderColor: 'var(--chassis-border)' }}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="font-mono-tech text-[9px] tracking-widest opacity-60">
            {dict.calc.memoryTitle}
          </span>
          <span className="font-mono-tech text-[9px] opacity-50">12-MODE ENGINE</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
          {activeRegs.map(([name, val]) => {
            const nonZero = Math.abs(val) > 1e-12;
            return (
              <div
                key={name}
                className="px-1.5 py-0.5 rounded text-center font-mono-tech text-[10px] border"
                style={{
                  borderColor: nonZero ? 'rgba(249,115,22,0.5)' : 'var(--border-subtle)',
                  backgroundColor: nonZero ? 'rgba(249,115,22,0.1)' : 'transparent',
                }}
                title={`${name} = ${val}`}
              >
                <span className="opacity-65 mr-0.5">{name}:</span>
                <span className={nonZero ? 'text-orange-400 font-bold' : 'opacity-60'}>
                  {formatNumber(val, 4)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tactile Keypad */}
      <Keypad
        onKeyPress={handleKeyPress}
        highlightedKeyId={highlightedKeyId}
        pressedKeyId={externalPressedKeyId ?? flashKey}
      />

      <div className="mt-2.5 text-center text-[10px] font-mono-tech opacity-50">
        {dict.calc.keyboardHint}
      </div>
    </div>
  );
};
