import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useCalculatorStore } from '../../store/calculatorStore';
import { useTrainerStore } from '../../store/trainerStore';
import type { KeyId } from '../../types/keyIds';
import { formatNumber } from '../../engine';
import { playKeyClick, triggerHaptic } from '../../utils/sound';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { LcdScreen } from './LcdScreen';
import { Keypad } from './Keypad';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface CalculatorProps {
  highlightedKeyId?: KeyId | null;
  onUserKeyPress?: (keyId: KeyId) => void;
  externalPressedKeyId?: KeyId | null;
}

const KEYBOARD_MAP: Record<string, KeyId> = {
  '0': 'KEY_0', '1': 'KEY_1', '2': 'KEY_2', '3': 'KEY_3', '4': 'KEY_4',
  '5': 'KEY_5', '6': 'KEY_6', '7': 'KEY_7', '8': 'KEY_8', '9': 'KEY_9',
  '.': 'KEY_DOT', '+': 'KEY_ADD', '-': 'KEY_SUB', '*': 'KEY_MUL', '/': 'KEY_DIV',
  '(': 'KEY_LPAREN', ')': 'KEY_RPAREN', '^': 'KEY_POW', '=': 'KEY_EXE', ',': 'KEY_COMMA',
  Enter: 'KEY_EXE', Backspace: 'KEY_DEL', Delete: 'KEY_DEL', Escape: 'KEY_AC',
  ArrowUp: 'KEY_UP', ArrowDown: 'KEY_DOWN', ArrowLeft: 'KEY_LEFT', ArrowRight: 'KEY_RIGHT',
  x: 'KEY_X', X: 'KEY_X', y: 'KEY_Y', Y: 'KEY_Y',
  a: 'KEY_A', A: 'KEY_A', b: 'KEY_B', B: 'KEY_B', c: 'KEY_C', C: 'KEY_C',
  d: 'KEY_D', D: 'KEY_D', f: 'KEY_F', F: 'KEY_F',
  e: 'KEY_E_CONST', E: 'KEY_E', i: 'KEY_I', p: 'KEY_PI',
};

