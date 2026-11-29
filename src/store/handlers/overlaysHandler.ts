import type { KeyId } from '../../types/keyIds';
import type { CalculatorMode, VariableName } from '../../types/calculator';
import {
  DEFAULT_NUMBER_FORMAT,
  DEFAULT_VARIABLES,
  evaluateComp,
  formatEng,
  formatNumber,
  formatNumberLatex,
  insertAtCursor,
  snapCursorToBoundary,
  toExactLatex,
  toMixedFractionLatex,
} from '../../engine';
import { MENU_MODE_ORDER, type KeyHandler, type ResultDisplayMode } from './types';
import { formatDmsLatex, nextDmsSymbol } from './helpers';

export const handleOverlaysKey: KeyHandler = (keyId, s, set) => {
  // Real OFF state lockout: only KEY_ON wakes up the calculator (preserving variables & setup!)
  if (s.isPoweredOff) {
    if (keyId === 'KEY_ON') {
      set({
        isPoweredOff: false,
        mode: 'COMP',
        menuOpen: false,
        setupOpen: false,
        clrOpen: false,
        rclOpen: false,
        optnOpen: false,
        shiftActive: false,
        alphaActive: false,
        stoPending: false,
        errorScreen: null,
        promptMode: 'NONE',
        promptKind: 'NONE',
        promptInput: '',
        expression: '',
        cursorPos: 0,
        result: null,
        justEvaluated: false,
        statusMessage: null,
        lastKeyPressed: keyId,
      });
    }
    return true;
  }

  set({ lastKeyPressed: keyId, statusMessage: null });

  if (keyId === 'KEY_ON') {
    set({
      isPoweredOff: false,
      mode: 'COMP',
      menuOpen: false,
      setupOpen: false,
      clrOpen: false,
      rclOpen: false,
      optnOpen: false,
      shiftActive: false,
      alphaActive: false,
      stoPending: false,
      errorScreen: null,
      promptMode: 'NONE',
      promptKind: 'NONE',
      promptInput: '',
      lastCalcRepeat: false,
      lastSolveRepeat: false,
      expression: '',
      cursorPos: 0,
      result: null,
      justEvaluated: false,
      dmsDisplay: false,
      mixedFracDisplay: false,
      engShift: 0,
    });
    return true;
  }

  // Authentic Error Screen [AC]:Cancel / [◄][►]:Goto (jumps cursor directly to offending token!)
  if (s.errorScreen && (s.mode === 'COMP' || s.mode === 'CMPLX')) {
    if (keyId === 'KEY_AC') {
      set({ errorScreen: null, expression: '', cursorPos: 0, result: null, justEvaluated: false });
      return true;
    }
    if (keyId === 'KEY_LEFT' || keyId === 'KEY_RIGHT') {
      const target =
        s.errorScreen.gotoPos !== undefined
          ? snapCursorToBoundary(s.expression, s.errorScreen.gotoPos)
          : s.expression.length;
      set({ errorScreen: null, result: null, cursorPos: target, justEvaluated: false });
      return true;
    }
    set({ errorScreen: null });
  }

  if (keyId === 'KEY_SHIFT') {
    set({ shiftActive: !s.shiftActive, alphaActive: false, stoPending: false });
    return true;
  }
  if (keyId === 'KEY_ALPHA') {
    set({ alphaActive: !s.alphaActive, shiftActive: false, stoPending: false });
    return true;
  }

  if (keyId === 'KEY_MODE' && s.shiftActive) {
    set({
      setupOpen: !s.setupOpen,
      setupPage: 0,
      menuOpen: false,
      optnOpen: false,
      clrOpen: false,
      rclOpen: false,
      shiftActive: false,
    });
    return true;
  }

  // SHIFT + DEL -> INS (toggle Insert / Overwrite cursor mode!)
  if (s.shiftActive && keyId === 'KEY_DEL') {
    set({
      overwriteMode: !s.overwriteMode,
      shiftActive: false,
      statusMessage: !s.overwriteMode ? 'OVR (Overwrite)' : 'INS (Insert)',
    });
    return true;
  }

  if (s.shiftActive && keyId === 'KEY_7') {
    set({ optnOpen: true, optnTab: 'const', menuOpen: false, setupOpen: false, clrOpen: false, rclOpen: false, shiftActive: false });
    return true;
  }
  if (s.shiftActive && keyId === 'KEY_8') {
    set({ optnOpen: true, optnTab: 'units', menuOpen: false, setupOpen: false, clrOpen: false, rclOpen: false, shiftActive: false });
    return true;
  }
  if (s.shiftActive && keyId === 'KEY_9') {
    set({ clrOpen: !s.clrOpen, menuOpen: false, setupOpen: false, optnOpen: false, rclOpen: false, shiftActive: false });
    return true;
  }
  if (s.shiftActive && keyId === 'KEY_STO') {
    set({ rclOpen: !s.rclOpen, menuOpen: false, setupOpen: false, optnOpen: false, clrOpen: false, stoPending: false, shiftActive: false });
    return true;
  }
  if (s.shiftActive && keyId === 'KEY_AC') {
    set({
      isPoweredOff: true,
      expression: '',
      cursorPos: 0,
      result: null,
      errorScreen: null,
      menuOpen: false,
      setupOpen: false,
      clrOpen: false,
      rclOpen: false,
      optnOpen: false,
      shiftActive: false,
      alphaActive: false,
      stoPending: false,
      statusMessage: 'OFF — Press ON',
    });
    return true;
  }
  if (s.shiftActive && keyId === 'KEY_FRAC') {
    if (s.result && typeof s.result.raw === 'number' && !s.result.error) {
      const nextMixed = !s.mixedFracDisplay;
      const mixed = nextMixed ? toMixedFractionLatex(s.result.raw) : null;
      const displayLatex = mixed ?? (s.result.exactLatex ?? formatNumberLatex(s.result.raw, 10, s.numberFormat));
      set({
        mixedFracDisplay: Boolean(mixed),
        resultDisplayMode: mixed ? 'MIXED' : 'EXACT',
        dmsDisplay: false,
        shiftActive: false,
        result: { ...s.result, displayLatex },
      });
      return true;
    }
  }
  if (s.shiftActive && keyId === 'KEY_ABS') {
    s.runPrimeFactorize();
    return true;
  }

  // Handle SHIFT + 9 (CLR / Reset menu)
  if (s.clrOpen) {
    if (keyId === 'KEY_1') {
      set({
        angleUnit: 'RAD',
        preferExact: true,
        numberFormat: { ...DEFAULT_NUMBER_FORMAT },
        fractionMode: 'd/c',
        statFreqEnabled: true,
        dmsDisplay: false,
        mixedFracDisplay: false,
        clrOpen: false,
        statusMessage: 'Setup Initialized',
      });
    } else if (keyId === 'KEY_2') {
      set({ variables: { ...DEFAULT_VARIABLES }, complexVariables: {}, clrOpen: false, statusMessage: 'Memory Cleared' });
    } else if (keyId === 'KEY_3') {
      s.resetAll();
      set({ statusMessage: 'Initialized All' });
    } else if (keyId === 'KEY_AC') {
      set({ clrOpen: false });
    }
    return true;
  }

  // Handle SHIFT + STO (RCL variable recall screen)
  if (s.rclOpen) {
    if (keyId === 'KEY_AC') {
      set({ rclOpen: false });
      return true;
    }
    const regMap: Partial<Record<KeyId, VariableName>> = {
      KEY_A: 'A', KEY_NEG: 'A', KEY_B: 'B', KEY_ABS: 'B', KEY_C: 'C', KEY_LOG: 'C',
      KEY_D: 'D', KEY_SIN: 'D', KEY_E: 'E', KEY_COS: 'E', KEY_F: 'F', KEY_TAN: 'F',
      KEY_X: 'X', KEY_RPAREN: 'X', KEY_Y: 'Y', KEY_SD: 'Y', KEY_MPLUS: 'M',
    };
    const reg = regMap[keyId];
    if (reg) {
      const cv = s.mode === 'CMPLX' ? s.complexVariables[reg] : undefined;
      if (cv && Math.abs(cv.im) > 1e-12) {
        const dec = `${formatNumber(cv.re)} ${cv.im < 0 ? '-' : '+'} ${formatNumber(Math.abs(cv.im))}i`;
        set({
          rclOpen: false,
          result: {
            raw: dec,
            decimal: dec,
            displayLatex: `${reg} = ${formatNumberLatex(cv.re)} ${cv.im < 0 ? '-' : '+'} ${formatNumberLatex(Math.abs(cv.im))}i`,
            isComplex: true,
            complexValue: cv,
          },
          statusMessage: `RCL ${reg}`,
        });
      } else {
        const v = s.variables[reg];
        set({
          rclOpen: false,
          result: {
            raw: v,
            decimal: formatNumber(v, 10, s.numberFormat),
            exactLatex: toExactLatex(v) ?? undefined,
            displayLatex: `${reg} = ${toExactLatex(v) ?? formatNumberLatex(v, 10, s.numberFormat)}`,
          },
          statusMessage: `RCL ${reg}`,
        });
      }
    }
    return true;
  }

  // 3-Page Authentic SETUP Menu (Page 0 keeps 1:DEG 2:RAD 3:GRAD for 100% replay compatibility!)
  if (s.setupOpen) {
    if (keyId === 'KEY_AC' || keyId === 'KEY_MODE') {
      set({ setupOpen: false, setupSub: 'NONE' });
      return true;
    }
    if (s.setupSub !== 'NONE') {
      const digitMap: Partial<Record<KeyId, number>> = {
        KEY_0: 0, KEY_1: 1, KEY_2: 2, KEY_3: 3, KEY_4: 4,
        KEY_5: 5, KEY_6: 6, KEY_7: 7, KEY_8: 8, KEY_9: 9,
      };
      const d = digitMap[keyId];
      if (d !== undefined) {
        const mode = s.setupSub === 'FIX_DIGITS' ? 'FIX' : 'SCI';
        set({
          numberFormat: { ...s.numberFormat, mode, digits: d },
          setupSub: 'NONE',
          setupOpen: false,
          statusMessage: `${mode === 'FIX' ? 'Fix' : 'Sci'} ${d}`,
        });
      }
      return true;
    }
    if (keyId === 'KEY_DOWN') {
      set({ setupPage: ((s.setupPage + 1) % 3) as 0 | 1 | 2 });
      return true;
    }
    if (keyId === 'KEY_UP') {
      set({ setupPage: ((s.setupPage + 2) % 3) as 0 | 1 | 2 });
      return true;
    }

    if (s.setupPage === 0) {
      if (keyId === 'KEY_1') set({ angleUnit: 'DEG', setupOpen: false });
      else if (keyId === 'KEY_2') set({ angleUnit: 'RAD', setupOpen: false });
      else if (keyId === 'KEY_3') set({ angleUnit: 'GRAD', setupOpen: false });
      else if (keyId === 'KEY_4') set({ preferExact: !s.preferExact, setupOpen: false });
      else if (keyId === 'KEY_5') set({ setupPage: 1 });
      return true;
    }
    if (s.setupPage === 1) {
      if (keyId === 'KEY_1') set({ setupSub: 'FIX_DIGITS' });
      else if (keyId === 'KEY_2') set({ setupSub: 'SCI_DIGITS' });
      else if (keyId === 'KEY_3') set({ numberFormat: { ...s.numberFormat, mode: 'NORM_1' }, setupOpen: false, statusMessage: 'Norm 1' });
      else if (keyId === 'KEY_4') set({ numberFormat: { ...s.numberFormat, mode: 'NORM_2' }, setupOpen: false, statusMessage: 'Norm 2' });
      else if (keyId === 'KEY_5') set({ fractionMode: s.fractionMode === 'd/c' ? 'ab/c' : 'd/c', setupOpen: false });
      return true;
    }
    // Page 2
    if (keyId === 'KEY_1') set({ statFreqEnabled: !s.statFreqEnabled, setupOpen: false });
    else if (keyId === 'KEY_2') set({ complexPolarDisplay: !s.complexPolarDisplay, setupOpen: false });
    else if (keyId === 'KEY_3') set({ numberFormat: { ...s.numberFormat, decimalMark: s.numberFormat.decimalMark === 'COMMA' ? 'DOT' : 'COMMA' }, setupOpen: false });
    else if (keyId === 'KEY_4') set({ numberFormat: { ...s.numberFormat, digitSeparator: !s.numberFormat.digitSeparator }, setupOpen: false });
    else if (keyId === 'KEY_5') set({ soundEnabled: !s.soundEnabled, setupOpen: false });
    return true;
  }

  if (keyId === 'KEY_MODE') {
    set({
      menuOpen: !s.menuOpen,
      menuCursor: Math.max(0, MENU_MODE_ORDER.indexOf(s.mode)),
      optnOpen: false,
      setupOpen: false,
      shiftActive: false,
      alphaActive: false,
    });
    return true;
  }

  // CONTEXT-SENSITIVE OPTN KEY HANDLING
  if (keyId === 'KEY_OPTN') {
    const isContextMode =
      s.mode === 'MATRIX' ||
      s.mode === 'VECTOR' ||
      s.mode === 'CMPLX' ||
      s.mode === 'STAT' ||
      s.mode === 'BASE_N' ||
      s.mode === 'VERIFY' ||
      s.mode === 'SPREADSHEET';
    set({
      optnOpen: !s.optnOpen,
      optnTab: isContextMode ? 'mode' : s.optnTab === 'mode' ? 'const' : s.optnTab,
      optnPage: 0,
      menuOpen: false,
      setupOpen: false,
      clrOpen: false,
      rclOpen: false,
      shiftActive: false,
    });
    return true;
  }

  if (
    s.optnOpen &&
    s.optnTab === 'mode' &&
    (s.mode === 'MATRIX' ||
      s.mode === 'VECTOR' ||
      s.mode === 'CMPLX' ||
      s.mode === 'STAT' ||
      s.mode === 'BASE_N' ||
      s.mode === 'VERIFY' ||
      s.mode === 'SPREADSHEET')
  ) {
    if (keyId === 'KEY_AC') {
      set({ optnOpen: false });
      return true;
    }
    if (keyId === 'KEY_DOWN' || keyId === 'KEY_UP') {
      set({ optnPage: s.optnPage === 0 ? 1 : 0 });
      return true;
    }

    if (s.mode === 'MATRIX') {
      if (s.optnPage === 0) {
        if (keyId === 'KEY_1') { set({ matrixStage: 'DEFINE', optnOpen: false }); return true; }
        if (keyId === 'KEY_2') { set({ matrixStage: 'EDIT', matrixEditCell: { row: 0, col: 0 }, matrixCellBuffer: '', optnOpen: false }); return true; }
        if (keyId === 'KEY_3') { s.insertSnippet('MatA'); return true; }
        if (keyId === 'KEY_4') { s.insertSnippet('MatB'); return true; }
        if (keyId === 'KEY_5') { s.insertSnippet('MatC'); return true; }
        if (keyId === 'KEY_6') { s.insertSnippet('MatD'); return true; }
      } else {
        if (keyId === 'KEY_1') { s.insertSnippet('MatAns'); return true; }
        if (keyId === 'KEY_2') { s.insertSnippet('Det('); return true; }
        if (keyId === 'KEY_3') { s.insertSnippet('Trn('); return true; }
        if (keyId === 'KEY_4') { s.insertSnippet('Identity('); return true; }
        if (keyId === 'KEY_5') { s.insertSnippet('Rank('); return true; }
        if (keyId === 'KEY_6') { s.insertSnippet('Rref('); return true; }
      }
      return true;
    }

    if (s.mode === 'VECTOR') {
      if (s.optnPage === 0) {
        if (keyId === 'KEY_1') { set({ vectorStage: 'DEFINE', optnOpen: false }); return true; }
        if (keyId === 'KEY_2') { set({ vectorStage: 'EDIT', vectorEditIdx: 0, vectorCellBuffer: '', optnOpen: false }); return true; }
        if (keyId === 'KEY_3') { s.insertSnippet('VctA'); return true; }
        if (keyId === 'KEY_4') { s.insertSnippet('VctB'); return true; }
        if (keyId === 'KEY_5') { s.insertSnippet('VctC'); return true; }
        if (keyId === 'KEY_6') { s.insertSnippet('VctD'); return true; }
      } else {
        if (keyId === 'KEY_1') { s.insertSnippet('VctAns'); return true; }
        if (keyId === 'KEY_2') { s.insertSnippet('·'); return true; }
        if (keyId === 'KEY_3') { s.insertSnippet('Angle('); return true; }
        if (keyId === 'KEY_4') { s.insertSnippet('UnitV('); return true; }
        if (keyId === 'KEY_5') { s.insertSnippet('Proj('); return true; }
      }
      return true;
    }

    if (s.mode === 'CMPLX') {
      if (keyId === 'KEY_1') { s.insertSnippet('arg('); return true; }
      if (keyId === 'KEY_2') { s.insertSnippet('conj('); return true; }
      if (keyId === 'KEY_3') { s.insertSnippet('ReP('); return true; }
      if (keyId === 'KEY_4') { s.insertSnippet('ImP('); return true; }
      if (keyId === 'KEY_5') {
        if (s.result?.complexPolar) {
          set({ complexPolarDisplay: true, result: { ...s.result, displayLatex: s.result.complexPolar }, optnOpen: false });
        } else {
          set({ complexPolarDisplay: true, optnOpen: false });
        }
        return true;
      }
      if (keyId === 'KEY_6') {
        if (s.result?.exactLatex) {
          set({ complexPolarDisplay: false, result: { ...s.result, displayLatex: s.result.exactLatex }, optnOpen: false });
        } else {
          set({ complexPolarDisplay: false, optnOpen: false });
        }
        return true;
      }
      return true;
    }

    if (s.mode === 'STAT') {
      if (keyId === 'KEY_1') { set({ statStage: 'SELECT', optnOpen: false }); return true; }
      if (keyId === 'KEY_2') { s.computeStatNow(); return true; }
      if (keyId === 'KEY_3') { set({ statStage: 'DATA', optnOpen: false }); return true; }
      if (keyId === 'KEY_4') {
        set({ statFreqEnabled: !s.statFreqEnabled, optnOpen: false, statusMessage: `Freq ${!s.statFreqEnabled ? 'ON' : 'OFF'}` });
        return true;
      }
      return true;
    }

    if (s.mode === 'BASE_N') {
      if (s.optnPage === 0) {
        if (keyId === 'KEY_1') { s.insertSnippet(' AND '); return true; }
        if (keyId === 'KEY_2') { s.insertSnippet(' OR '); return true; }
        if (keyId === 'KEY_3') { s.insertSnippet(' XOR '); return true; }
        if (keyId === 'KEY_4') { s.insertSnippet(' NOT '); return true; }
        if (keyId === 'KEY_5') { s.insertSnippet(' XNOR '); return true; }
        if (keyId === 'KEY_6') { s.insertSnippet(' NEG '); return true; }
      } else {
        if (keyId === 'KEY_1') { s.insertSnippet('d'); return true; }
        if (keyId === 'KEY_2') { s.insertSnippet('h'); return true; }
        if (keyId === 'KEY_3') { s.insertSnippet('b'); return true; }
        if (keyId === 'KEY_4') { s.insertSnippet('o'); return true; }
        if (keyId === 'KEY_5') { s.insertSnippet('Ans'); return true; }
      }
      return true;
    }

    if (s.mode === 'VERIFY') {
      const vOpMap: Partial<Record<KeyId, '=' | '!=' | '>' | '<' | '>=' | '<='>> = {
        KEY_1: '=', KEY_2: '!=', KEY_3: '>', KEY_4: '<', KEY_5: '>=', KEY_6: '<=',
      };
      if (keyId === 'KEY_7') {
        set({
          verifyOp2: s.verifyOp2 || '<',
          verifyActiveField: 'THIRD',
          verifyVerdict: null,
          optnOpen: false,
        });
        return true;
      }
      if (vOpMap[keyId]) {
        const picked = vOpMap[keyId]!;
        if (s.verifyActiveField === 'OP2' || s.verifyActiveField === 'THIRD') {
          set({ verifyOp2: picked, verifyActiveField: 'THIRD', verifyVerdict: null, optnOpen: false });
        } else {
          const nextField = s.verifyActiveField === 'LEFT' && s.verifyLeft.trim() !== '' ? 'RIGHT' : s.verifyActiveField;
          set({ verifyOp: picked, verifyActiveField: nextField, verifyVerdict: null, optnOpen: false });
        }
      }
      return true;
    }

    if (s.mode === 'SPREADSHEET') {
      if (keyId === 'KEY_1') { set({ sheetFillModal: 'FORMULA', sheetFillActiveField: 'EXPR', optnOpen: false }); return true; }
      if (keyId === 'KEY_2') { set({ sheetFillModal: 'VALUE', sheetFillActiveField: 'EXPR', optnOpen: false }); return true; }
      if (keyId === 'KEY_3') {
        set({ sheetCells: {}, sheetEvaluated: {}, sheetEditBuffer: '', sheetIsEditing: false, optnOpen: false, statusMessage: 'Sheet Cleared' });
        return true;
      }
      if (keyId === 'KEY_4') { s.insertSheetToken('$'); return true; }
      if (keyId === 'KEY_5') { s.insertSheetToken(':'); return true; }
      if (keyId === 'KEY_6') { s.insertSheetToken('SUM('); return true; }
      return true;
    }
  }

  if (s.optnOpen && keyId === 'KEY_AC') {
    set({ optnOpen: false });
    return true;
  }

  // Icon-grid MENU navigation
  if (s.menuOpen) {
    if (keyId === 'KEY_RIGHT') { set({ menuCursor: (s.menuCursor + 1) % MENU_MODE_ORDER.length }); return true; }
    if (keyId === 'KEY_LEFT') { set({ menuCursor: (s.menuCursor - 1 + MENU_MODE_ORDER.length) % MENU_MODE_ORDER.length }); return true; }
    if (keyId === 'KEY_DOWN') { set({ menuCursor: Math.min(MENU_MODE_ORDER.length - 1, s.menuCursor + 4) }); return true; }
    if (keyId === 'KEY_UP') { set({ menuCursor: Math.max(0, s.menuCursor - 4) }); return true; }
    if (keyId === 'KEY_EXE') { s.setMode(MENU_MODE_ORDER[s.menuCursor] ?? 'COMP'); return true; }
    const modeMap: Partial<Record<KeyId, CalculatorMode>> = {
      KEY_1: 'COMP', KEY_2: 'CMPLX', KEY_3: 'BASE_N', KEY_4: 'MATRIX',
      KEY_5: 'VECTOR', KEY_6: 'STAT', KEY_7: 'DIST', KEY_8: 'TABLE',
      KEY_9: 'EQN', KEY_A: 'INEQ', KEY_NEG: 'INEQ', KEY_B: 'SPREADSHEET',
      KEY_ABS: 'SPREADSHEET', KEY_C: 'RATIO', KEY_LOG: 'RATIO', KEY_D: 'VERIFY', KEY_SIN: 'VERIFY',
    };
    if (modeMap[keyId]) { s.setMode(modeMap[keyId]!); return true; }
    if (keyId === 'KEY_AC') { set({ menuOpen: false }); return true; }
    return true;
  }

  // ENG / SHIFT+ENG (←ENG) on numeric result in COMP mode!
  if (keyId === 'KEY_I' && !s.alphaActive && s.mode === 'COMP' && s.justEvaluated && s.result && typeof s.result.raw === 'number' && !s.result.error) {
    const nextShift = s.resultDisplayMode === 'ENG' ? s.engShift + (s.shiftActive ? -1 : 1) : (s.shiftActive ? -1 : 0);
    const latex = formatEng(s.result.raw, nextShift, true);
    set({
      engShift: nextShift,
      resultDisplayMode: 'ENG',
      dmsDisplay: false,
      mixedFracDisplay: false,
      shiftActive: false,
      result: { ...s.result, displayLatex: latex },
    });
    return true;
  }

  // S⇔D / DMS toggle & DMS input (° ' ")
  if (keyId === 'KEY_SD' && !s.alphaActive) {
    if (s.shiftActive) {
      if (!s.justEvaluated && (s.mode === 'COMP' || s.mode === 'CMPLX') && s.promptMode === 'NONE') {
        const sym = nextDmsSymbol(s.expression, s.cursorPos);
        const ed = insertAtCursor(s.expression, s.cursorPos, sym, s.overwriteMode);
        set({ expression: ed.expression, cursorPos: ed.cursorPos, shiftActive: false });
        return true;
      }
      const nextDms = !s.dmsDisplay;
      if (s.result && typeof s.result.raw === 'number' && !s.result.error) {
        const displayLatex = nextDms
          ? formatDmsLatex(s.result.raw)
          : s.preferExact && s.result.exactLatex
          ? s.result.exactLatex
          : formatNumberLatex(s.result.raw, 10, s.numberFormat);
        set({
          dmsDisplay: nextDms,
          resultDisplayMode: nextDms ? 'DMS' : 'EXACT',
          shiftActive: false,
          result: { ...s.result, displayLatex },
        });
      } else {
        set({ dmsDisplay: nextDms, shiftActive: false });
      }
      return true;
    }

    if (s.result && !s.result.error) {
      if (s.result.isComplex) {
        const nextToDec = s.resultDisplayMode !== 'DECIMAL';
        const displayLatex = nextToDec
          ? s.result.decimal
          : s.result.exactLatex ?? s.result.decimal;
        set({
          resultDisplayMode: nextToDec ? 'DECIMAL' : 'EXACT',
          dmsDisplay: false,
          result: { ...s.result, displayLatex },
        });
        return true;
      }
      if (typeof s.result.raw === 'number') {
        const mixed = toMixedFractionLatex(s.result.raw);
        let nextMode: ResultDisplayMode;
        let displayLatex: string;

        if (s.resultDisplayMode === 'EXACT') {
          if (s.fractionMode === 'ab/c' && mixed) {
            nextMode = 'MIXED';
            displayLatex = mixed;
          } else {
            nextMode = 'DECIMAL';
            displayLatex = formatNumberLatex(s.result.raw, 10, s.numberFormat);
          }
        } else if (s.resultDisplayMode === 'MIXED') {
          nextMode = 'DECIMAL';
          displayLatex = formatNumberLatex(s.result.raw, 10, s.numberFormat);
        } else {
          nextMode = 'EXACT';
          displayLatex = s.result.exactLatex ?? formatNumberLatex(s.result.raw, 10, s.numberFormat);
        }

        set({
          resultDisplayMode: nextMode,
          dmsDisplay: false,
          mixedFracDisplay: nextMode === 'MIXED',
          result: { ...s.result, displayLatex },
        });
        return true;
      }
    }
    return true;
  }

  // M+ / M-
  if (keyId === 'KEY_MPLUS' && !s.alphaActive && !s.stoPending) {
    let val = s.variables.Ans;
    if (s.expression.trim() && !s.justEvaluated && (s.mode === 'COMP' || s.mode === 'CMPLX')) {
      const evalRes = evaluateComp(s.expression, s.variables, s.angleUnit, s.preferExact, s.numberFormat);
      if (typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw)) val = evalRes.raw;
    } else if (s.result && typeof s.result.raw === 'number' && Number.isFinite(s.result.raw)) {
      val = s.result.raw;
    }
    const nextM = s.variables.M + (s.shiftActive ? -val : val);
    set({
      variables: { ...s.variables, M: nextM, Ans: val },
      shiftActive: false,
      justEvaluated: true,
      statusMessage: `${s.shiftActive ? 'M−' : 'M+'} (${formatNumber(nextM)})`,
    });
    return true;
  }

  // STO pending (supports BOTH real & complex values!)
  if (s.stoPending) {
    const regMap: Partial<Record<KeyId, VariableName>> = {
      KEY_A: 'A', KEY_NEG: 'A', KEY_B: 'B', KEY_ABS: 'B', KEY_C: 'C', KEY_LOG: 'C',
      KEY_D: 'D', KEY_SIN: 'D', KEY_E: 'E', KEY_COS: 'E', KEY_F: 'F', KEY_TAN: 'F',
      KEY_X: 'X', KEY_RPAREN: 'X', KEY_Y: 'Y', KEY_SD: 'Y', KEY_MPLUS: 'M',
    };
    const reg = regMap[keyId];
    if (reg) {
      if (s.mode === 'CMPLX' && s.result?.complexValue && !s.result.error) {
        const cv = s.result.complexValue;
        set({
          variables: { ...s.variables, [reg]: cv.re },
          complexVariables: { ...s.complexVariables, [reg]: cv },
          stoPending: false,
          statusMessage: `Ans → ${reg}`,
        });
        return true;
      }
      let valToStore = s.variables.Ans;
      if (s.result && typeof s.result.raw === 'number' && Number.isFinite(s.result.raw)) valToStore = s.result.raw;
      const nextComplex = { ...s.complexVariables };
      delete nextComplex[reg];
      set({
        variables: { ...s.variables, [reg]: valToStore },
        complexVariables: nextComplex,
        stoPending: false,
        statusMessage: `Ans → ${reg}`,
      });
      return true;
    }
    if (keyId === 'KEY_AC') {
      set({ stoPending: false });
      return true;
    }
  }

  if (keyId === 'KEY_STO') {
    set({ stoPending: !s.stoPending, shiftActive: false, alphaActive: false });
    return true;
  }

  return false;
};
