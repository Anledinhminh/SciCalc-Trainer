import type { KeyId } from '../../types/keyIds';
import type { HistoryEntry, VariableName } from '../../types/calculator';
import {
  deleteAtCursor,
  evaluateBaseN,
  evaluateComp,
  evaluateComplex,
  exprToLatex,
  extractVariables,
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
  // Row 1 scientific keys switch bases (x²=DEC, x^□=HEX, logₐ=BIN, ln=OCT), freeing Row 2 completely for A-F!
  if (keyId === 'KEY_SQR') { s.setBaseN('DEC'); return true; }
  if (keyId === 'KEY_POW') { s.setBaseN('HEX'); return true; }
  if (keyId === 'KEY_LOGBASE') { s.setBaseN('BIN'); return true; }
  if (keyId === 'KEY_LN') { s.setBaseN('OCT'); return true; }
  // AC clears current input ONLY while preserving Ans (baseNResult.value32)!
  if (keyId === 'KEY_AC') {
    set({ baseNExpr: '', baseNJustEvaluated: false, shiftActive: false, alphaActive: false });
    return true;
  }
  if (keyId === 'KEY_DEL') {
    set({ baseNExpr: s.baseNExpr.slice(0, -1), baseNJustEvaluated: false });
    return true;
  }
  if (keyId === 'KEY_EXE') {
    if (!s.baseNExpr.trim()) return true;
    const res = evaluateBaseN(s.baseNExpr, s.baseN, s.baseNResult.value32);
    set({ baseNResult: res, baseNJustEvaluated: !res.error });
    return true;
  }
  if (keyId === 'KEY_ANS') {
    const base = s.baseNJustEvaluated ? '' : s.baseNExpr;
    set({ baseNExpr: base + 'Ans', baseNJustEvaluated: false });
    return true;
  }
  const opMap: Partial<Record<KeyId, string>> = {
    KEY_ADD: '+', KEY_SUB: '-', KEY_MUL: '*', KEY_DIV: '/',
  };
  if (opMap[keyId]) {
    const base = s.baseNJustEvaluated ? 'Ans' : s.baseNExpr;
    set({ baseNExpr: base + opMap[keyId], baseNJustEvaluated: false, shiftActive: false, alphaActive: false });
    return true;
  }
  const bMap: Partial<Record<KeyId, string>> = {
    KEY_0: '0', KEY_1: '1', KEY_2: '2', KEY_3: '3', KEY_4: '4',
    KEY_5: '5', KEY_6: '6', KEY_7: '7', KEY_8: '8', KEY_9: '9',
    KEY_A: 'A', KEY_NEG: 'A', KEY_B: 'B', KEY_ABS: 'B', KEY_C: 'C', KEY_LOG: 'C',
    KEY_D: 'D', KEY_SIN: 'D', KEY_E: 'E', KEY_COS: 'E', KEY_F: 'F', KEY_TAN: 'F',
    KEY_LPAREN: '(', KEY_RPAREN: ')',
  };
  if (bMap[keyId]) {
    const base = s.baseNJustEvaluated ? '' : s.baseNExpr;
    set({ baseNExpr: base + bMap[keyId], baseNJustEvaluated: false, shiftActive: false, alphaActive: false });
  }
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
      set({ promptInput: s.promptInput.slice(0, -1), statusMessage: null });
      return true;
    }

    const commitCurrentPromptVal = (): { ok: boolean; val: number; nextVars: VariableScope } => {
      const currentVar = s.promptVar;
      const fallbackVal = s.variables[currentVar];
      if (s.promptInput.trim() === '') {
        return { ok: true, val: fallbackVal, nextVars: { ...s.variables } };
      }
      try {
        const val = parseExprInput(s.promptInput, s.variables, s.angleUnit, fallbackVal);
        if (!Number.isFinite(val)) {
          set({ statusMessage: 'Syntax ERROR' });
          return { ok: false, val: fallbackVal, nextVars: s.variables };
        }
        return { ok: true, val, nextVars: { ...s.variables, [currentVar]: val } };
      } catch {
        set({ statusMessage: 'Syntax ERROR' });
        return { ok: false, val: fallbackVal, nextVars: s.variables };
      }
    };

    // ▲ / ▼ navigate back and forth across variables in CALC / SOLVE prompt queue!
    if ((keyId === 'KEY_UP' || keyId === 'KEY_DOWN') && s.promptQueue.length > 1) {
      const { ok, nextVars } = commitCurrentPromptVal();
      if (!ok) return true;
      const delta = keyId === 'KEY_DOWN' ? 1 : -1;
      const nextIdx = (s.promptQueueIdx + delta + s.promptQueue.length) % s.promptQueue.length;
      const nextVar = s.promptQueue[nextIdx];
      const nextPm: PromptMode =
        s.promptKind === 'SOLVE'
          ? nextVar === s.solveTargetVar
            ? 'SOLVE_X0'
            : 'SOLVE_PARAM'
          : nextVar === 'X'
          ? 'CALC_X'
          : nextVar === 'Y'
          ? 'CALC_Y'
          : 'CALC_VAR';
      set({
        variables: nextVars,
        promptMode: nextPm,
        promptVar: nextVar,
        promptQueueIdx: nextIdx,
        promptInput: '',
        statusMessage: null,
      });
      return true;
    }

    // In multi-variable SOLVE, ◄ / ► (on empty input) or SHIFT+CALC selects the highlighted variable as solve target!
    if (
      s.promptKind === 'SOLVE' &&
      s.promptQueue.length > 1 &&
      ((keyId === 'KEY_LEFT' || keyId === 'KEY_RIGHT') && s.promptInput === '' ||
        (keyId === 'KEY_CALC' && s.shiftActive) ||
        keyId === 'KEY_SOLVE')
    ) {
      set({
        solveTargetVar: s.promptVar,
        promptMode: 'SOLVE_X0',
        shiftActive: false,
        statusMessage: `Target: ${s.promptVar}`,
      });
      return true;
    }

    // KEY_RIGHT inside unclosed frac/fn in prompt advances slot cleanly
    if (keyId === 'KEY_RIGHT' && s.promptInput !== '') {
      const ed = moveCursorRight(s.promptInput, s.promptInput.length);
      set({ promptInput: ed.expression });
      return true;
    }

    if (keyId === 'KEY_EXE') {
      const { ok, val, nextVars } = commitCurrentPromptVal();
      if (!ok) return true;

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
        const stmts = s.expression.includes(':')
          ? s.expression.split(':').map((p) => p.trim()).filter(Boolean)
          : [s.expression];
        const firstStmt = stmts[0] ?? s.expression;
        const evalRes =
          s.mode === 'CMPLX'
            ? evaluateComplex(firstStmt, nextVars, s.angleUnit, s.preferExact, s.complexVariables, s.numberFormat)
            : evaluateComp(firstStmt, nextVars, s.angleUnit, s.preferExact, s.numberFormat, s.fractionMode === 'ab/c');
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
          raw: evalRes.raw,
          exactLatex: evalRes.exactLatex,
          isComplex: evalRes.isComplex,
          complexValue: evalRes.complexValue,
          complexPolar: evalRes.complexPolar,
          timestamp: Date.now(),
        };
        const hasMoreStmts = stmts.length > 1 && !evalRes.error;
        set({
          variables: { ...nextVars, PreAns: s.variables.Ans, Ans: ansVal },
          complexVariables: nextComplexVars,
          result: evalRes,
          resultDisplayMode: s.preferExact ? 'EXACT' : 'DECIMAL',
          history: [calcEntry, ...s.history].slice(0, 30),
          promptMode: 'NONE',
          promptKind: 'NONE',
          promptInput: '',
          multiStmtQueue: hasMoreStmts ? stmts : [],
          multiStmtIdx: 0,
          multiStmtDisp: hasMoreStmts,
          justEvaluated: true,
          lastCalcRepeat: !hasMoreStmts,
          lastSolveRepeat: false,
          statusMessage: hasMoreStmts ? `Disp (1/${stmts.length}) · ${summaryTag}` : `CALC (${summaryTag})`,
        });
        return true;
      }

      if (s.promptKind === 'SOLVE') {
        const isOnTarget = s.promptVar === s.solveTargetVar;
        const nextQueueIdx = s.promptQueueIdx + 1;
        // Advance through non-target variables first; execute solver when pressing '=' on target var or at end of queue!
        if (!isOnTarget && nextQueueIdx < s.promptQueue.length) {
          const nextVar = s.promptQueue[nextQueueIdx];
          set({
            variables: nextVars,
            promptMode: nextVar === s.solveTargetVar ? 'SOLVE_X0' : 'SOLVE_PARAM',
            promptVar: nextVar,
            promptQueueIdx: nextQueueIdx,
            promptInput: '',
          });
          return true;
        }

        const x0 = isOnTarget ? val : nextVars[s.solveTargetVar];
        const sol = solveExpressionForX(
          s.expression,
          x0,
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
          raw: sol.raw,
          exactLatex: sol.exactLatex,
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
          lastSolveRepeat: true,
          statusMessage: sol.error ? sol.error : null,
        });
        return true;
      }
    }

    if (keyId === 'KEY_FRAC' && !s.shiftActive && !s.alphaActive) {
      const ed = insertFractionSmart(s.promptInput, s.promptInput.length);
      const nextInput = ed.expression.endsWith(',)') ? ed.expression.slice(0, -1) : ed.expression;
      set({ promptInput: nextInput });
      return true;
    }
    if (keyId === 'KEY_EXP' && !s.shiftActive && !s.alphaActive) {
      set({ promptInput: s.promptInput + '×10^' });
      return true;
    }
    const ch = keyToChar(keyId);
    if (ch && !s.shiftActive && !s.alphaActive) {
      set({ promptInput: s.promptInput + ch });
      return true;
    }
    const tok = keyToExpressionToken(keyId, s.shiftActive, s.alphaActive, 'COMP');
    if (tok) set({ promptInput: s.promptInput + tok, shiftActive: false, alphaActive: false });
    return true;
  }

  // 2D Vertical Cursor Navigation (▲ / ▼) inside frac/int/sum/prod/logBase/diff/nthRoot/^(...) FIRST, then Replay History!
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
        const restoredResult = {
          raw: entry.raw ?? (Number.isFinite(Number(entry.decimal)) ? Number(entry.decimal) : entry.decimal),
          decimal: entry.decimal,
          exactLatex: entry.exactLatex,
          displayLatex: entry.outputLatex,
          isComplex: entry.isComplex,
          complexValue: entry.complexValue,
          complexPolar: entry.complexPolar,
        };
        set({
          expression: cleanExpr,
          cursorPos: cleanExpr.length,
          result: restoredResult,
          historyCursor: nextIdx,
          justEvaluated: true,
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
        const restoredResult = {
          raw: entry.raw ?? (Number.isFinite(Number(entry.decimal)) ? Number(entry.decimal) : entry.decimal),
          decimal: entry.decimal,
          exactLatex: entry.exactLatex,
          displayLatex: entry.outputLatex,
          isComplex: entry.isComplex,
          complexValue: entry.complexValue,
          complexPolar: entry.complexPolar,
        };
        set({
          expression: cleanExpr,
          cursorPos: cleanExpr.length,
          result: restoredResult,
          historyCursor: nextIdx,
          justEvaluated: true,
          statusMessage: `REPLAY (${nextIdx + 1}/${s.history.length})`,
        });
      }
    } else if (s.historyCursor === 0) {
      set({ expression: '', cursorPos: 0, result: null, historyCursor: -1, justEvaluated: false });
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
      multiStmtQueue: [],
      multiStmtIdx: 0,
      multiStmtDisp: false,
      historyCursor: -1,
      dmsDisplay: false,
      mixedFracDisplay: false,
      engShift: 0,
    });
    return true;
  }

  if (keyId === 'KEY_DEL') {
    const ed = deleteAtCursor(s.expression, s.cursorPos);
    set({
      expression: ed.expression,
      cursorPos: ed.cursorPos,
      justEvaluated: false,
      lastCalcRepeat: false,
      lastSolveRepeat: false,
      multiStmtDisp: false,
    });
    return true;
  }

  if (keyId === 'KEY_EXE') {
    if (!s.expression.trim()) return true;
    const forceDecimal = s.shiftActive;

    // Multi-statement ':' stepping when Disp is active!
    if (s.multiStmtDisp && s.multiStmtIdx + 1 < s.multiStmtQueue.length) {
      const nextIdx = s.multiStmtIdx + 1;
      const stmt = s.multiStmtQueue[nextIdx];
      const useExact = forceDecimal ? false : s.preferExact;
      const evalRes =
        s.mode === 'CMPLX'
          ? evaluateComplex(stmt, s.variables, s.angleUnit, useExact, s.complexVariables, s.numberFormat)
          : evaluateComp(stmt, s.variables, s.angleUnit, useExact, s.numberFormat, s.fractionMode === 'ab/c');
      const nextAns = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : s.variables.Ans;
      const stillMore = nextIdx + 1 < s.multiStmtQueue.length && !evalRes.error;
      set({
        result: evalRes,
        errorScreen: evalRes.error ? { message: evalRes.error, gotoPos: evalRes.errorPos } : null,
        resultDisplayMode: useExact ? 'EXACT' : 'DECIMAL',
        variables: { ...s.variables, ...(evalRes.extraVars ?? {}), PreAns: s.variables.Ans, Ans: nextAns },
        multiStmtIdx: nextIdx,
        multiStmtDisp: stillMore,
        shiftActive: false,
        alphaActive: false,
        justEvaluated: true,
        statusMessage: stillMore ? `Disp (${nextIdx + 1}/${s.multiStmtQueue.length})` : null,
      });
      return true;
    }

    if (s.justEvaluated && s.lastCalcRepeat && !forceDecimal) {
      startCalcPrompt();
      return true;
    }
    if (s.justEvaluated && s.lastSolveRepeat && !forceDecimal) {
      startSolvePrompt();
      return true;
    }

    const stmts = s.expression.includes(':')
      ? s.expression.split(':').map((p) => p.trim()).filter(Boolean)
      : [s.expression];
    const targetExpr = stmts[0] ?? s.expression;
    const useExact = forceDecimal ? false : s.preferExact;
    const evalRes =
      s.mode === 'CMPLX'
        ? evaluateComplex(targetExpr, s.variables, s.angleUnit, useExact, s.complexVariables, s.numberFormat)
        : evaluateComp(targetExpr, s.variables, s.angleUnit, useExact, s.numberFormat, s.fractionMode === 'ab/c');

    const nextAns = typeof evalRes.raw === 'number' && Number.isFinite(evalRes.raw) ? evalRes.raw : s.variables.Ans;
    const nextComplexVars =
      s.mode === 'CMPLX' && evalRes.complexValue
        ? { ...s.complexVariables, Ans: evalRes.complexValue }
        : s.complexVariables;

    const displayResult =
      s.mode === 'CMPLX' &&
      !evalRes.error &&
      evalRes.forcedComplexFormat !== 'RECT' &&
      (evalRes.forcedComplexFormat === 'POLAR' || s.complexPolarDisplay) &&
      evalRes.complexPolar
        ? { ...evalRes, displayLatex: evalRes.complexPolar }
        : evalRes;

    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode: s.mode,
      input: s.expression,
      inputLatex: exprToLatex(s.expression),
      outputLatex: displayResult.displayLatex,
      decimal: displayResult.decimal,
      raw: displayResult.raw,
      exactLatex: displayResult.exactLatex,
      isComplex: displayResult.isComplex,
      complexValue: displayResult.complexValue,
      complexPolar: displayResult.complexPolar,
      timestamp: Date.now(),
    };

    const hasMoreStmts = stmts.length > 1 && !evalRes.error;
    set({
      result: displayResult,
      errorScreen: evalRes.error ? { message: evalRes.error, gotoPos: evalRes.errorPos } : null,
      resultDisplayMode: useExact ? 'EXACT' : 'DECIMAL',
      engShift: 0,
      variables: { ...s.variables, ...(evalRes.extraVars ?? {}), PreAns: s.variables.Ans, Ans: nextAns },
      complexVariables: nextComplexVars,
      history: evalRes.error ? s.history : [entry, ...s.history].slice(0, 30),
      multiStmtQueue: hasMoreStmts ? stmts : [],
      multiStmtIdx: 0,
      multiStmtDisp: hasMoreStmts,
      statusMessage: hasMoreStmts ? `Disp (1/${stmts.length})` : null,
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
      if (
        (CHAIN_OPERATORS.has(keyId) && !s.shiftActive && !s.alphaActive) ||
        token === '^3' ||
        token === '^(-1)' ||
        token === '!' ||
        token === '%' ||
        token === '𝐏' ||
        token === '𝐂'
      ) {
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
