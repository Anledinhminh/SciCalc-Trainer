import type { KeyId } from '../../types/keyIds';
import type { HistoryEntry, VariableName } from '../../types/calculator';
import {
  deleteAtCursor,
  evaluateBaseN,
  evaluateComp,
  evaluateComplex,
  exprToLatex,
  extractVariables,
  formatBaseN,
  formatNumber,
  insertAtCursor,
  insertFractionSmart,
  moveCursorDown,
  moveCursorLeft,
  moveCursorRight,
  moveCursorUp,
  solveExpressionForX,
  type VariableScope,
} from '../../engine';
import type { KeyHandler, PromptMode } from './types';
import { CHAIN_OPERATORS, keyToChar, keyToExpressionToken, parseExprInput } from './helpers';

export const handleBaseNKey: KeyHandler = (keyId, s, set) => {
  if (s.mode !== 'BASE_N') return false;
  if (keyId === 'KEY_SQR') { s.setBaseN('DEC'); return true; }
  if (keyId === 'KEY_POW') { s.setBaseN('HEX'); return true; }
  if (keyId === 'KEY_LOG') { s.setBaseN('BIN'); return true; }
  if (keyId === 'KEY_LN') { s.setBaseN('OCT'); return true; }
  if (keyId === 'KEY_AC') { set({ baseNExpr: '', baseNResult: formatBaseN(0) }); return true; }
  if (keyId === 'KEY_DEL') { set({ baseNExpr: s.baseNExpr.slice(0, -1) }); return true; }
  if (keyId === 'KEY_EXE') {
    set({ baseNResult: evaluateBaseN(s.baseNExpr, s.baseN, s.baseNResult.value32) });
    return true;
  }
  if (keyId === 'KEY_ANS') { set({ baseNExpr: s.baseNExpr + 'Ans' }); return true; }
  const bMap: Partial<Record<KeyId, string>> = {
    KEY_0: '0', KEY_1: '1', KEY_2: '2', KEY_3: '3', KEY_4: '4',
    KEY_5: '5', KEY_6: '6', KEY_7: '7', KEY_8: '8', KEY_9: '9',
    KEY_A: 'A', KEY_NEG: 'A', KEY_B: 'B', KEY_ABS: 'B', KEY_C: 'C', KEY_LOGBASE: 'C',
    KEY_D: 'D', KEY_SIN: 'D', KEY_E: 'E', KEY_COS: 'E', KEY_F: 'F', KEY_TAN: 'F',
    KEY_ADD: '+', KEY_SUB: '-', KEY_MUL: '*', KEY_DIV: '/', KEY_LPAREN: '(', KEY_RPAREN: ')',
  };
  if (bMap[keyId]) set({ baseNExpr: s.baseNExpr + bMap[keyId] });
  return true;
};