export const Calculator: React.FC<CalculatorProps> = ({
  highlightedKeyId = null,
  onUserKeyPress,
  externalPressedKeyId = null,
}) => {
  const pressKey = useCalculatorStore((s) => s.pressKey);
  const resetAll = useCalculatorStore((s) => s.resetAll);
  const soundEnabled = useCalculatorStore((s) => s.soundEnabled);
  const toggleSound = useCalculatorStore((s) => s.toggleSound);
  const variables = useCalculatorStore((s) => s.variables);
  const locale = useTrainerStore((s) => s.locale);
  const dict = locale === 'vi' ? vi : en;

  const [flashKey, setFlashKey] = useState<KeyId | null>(null);

  const handleKeyPress = useCallback(
    (keyId: KeyId) => {
      if (soundEnabled) {
        const variant =
          keyId === 'KEY_AC' || keyId === 'KEY_DEL' || keyId === 'KEY_EXE'
            ? 'accent'
            : keyId === 'KEY_SHIFT' || keyId === 'KEY_ALPHA' || keyId === 'KEY_MODE'
            ? 'control'
            : 'normal';
        playKeyClick(variant);
        triggerHaptic(variant);
      }
      setFlashKey(keyId);
      window.setTimeout(() => setFlashKey((prev) => (prev === keyId ? null : prev)), 125);
      pressKey(keyId);
      onUserKeyPress?.(keyId);
    },
    [soundEnabled, pressKey, onUserKeyPress]
  );

  const keyPressRef = useRef(handleKeyPress);

  useEffect(() => {
    keyPressRef.current = handleKeyPress;
  }, [handleKeyPress]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      const tag = targetEl?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        // Allow Escape / Enter inside LCD cell inputs to release focus cleanly to calculator keys
        if (targetEl?.closest('.hw-lcd-glass') && (e.key === 'Escape' || e.key === 'Enter')) {
          e.preventDefault();
          targetEl.blur();
          keyPressRef.current(e.key === 'Escape' ? 'KEY_AC' : 'KEY_EXE');
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Shift+Enter -> SHIFT + = (≈ forced decimal)
      if (e.key === 'Enter' && e.shiftKey) {
        e.preventDefault();
        keyPressRef.current('KEY_SHIFT');
        keyPressRef.current('KEY_EXE');
        return;
      }
      // ! -> SHIFT + ( (preserves Ans! auto-chaining!)
      if (e.key === '!') {
        e.preventDefault();
        keyPressRef.current('KEY_SHIFT');
        keyPressRef.current('KEY_LPAREN');
        return;
      }
      // % -> SHIFT + Ans (preserves Ans% auto-chaining!)
      if (e.key === '%') {
        e.preventDefault();
        keyPressRef.current('KEY_SHIFT');
        keyPressRef.current('KEY_ANS');
        return;
      }
      // : -> ALPHA + ∫ (multi-statement separator)
      if (e.key === ':') {
        e.preventDefault();
        keyPressRef.current('KEY_ALPHA');
        keyPressRef.current('KEY_INT');
        return;
      }
      // m / M -> ALPHA + M+ (variable M)
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        keyPressRef.current('KEY_ALPHA');
        keyPressRef.current('KEY_MPLUS');
        return;
      }

      const mapped = KEYBOARD_MAP[e.key];
      if (mapped) {
        e.preventDefault();
        keyPressRef.current(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeRegs: Array<['A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'M' | 'X' | 'Y' | 'Ans', number]> = [
    ['A', variables.A],
    ['B', variables.B],
    ['C', variables.C],
    ['D', variables.D],
    ['E', variables.E],
    ['F', variables.F],
    ['M', variables.M],
    ['X', variables.X],
    ['Y', variables.Y],
    ['Ans', variables.Ans],
  ];

  return (
    <div className="max-w-[358px] mx-auto w-full space-y-2">
      {/* PHOTOREALISTIC HANDHELD SCIENTIFIC CALCULATOR CHASSIS */}
      <div className="hw-body px-3.5 pt-3 pb-4">
        {/* Glossy Black Acrylic Display Surround (Housing Nameplate + Solar Strip + Reflective LCD) */}
        <div className="hw-display-surround px-2.5 pt-2 pb-2.5 mb-2.5">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-tech text-[13px] font-black tracking-[0.14em] text-zinc-100">
                  SC-X1
                </span>
                <span className="font-mono-tech text-[8.5px] font-semibold tracking-[0.16em] text-zinc-400">
                  SCIENTIFIC
                </span>
              </div>
              <div className="font-mono-tech text-[7.5px] tracking-[0.13em] text-amber-400/90 leading-none mt-0.5">
                NATURAL TEXTBOOK DISPLAY
              </div>
            </div>

            {/* Decorative 4-Cell Photovoltaic Solar Window */}
            <div
              className="hw-solar h-[20px] w-[72px] rounded-[3px] grid grid-cols-4 overflow-hidden shrink-0"
              aria-hidden="true"
            >
              <div className="hw-solar-cell" />
              <div className="hw-solar-cell" />
              <div className="hw-solar-cell" />
              <div className="hw-solar-cell" />
            </div>
          </div>

          {/* Recessed Pale-Sage Reflective Monochrome Dot-Matrix LCD */}
          <LcdScreen />
        </div>

        {/* Sculpted 580-Class Physical Keypad */}
        <Keypad
          onKeyPress={handleKeyPress}
          highlightedKeyId={highlightedKeyId}
          pressedKeyId={externalPressedKeyId ?? flashKey}
        />
      </div>

      {/* Slim External Utility & Live Memory Companion Bar (separate from physical calculator body) */}
      <div
        className="rounded-lg border px-2.5 py-1.5"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center justify-between gap-1 mb-1">
          <span className="font-mono-tech text-[8.5px] tracking-widest opacity-65">
            {dict.calc.memoryTitle}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={
                locale === 'vi'
                  ? soundEnabled ? 'Tắt âm & rung bấm phím' : 'Bật âm & rung bấm phím'
                  : soundEnabled ? 'Mute key click & haptics' : 'Unmute key click & haptics'
              }
              title={
                locale === 'vi'
                  ? soundEnabled ? 'Âm & rung bấm phím: BẬT' : 'Âm & rung bấm phím: TẮT'
                  : soundEnabled ? 'Key click & haptics: ON' : 'Key click & haptics: OFF'
              }
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-mono-tech opacity-75 hover:opacity-100 cursor-pointer"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              {soundEnabled ? <Volume2 className="w-2.5 h-2.5 text-orange-400" /> : <VolumeX className="w-2.5 h-2.5" />}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-mono-tech opacity-75 hover:opacity-100 cursor-pointer whitespace-nowrap"
              style={{ borderColor: 'var(--border-strong)' }}
              title={dict.calc.resetCalc}
            >
              <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
              {dict.calc.resetCalc}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1">
          {activeRegs.map(([name, val]) => {
            const nonZero = Math.abs(val) > 1e-12;
            const isAns = name === 'Ans';
            return (
              <div
                key={name}
                className="px-1 py-0.5 rounded text-center font-mono-tech text-[9.5px] border truncate"
                style={{
                  borderColor: nonZero ? 'var(--accent-border)' : 'var(--border-hairline)',
                  backgroundColor: nonZero ? 'var(--accent-soft)' : 'transparent',
                }}
                title={`${name} = ${val}`}
              >
                <span className="opacity-65 mr-0.5">{name}:</span>
                <span className="font-bold" style={{ color: nonZero ? 'var(--accent)' : 'var(--text-muted)' }}>
                  {formatNumber(val, isAns ? 6 : 4)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
