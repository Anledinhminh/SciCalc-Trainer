import { describe, it, expect, beforeEach } from 'vitest';
import { useCalculatorStore } from '../src/store/calculatorStore';
import type { KeyId } from '../src/types/keyIds';

const pressSeq = (...keys: KeyId[]) => {
  const press = useCalculatorStore.getState().pressKey;
  for (const k of keys) press(k);
};

describe('v1.1 Full Virtual Keypad UX — STAT, SPREADSHEET & VERIFY', () => {
  beforeEach(() => {
    useCalculatorStore.getState().resetAll();
  });

  describe('STAT Mode (100% Virtual Keypad Table Editing)', () => {
    it('edits cells with numbers & expressions via virtual keypad, advances row on =, and navigates columns with D-pad', () => {
      // MENU -> 6 (STAT) -> 1 (1-Var)
      pressSeq('KEY_MODE', 'KEY_6', 'KEY_1');
      expect(useCalculatorStore.getState().statStage).toBe('DATA');
      expect(useCalculatorStore.getState().statEditCell).toEqual({ row: 0, col: 'x' });

      // Type 15 = into row 0 X -> commits 15 and moves to row 1
      pressSeq('KEY_1', 'KEY_5', 'KEY_EXE');
      expect(useCalculatorStore.getState().statRows[0].x).toBe(15);
      expect(useCalculatorStore.getState().statEditCell).toEqual({ row: 1, col: 'x' });

      // Type expression 1/2 = into row 1 X -> commits 0.5 and moves to row 2
      pressSeq('KEY_1', 'KEY_DIV', 'KEY_2', 'KEY_EXE');
      expect(useCalculatorStore.getState().statRows[1].x).toBeCloseTo(0.5, 10);
      expect(useCalculatorStore.getState().statEditCell).toEqual({ row: 2, col: 'x' });

      // Move right to Freq column, type 7, then press UP -> auto-commits 7 and moves to row 1 Freq
      pressSeq('KEY_RIGHT', 'KEY_7', 'KEY_UP');
      expect(useCalculatorStore.getState().statRows[2].freq).toBe(7);
      expect(useCalculatorStore.getState().statEditCell).toEqual({ row: 1, col: 'freq' });
    });

    it('appends a new row at the bottom virtual slot and deletes buffer/row with DEL', () => {
      pressSeq('KEY_MODE', 'KEY_6', 'KEY_1');
      const initialCount = useCalculatorStore.getState().statRows.length; // 4

      // Navigate down 4 times to virtual append slot (row === 4)
      pressSeq('KEY_DOWN', 'KEY_DOWN', 'KEY_DOWN', 'KEY_DOWN');
      expect(useCalculatorStore.getState().statEditCell.row).toBe(initialCount);

      // Type 99, DEL once -> buffer '9', type 5 -> '95', EXE -> appends row 5 with x=95!
      pressSeq('KEY_9', 'KEY_9', 'KEY_DEL', 'KEY_5', 'KEY_EXE');
      expect(useCalculatorStore.getState().statRows.length).toBe(initialCount + 1);
      expect(useCalculatorStore.getState().statRows[initialCount].x).toBe(95);

      // Go back up to newly added row and press DEL on empty buffer -> deletes that row
      pressSeq('KEY_UP', 'KEY_DEL');
      expect(useCalculatorStore.getState().statRows.length).toBe(initialCount);
    });

    it('supports 2-Var linear regression entry (X & Y) purely via keypad and commits pending buffer on OPTN -> 2', () => {
      pressSeq('KEY_MODE', 'KEY_6', 'KEY_2'); // 2_VAR_LIN
      // Replace 4 rows with clean linear points y = 2x + 1 -> (1,3), (2,5), (3,7), (4,9)
      useCalculatorStore.getState().setStatRows([
        { x: 1, y: 3, freq: 1 },
        { x: 2, y: 5, freq: 1 },
        { x: 3, y: 7, freq: 1 },
      ]);
      // Navigate to virtual row 3, enter x=4, move right to Y, type 9 (uncommitted!), press OPTN -> 2
      pressSeq('KEY_DOWN', 'KEY_DOWN', 'KEY_DOWN', 'KEY_4', 'KEY_RIGHT', 'KEY_9', 'KEY_OPTN', 'KEY_2');
      const st = useCalculatorStore.getState();
      expect(st.statStage).toBe('RESULT');
      expect(st.statRows.length).toBe(4);
      expect(st.statRows[3].y).toBe(9);
      expect(st.statResult?.regression?.a).toBeCloseTo(1, 6);
      expect(st.statResult?.regression?.b).toBeCloseTo(2, 6);
      expect(st.statResult?.regression?.r).toBeCloseTo(1, 6);
    });
  });

  describe('SPREADSHEET Mode (100% Virtual Keypad Formula & Value Entry)', () => {
    it('enters numeric values and formulas using ALPHA+CALC (=), ALPHA+A..E, operators, and = to commit & move down', () => {
      // MENU -> B (SPREADSHEET)
      pressSeq('KEY_MODE', 'KEY_B');
      expect(useCalculatorStore.getState().sheetSelectedCell).toBe('A1');

      // Move to C1, enter 15 = -> commits C1=15 and moves to C2
      pressSeq('KEY_RIGHT', 'KEY_RIGHT', 'KEY_1', 'KEY_5', 'KEY_EXE');
      expect(useCalculatorStore.getState().sheetCells.C1).toBe('15');
      expect(useCalculatorStore.getState().sheetEvaluated.C1).toBe(15);
      expect(useCalculatorStore.getState().sheetSelectedCell).toBe('C2');

      // Enter formula =2*A1+3 purely via virtual keys (A1 is preloaded as 2 -> result = 7)
      pressSeq(
        'KEY_ALPHA', 'KEY_CALC', // =
        'KEY_2', 'KEY_MUL',
        'KEY_ALPHA', 'KEY_NEG', // A
        'KEY_1', 'KEY_ADD', 'KEY_3',
        'KEY_EXE'
      );
      expect(useCalculatorStore.getState().sheetCells.C2).toBe('=2*A1+3');
      expect(useCalculatorStore.getState().sheetEvaluated.C2).toBe(7);
      expect(useCalculatorStore.getState().sheetSelectedCell).toBe('C3');
    });

    it('inserts absolute lock $, range :, and SUM( via OPTN 4/5/6 and evaluates formulas', () => {
      pressSeq('KEY_MODE', 'KEY_B');
      // Move to D1 and enter =$A$1*10 via OPTN -> 4 ($)
      pressSeq('KEY_RIGHT', 'KEY_RIGHT', 'KEY_RIGHT'); // D1
      pressSeq(
        'KEY_ALPHA', 'KEY_CALC', // =
        'KEY_OPTN', 'KEY_4', // $
        'KEY_ALPHA', 'KEY_NEG', // A
        'KEY_OPTN', 'KEY_4', // $
        'KEY_1', 'KEY_MUL', 'KEY_1', 'KEY_0',
        'KEY_EXE'
      );
      expect(useCalculatorStore.getState().sheetCells.D1).toBe('=$A$1*10');
      expect(useCalculatorStore.getState().sheetEvaluated.D1).toBe(20);

      // In D2, enter =SUM(A1:A3) via OPTN -> 6 (SUM() and OPTN -> 5 (:)
      pressSeq(
        'KEY_ALPHA', 'KEY_CALC',
        'KEY_OPTN', 'KEY_6', // SUM(
        'KEY_ALPHA', 'KEY_NEG', 'KEY_1', // A1
        'KEY_OPTN', 'KEY_5', // :
        'KEY_ALPHA', 'KEY_NEG', 'KEY_3', // A3
        'KEY_RPAREN',
        'KEY_EXE'
      );
      // Preloaded A1=2, A2=5, A3=11 -> SUM = 18
      expect(useCalculatorStore.getState().sheetCells.D2).toBe('=SUM(A1:A3)');
      expect(useCalculatorStore.getState().sheetEvaluated.D2).toBe(18);
    });

    it('handles DEL (buffer vs cell clear), AC cancel, and Fill Formula modal via virtual keypad', () => {
      pressSeq('KEY_MODE', 'KEY_B');
      // Start typing in A1 then AC cancels without overwriting A1='2'
      pressSeq('KEY_9', 'KEY_9', 'KEY_DEL', 'KEY_AC');
      expect(useCalculatorStore.getState().sheetCells.A1).toBe('2');
      expect(useCalculatorStore.getState().sheetIsEditing).toBe(false);

      // DEL when not editing clears selected cell (B1)
      pressSeq('KEY_RIGHT', 'KEY_DEL');
      expect(useCalculatorStore.getState().sheetCells.B1).toBe('');

      // Open Fill Value modal (OPTN -> 2), edit value to 7, move down to Range, execute via EXE
      pressSeq('KEY_OPTN', 'KEY_2');
      expect(useCalculatorStore.getState().sheetFillModal).toBe('VALUE');
      useCalculatorStore.setState({ sheetFillExpr: '', sheetFillRange: 'E1:E3' });
      pressSeq('KEY_7', 'KEY_EXE');
      expect(useCalculatorStore.getState().sheetFillModal).toBe('NONE');
      expect(useCalculatorStore.getState().sheetEvaluated.E1).toBe(7);
      expect(useCalculatorStore.getState().sheetEvaluated.E3).toBe(7);
    });
  });

  describe('VERIFY Mode (100% Virtual Keypad Expression & Chained Comparison)', () => {
    it('enters full expressions on both sides purely with virtual keypad and verifies TRUE/FALSE', () => {
      // MENU -> D (VERIFY) -> AC to clear defaults
      pressSeq('KEY_MODE', 'KEY_D', 'KEY_AC');
      expect(useCalculatorStore.getState().verifyActiveField).toBe('LEFT');

      // Left: sqrt(2)+sqrt(3)
      pressSeq('KEY_SQRT', 'KEY_2', 'KEY_RPAREN', 'KEY_ADD', 'KEY_SQRT', 'KEY_3', 'KEY_RPAREN');
      // Pick < via OPTN -> 4 (auto-advances to RIGHT!)
      pressSeq('KEY_OPTN', 'KEY_4');
      expect(useCalculatorStore.getState().verifyOp).toBe('<');
      expect(useCalculatorStore.getState().verifyActiveField).toBe('RIGHT');

      // Right: sqrt(10)
      pressSeq('KEY_SQRT', 'KEY_1', 'KEY_0', 'KEY_RPAREN', 'KEY_EXE');
      expect(useCalculatorStore.getState().verifyVerdict).toBe(true);

      // Navigate left to OP, press UP to flip '<' -> '>', press EXE -> FALSE
      pressSeq('KEY_LEFT', 'KEY_UP', 'KEY_EXE');
      expect(useCalculatorStore.getState().verifyOp).toBe('>');
      expect(useCalculatorStore.getState().verifyVerdict).toBe(false);
    });

    it('supports chained 3-term comparison (1 < frac(3,2) < 2) and DEL removal of 3rd term via keypad', () => {
      pressSeq('KEY_MODE', 'KEY_D', 'KEY_AC');
      // 1 < frac(3,2) < 2
      pressSeq('KEY_1', 'KEY_OPTN', 'KEY_4'); // 1 < (now on RIGHT)
      pressSeq('KEY_3', 'KEY_FRAC', 'KEY_2', 'KEY_RPAREN'); // frac(3,2)
      pressSeq('KEY_OPTN', 'KEY_7'); // enable 3rd term (<, now on THIRD)
      pressSeq('KEY_2', 'KEY_EXE');
      expect(useCalculatorStore.getState().verifyVerdict).toBe(true);

      // Move left to OP2 and press DEL -> removes 3rd term cleanly
      pressSeq('KEY_LEFT', 'KEY_DEL');
      expect(useCalculatorStore.getState().verifyOp2).toBe('');
      expect(useCalculatorStore.getState().verifyThird).toBe('');
      expect(useCalculatorStore.getState().verifyActiveField).toBe('RIGHT');
    });
  });
});