export const handleCompKey: KeyHandler = (keyId, s, set) => {
  // Multi-variable CALC & SOLVE prompt machine (accepts full expressions like pi/4, sqrt(2), 1/3!)
  if (s.promptMode !== 'NONE') {
    if (keyId === 'KEY_AC') {
      set({ promptMode: 'NONE', promptKind: 'NONE', promptInput: '', lastCalcRepeat: false, lastSolveRepeat: false });
      return true;
    }
    if (keyId === 'KEY_DEL') {
      set({ promptInput: s.promptInput.slice(0, -1) });
      return true;
    }
    if (keyId === 'KEY_EXE') {
      const currentVar = s.promptVar;
      const fallbackVal = s.variables[currentVar];
      let val: number;
      try {
        val = s.promptInput.trim() === ''
          ? fallbackVal
          : parseExprInput(s.promptInput, s.variables, s.angleUnit, fallbackVal);
      } catch {
        set({ statusMessage: 'Syntax ERROR', promptMode: 'NONE', promptKind: 'NONE', promptInput: '' });
        return true;
      }
      if (!Number.isFinite(val)) {
        set({ statusMessage: 'Syntax ERROR', promptMode: 'NONE', promptKind: 'NONE', promptInput: '' });
        return true;
      }

      const nextVars: VariableScope = { ...s.variables, [currentVar]: val };

      if (s.promptKind === 'CALC') {
        const nextQueueIdx = s.promptQueueIdx + 1;
        if (nextQueueIdx < s.promptQueue.length) {
          const nextVar = s.promptQueue[nextQueueIdx];
          const nextPm: PromptMode = nextVar === 'X' ? 'CALC_X' : nextVar === 'Y' ? 'CALC_Y' : 'CALC_VAR';
          set({
            variables: nextVars,
            promptMode: nextPm,
            promptVar: nextVar,
            promptQueueIdx: nextQueueIdx,
            promptInput: '',
          });
          return true;
        }
        const evalRes =
          s.mode === 'CMPLX'
            ? evaluateComplex(s.expression, nextVars, s.angleUnit, s.preferExact, s.complexVariables, s.numberFormat)
            : evaluateComp(s.expression, nextVars, s.angleUnit, s.preferExact, s.numberFormat, s.fractionMode === 'ab/c');
        const ansVal = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : nextVars.Ans;
        const nextComplexVars =
          s.mode === 'CMPLX' && evalRes.complexValue
            ? { ...s.complexVariables, Ans: evalRes.complexValue }
            : s.complexVariables;
        const summaryTag = s.promptQueue.map((v) => `${v}=${formatNumber(nextVars[v])}`).join(', ');
        const calcEntry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          mode: s.mode,
          input: `${s.expression} [${summaryTag}]`,
          inputLatex: exprToLatex(s.expression),
          outputLatex: evalRes.displayLatex,
          decimal: evalRes.decimal,
          timestamp: Date.now(),
        };
        set({
          variables: { ...nextVars, Ans: ansVal },
          complexVariables: nextComplexVars,
          result: evalRes,
          resultDisplayMode: s.preferExact ? 'EXACT' : 'DECIMAL',
          history: [calcEntry, ...s.history].slice(0, 30),
          promptMode: 'NONE',
          promptKind: 'NONE',
          promptInput: '',
          justEvaluated: true,
          lastCalcRepeat: true,
          lastSolveRepeat: false,
          statusMessage: `CALC (${summaryTag})`,
        });
        return true;
      }

      if (s.promptKind === 'SOLVE') {
        const nextQueueIdx = s.promptQueueIdx + 1;
        if (nextQueueIdx < s.promptQueue.length) {
          const nextVar = s.promptQueue[nextQueueIdx];
          const isTarget = nextQueueIdx === s.promptQueue.length - 1;
          set({
            variables: nextVars,
            promptMode: isTarget ? 'SOLVE_X0' : 'SOLVE_PARAM',
            promptVar: nextVar,
            promptQueueIdx: nextQueueIdx,
            promptInput: '',
          });
          return true;
        }

        const sol = solveExpressionForX(
          s.expression,
          val,
          nextVars,
          s.angleUnit,
          s.solveTargetVar,
          s.numberFormat
        );
        const rootVal = typeof sol.raw === 'number' && Number.isFinite(sol.raw) ? sol.raw : nextVars[s.solveTargetVar];
        const solveEntry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          mode: s.mode,
          input: `SOLVE(${s.expression})`,
          inputLatex: exprToLatex(s.expression),
          outputLatex: sol.displayLatex,
          decimal: sol.decimal,
          timestamp: Date.now(),
        };
        set({
          variables: { ...nextVars, [s.solveTargetVar]: rootVal, Ans: rootVal },
          result: sol,
          resultDisplayMode: 'DECIMAL',
          history: [solveEntry, ...s.history].slice(0, 30),
          promptMode: 'NONE',
          promptKind: 'NONE',
          promptInput: '',
          justEvaluated: true,
          lastCalcRepeat: false,
          lastSolveRepeat: !sol.error,
          statusMessage: sol.error ? sol.error : null,
        });
        return true;
      }
    }

    if (keyId === 'KEY_EXP') { set({ promptInput: s.promptInput + 'e' }); return true; }
    const ch = keyToChar(keyId);
    if (ch) { set({ promptInput: s.promptInput + ch }); return true; }
    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) set({ promptInput: s.promptInput + tok, shiftActive: false, alphaActive: false });
    return true;
  }

  // 2D Vertical Cursor Navigation (▲ / ▼) inside frac/int/sum/prod/logBase FIRST, then Replay History!
  if (keyId === 'KEY_UP') {
    if (!s.justEvaluated) {
      const upJump = moveCursorUp(s.expression, s.cursorPos);
      if (upJump) {
        set({ expression: upJump.expression, cursorPos: upJump.cursorPos });
        return true;
      }
    }
    if (s.history.length > 0) {
      const nextIdx = Math.min(s.history.length - 1, s.historyCursor + 1);
      const entry = s.history[nextIdx];
      if (entry) {
        const cleanExpr = entry.input.split(' [')[0].replace(/^SOLVE\((.*)\)$/, '$1');
        set({
          expression: cleanExpr,
          cursorPos: cleanExpr.length,
          historyCursor: nextIdx,
          justEvaluated: false,
          lastCalcRepeat: false,
          lastSolveRepeat: false,
          statusMessage: `REPLAY (${nextIdx + 1}/${s.history.length})`,
        });
      }
    }
    return true;
  }
  if (keyId === 'KEY_DOWN') {
    if (!s.justEvaluated) {
      const downJump = moveCursorDown(s.expression, s.cursorPos);
      if (downJump) {
        set({ expression: downJump.expression, cursorPos: downJump.cursorPos });
        return true;
      }
    }
    if (s.historyCursor > 0) {
      const nextIdx = s.historyCursor - 1;
      const entry = s.history[nextIdx];
      if (entry) {
        const cleanExpr = entry.input.split(' [')[0].replace(/^SOLVE\((.*)\)$/, '$1');
        set({
          expression: cleanExpr,
          cursorPos: cleanExpr.length,
          historyCursor: nextIdx,
          justEvaluated: false,
          statusMessage: `REPLAY (${nextIdx + 1}/${s.history.length})`,
        });
      }
    } else if (s.historyCursor === 0) {
      set({ expression: '', cursorPos: 0, historyCursor: -1, justEvaluated: false });
    }
    return true;
  }

  // 2D Horizontal Cursor Navigation (◄ / ►)!
  if (keyId === 'KEY_LEFT') {
    if (s.justEvaluated && s.expression.length > 0) {
      set({ cursorPos: s.expression.length, justEvaluated: false, lastCalcRepeat: false, lastSolveRepeat: false });
      return true;
    }
    const ed = moveCursorLeft(s.expression, s.cursorPos);
    set({ expression: ed.expression, cursorPos: ed.cursorPos, justEvaluated: false });
    return true;
  }
  if (keyId === 'KEY_RIGHT') {
    if (s.justEvaluated && s.expression.length > 0) {
      set({ cursorPos: 0, justEvaluated: false, lastCalcRepeat: false, lastSolveRepeat: false });
      return true;
    }
    const ed = moveCursorRight(s.expression, s.cursorPos);
    set({ expression: ed.expression, cursorPos: ed.cursorPos, justEvaluated: false });
    return true;
  }

  // CALC & SOLVE initiation (multi-variable queue!)
  const startCalcPrompt = () => {
    const vars = extractVariables(s.expression);
    const queue: VariableName[] = vars.length > 0 ? vars : ['X'];
    const firstVar = queue[0];
    const pm: PromptMode = firstVar === 'X' ? 'CALC_X' : firstVar === 'Y' ? 'CALC_Y' : 'CALC_VAR';
    set({
      promptMode: pm,
      promptKind: 'CALC',
      promptVar: firstVar,
      promptQueue: queue,
      promptQueueIdx: 0,
      promptInput: '',
      shiftActive: false,
    });
  };

  const startSolvePrompt = () => {
    const vars = extractVariables(s.expression);
    const target: VariableName = vars.includes('X') ? 'X' : (vars[0] ?? 'X');
    const params = vars.filter((v) => v !== target);
    const queue: VariableName[] = [...params, target];
    const firstVar = queue[0];
    const isTarget = queue.length === 1;
    set({
      promptMode: isTarget ? 'SOLVE_X0' : 'SOLVE_PARAM',
      promptKind: 'SOLVE',
      solveTargetVar: target,
      promptVar: firstVar,
      promptQueue: queue,
      promptQueueIdx: 0,
      promptInput: '',
      shiftActive: false,
    });
  };

  if (keyId === 'KEY_CALC') {
    if (s.alphaActive) {
      const baseExpr = s.justEvaluated ? '' : s.expression;
      const basePos = s.justEvaluated ? 0 : Math.min(s.cursorPos, baseExpr.length);
      const ed = insertAtCursor(baseExpr, basePos, '=', s.overwriteMode);
      set({ expression: ed.expression, cursorPos: ed.cursorPos, alphaActive: false, justEvaluated: false });
    } else if (s.shiftActive) {
      startSolvePrompt();
    } else {
      startCalcPrompt();
    }
    return true;
  }

  if (keyId === 'KEY_SOLVE') {
    startSolvePrompt();
    return true;
  }

  if (keyId === 'KEY_AC') {
    set({
      expression: '',
      cursorPos: 0,
      result: null,
      errorScreen: null,
      shiftActive: false,
      alphaActive: false,
      stoPending: false,
      justEvaluated: false,
      lastCalcRepeat: false,
      lastSolveRepeat: false,
      historyCursor: -1,
      dmsDisplay: false,
      mixedFracDisplay: false,
      engShift: 0,
    });
    return true;
  }

  if (keyId === 'KEY_DEL') {
    const ed = deleteAtCursor(s.expression, s.cursorPos);
    set({ expression: ed.expression, cursorPos: ed.cursorPos, justEvaluated: false, lastCalcRepeat: false, lastSolveRepeat: false });
    return true;
  }

  if (keyId === 'KEY_EXE') {
    if (!s.expression.trim()) return true;
    if (s.justEvaluated && s.lastCalcRepeat) {
      startCalcPrompt();
      return true;
    }
    if (s.justEvaluated && s.lastSolveRepeat) {
      startSolvePrompt();
      return true;
    }

    const evalRes =
      s.mode === 'CMPLX'
        ? evaluateComplex(s.expression, s.variables, s.angleUnit, s.preferExact, s.complexVariables, s.numberFormat)
        : evaluateComp(s.expression, s.variables, s.angleUnit, s.preferExact, s.numberFormat, s.fractionMode === 'ab/c');

    const nextAns = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : s.variables.Ans;
    const nextComplexVars =
      s.mode === 'CMPLX' && evalRes.complexValue
        ? { ...s.complexVariables, Ans: evalRes.complexValue }
        : s.complexVariables;

    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode: s.mode,
      input: s.expression,
      inputLatex: exprToLatex(s.expression),
      outputLatex: evalRes.displayLatex,
      decimal: evalRes.decimal,
      timestamp: Date.now(),
    };

    const displayResult =
      s.mode === 'CMPLX' && s.complexPolarDisplay && evalRes.complexPolar && !evalRes.error
        ? { ...evalRes, displayLatex: evalRes.complexPolar }
        : evalRes;

    set({
      result: displayResult,
      errorScreen: evalRes.error ? { message: evalRes.error, gotoPos: evalRes.errorPos } : null,
      resultDisplayMode: s.preferExact ? 'EXACT' : 'DECIMAL',
      engShift: 0,
      variables: { ...s.variables, ...(evalRes.extraVars ?? {}), Ans: nextAns },
      complexVariables: nextComplexVars,
      history: evalRes.error ? s.history : [entry, ...s.history].slice(0, 30),
      shiftActive: false,
      alphaActive: false,
      justEvaluated: true,
      lastCalcRepeat: false,
      lastSolveRepeat: false,
      historyCursor: -1,
      dmsDisplay: false,
      mixedFracDisplay: false,
    });
    return true;
  }

  // Smart KEY_FRAC in COMP/CMPLX: lifts preceding number/var/(...) into numerator like real 580!
  if (keyId === 'KEY_FRAC' && !s.shiftActive && !s.alphaActive) {
    const baseExpr = s.justEvaluated ? '' : s.expression;
    const basePos = s.justEvaluated ? 0 : Math.min(s.cursorPos, baseExpr.length);
    const ed = insertFractionSmart(baseExpr, basePos);
    set({
      expression: ed.expression,
      cursorPos: ed.cursorPos,
      justEvaluated: false,
      lastCalcRepeat: false,
      lastSolveRepeat: false,
      errorScreen: null,
    });
    return true;
  }

  const token = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, s.mode);
  if (token !== null) {
    let baseExpr = s.expression;
    let basePos = Math.min(s.cursorPos, baseExpr.length);
    if (s.justEvaluated) {
      if ((CHAIN_OPERATORS.has(keyId) && !s.shiftActive && !s.alphaActive) || token === '!' || token === '%' || token === '𝐏' || token === '𝐂') {
        baseExpr = 'Ans';
        basePos = baseExpr.length;
      } else {
        baseExpr = '';
        basePos = 0;
      }
    }
    const ed = insertAtCursor(baseExpr, basePos, token, s.overwriteMode);
    set({
      expression: ed.expression,
      cursorPos: ed.cursorPos,
      shiftActive: false,
      alphaActive: false,
      justEvaluated: false,
      lastCalcRepeat: false,
      lastSolveRepeat: false,
      errorScreen: null,
    });
  }
  return true;
};
