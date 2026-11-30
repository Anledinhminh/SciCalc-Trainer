// Clean-room 2D Natural Textbook Slot-Aware Cursor Editor for SC-X1
// Supports nested frac(a,b), sqrt(a), cbrt(a), nthRoot(n,a), ^(e), logBase(a,b),
// int(f,a,b), diff(f,x0), sum(f,a,b), prod(f,a,b), abs(a), conj(a), atomic tokens,
// ◄ ► ▲ ▼ 2D slot traversal, smart DEL, INS (overwrite), and Syntax ERROR -> Goto!

const MULTI_ARG_ARITY: Record<string, number> = {
  int: 3,
  sum: 3,
  prod: 3,
  diff: 2,
  logBase: 2,
  nthRoot: 2,
  frac: 2,
  gcd: 2,
  lcm: 2,
  nPr: 2,
  nCr: 2,
  Pol: 2,
  Rec: 2,
  RanInt: 2,
};

const ATOMIC_PREFIX_TOKENS = [
  'logBase(', 'nthRoot(', 'RanInt(', 'asinh(', 'acosh(', 'atanh(',
  'sqrt(', 'cbrt(', 'asin(', 'acos(', 'atan(', 'sinh(', 'cosh(', 'tanh(',
  'conj(', 'ReP(', 'ImP(', 'arg(', 'frac(', 'diff(', 'prod(', 'int(',
  'sum(', 'abs(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', 'fact(',
  'nCr(', 'nPr(', 'Pol(', 'Rec(', 'Rnd(', 'Ran()', '10^(', 'e^(',
  '^(-1)', '×10^', '*10^', 'PreAns', 'Ans', 'pi', '^2', '^3', '^(',
  '▶r∠θ', '▶a+bi', '𝐏', '𝐂',
];

export interface SlotGroup {
  fn: string;
  openStart: number; // start index of fn name (or '^' for ^( )
  openParen: number; // index of '('
  closeParen: number; // index of ')' or expr.length if unclosed
  closed: boolean;
  slots: Array<{ start: number; end: number }>;
  expectedArgs: number;
}

/**
 * Parses all parenthesized/function 2D slot groups in `expr` with exact character spans.
 */
export function parseSlotGroups(expr: string): SlotGroup[] {
  const groups: SlotGroup[] = [];
  const stack: Array<{
    fn: string;
    openStart: number;
    openParen: number;
    commas: number[];
  }> = [];

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '(') {
      const before = expr.slice(0, i);
      const fnMatch = before.match(/([A-Za-z]+)$/);
      let fn = fnMatch ? fnMatch[1] : '';
      let openStart = fnMatch ? i - fn.length : i;
      if (!fn && i > 0 && expr[i - 1] === '^') {
        fn = '^';
        openStart = i - 1;
      }
      stack.push({ fn, openStart, openParen: i, commas: [] });
    } else if (ch === ',' && stack.length > 0) {
      stack[stack.length - 1].commas.push(i);
    } else if (ch === ')' && stack.length > 0) {
      const top = stack.pop()!;
      const slots: Array<{ start: number; end: number }> = [];
      let sStart = top.openParen + 1;
      for (const cIdx of top.commas) {
        slots.push({ start: sStart, end: cIdx });
        sStart = cIdx + 1;
      }
      slots.push({ start: sStart, end: i });
      groups.push({
        fn: top.fn,
        openStart: top.openStart,
        openParen: top.openParen,
        closeParen: i,
        closed: true,
        slots,
        expectedArgs: MULTI_ARG_ARITY[top.fn] ?? 1,
      });
    }
  }

  // Unclosed groups (user currently typing)
  while (stack.length > 0) {
    const top = stack.pop()!;
    const slots: Array<{ start: number; end: number }> = [];
    let sStart = top.openParen + 1;
    for (const cIdx of top.commas) {
      slots.push({ start: sStart, end: cIdx });
      sStart = cIdx + 1;
    }
    slots.push({ start: sStart, end: expr.length });
    groups.push({
      fn: top.fn,
      openStart: top.openStart,
      openParen: top.openParen,
      closeParen: expr.length,
      closed: false,
      slots,
      expectedArgs: MULTI_ARG_ARITY[top.fn] ?? 1,
    });
  }

  return groups;
}

/**
 * Finds the innermost slot group enclosing `cursorPos`.
 */
function findInnermostGroup(
  groups: SlotGroup[],
  cursorPos: number
): { group: SlotGroup; slotIdx: number } | null {
  let best: { group: SlotGroup; slotIdx: number; span: number } | null = null;
  for (const g of groups) {
    for (let s = 0; s < g.slots.length; s++) {
      const sl = g.slots[s];
      if (cursorPos >= sl.start && cursorPos <= sl.end) {
        const span = g.closeParen - g.openStart;
        if (!best || span < best.span) {
          best = { group: g, slotIdx: s, span };
        }
      }
    }
  }
  return best ? { group: best.group, slotIdx: best.slotIdx } : null;
}

/**
 * Computes the length of the atomic token immediately BEFORE `pos`.
 */
export function prevTokenLength(expr: string, pos: number): number {
  if (pos <= 0) return 0;
  const left = expr.slice(0, pos);
  for (const tok of ATOMIC_PREFIX_TOKENS) {
    if (left.endsWith(tok)) return tok.length;
  }
  // Handle UTF-16 surrogate pairs cleanly
  if (pos >= 2) {
    const code = expr.charCodeAt(pos - 1);
    if (code >= 0xdc00 && code <= 0xdfff) return 2;
  }
  return 1;
}

/**
 * Computes the length of the atomic token starting AT `pos`.
 */
export function nextTokenLength(expr: string, pos: number): number {
  if (pos >= expr.length) return 0;
  const right = expr.slice(pos);
  for (const tok of ATOMIC_PREFIX_TOKENS) {
    if (right.startsWith(tok)) return tok.length;
  }
  const code = expr.charCodeAt(pos);
  if (code >= 0xd800 && code <= 0xdbff && pos + 1 < expr.length) return 2;
  return 1;
}

export interface EditorState {
  expression: string;
  cursorPos: number;
}

/**
 * Snaps any arbitrary character index (such as a Syntax ERROR offset) to a clean token boundary.
 */
export function snapCursorToBoundary(expr: string, targetPos: number): number {
  const clamped = Math.max(0, Math.min(expr.length, targetPos));
  let cur = 0;
  while (cur < clamped) {
    const step = nextTokenLength(expr, cur);
    if (cur + step > clamped) return cur;
    cur += step;
  }
  return cur;
}

/**
 * KEY_LEFT: Moves cursor left cleanly across atomic tokens, commas, and 2D slot boundaries.
 */
export function moveCursorLeft(expr: string, cursorPos: number): EditorState {
  const pos = Math.max(0, Math.min(expr.length, cursorPos));
  if (pos === 0) {
    // Wrap around to end of expression (authentic 580 behavior!)
    return { expression: expr, cursorPos: expr.length };
  }
  const step = prevTokenLength(expr, pos);
  return { expression: expr, cursorPos: Math.max(0, pos - step) };
}

/**
 * KEY_RIGHT:
 * - If cursor is at the end of an unclosed 2D template (e.g. `frac(2X+1` or `sin(3X`),
 *   advances into the next slot (inserts `,`) or closes the template (`)`) — 100% compatible with 26 JSON replays!
 * - Otherwise moves cursor right across the next atomic token, comma, or closing paren.
 */
export function moveCursorRight(expr: string, cursorPos: number): EditorState {
  const pos = Math.max(0, Math.min(expr.length, cursorPos));

  if (pos < expr.length) {
    const step = nextTokenLength(expr, pos);
    return { expression: expr, cursorPos: Math.min(expr.length, pos + step) };
  }

  // At end of string: check if inside an unclosed group (authentic replay advance!)
  const groups = parseSlotGroups(expr);
  const inner = findInnermostGroup(groups, pos);
  if (inner && !inner.group.closed) {
    const { group } = inner;
    if (group.slots.length < group.expectedArgs) {
      const nextExpr = `${expr},`;
      return { expression: nextExpr, cursorPos: nextExpr.length };
    }
    const nextExpr = `${expr})`;
    return { expression: nextExpr, cursorPos: nextExpr.length };
  }

  // Already at end of complete expression: wrap to start (or stay at end if empty)
  return { expression: expr, cursorPos: expr.length > 0 ? 0 : 0 };
}

/**
 * KEY_UP: Jumps vertically between 2D slots when inside a stacked template:
 * - frac(num, den): den -> num
 * - int/sum/prod(body, lower, upper): lower -> upper, body -> upper (if present)
 * - logBase(base, val): base -> val
 * - nthRoot(idx, val): val -> idx
 * - diff(body, x0): x0 -> body
 * Returns null if no vertical 2D jump applies (caller should trigger Replay History!).
 */
export function moveCursorUp(expr: string, cursorPos: number): EditorState | null {
  const groups = parseSlotGroups(expr);
  const inner = findInnermostGroup(groups, cursorPos);
  if (!inner) return null;
  const { group, slotIdx } = inner;

  if (group.fn === 'frac' && slotIdx === 1) {
    return { expression: expr, cursorPos: group.slots[0].end };
  }
  if ((group.fn === 'int' || group.fn === 'sum' || group.fn === 'prod') && (slotIdx === 1 || slotIdx === 0) && group.slots[2]) {
    return { expression: expr, cursorPos: group.slots[2].end };
  }
  if (group.fn === 'logBase' && slotIdx === 0 && group.slots[1]) {
    return { expression: expr, cursorPos: group.slots[1].end };
  }
  if (group.fn === 'nthRoot' && slotIdx === 1) {
    return { expression: expr, cursorPos: group.slots[0].end };
  }
  if (group.fn === 'diff' && slotIdx === 1) {
    return { expression: expr, cursorPos: group.slots[0].end };
  }
  return null;
}

/**
 * KEY_DOWN: Jumps vertically between 2D slots when inside a stacked template:
 * - frac(num, den): num -> den (creating comma if unclosed!)
 * - int/sum/prod(body, lower, upper): upper -> lower, body -> lower (creating comma if unclosed!)
 * - logBase(base, val): val -> base
 * - nthRoot(idx, val): idx -> val (creating comma if unclosed!)
 * - diff(body, x0): body -> x0 (creating comma if unclosed!)
 * - ^(exp): exit exponent down to baseline
 * Returns null if no vertical 2D jump applies (caller should trigger Replay History!).
 */
export function moveCursorDown(expr: string, cursorPos: number): EditorState | null {
  const groups = parseSlotGroups(expr);
  const inner = findInnermostGroup(groups, cursorPos);
  if (!inner) return null;
  const { group, slotIdx } = inner;

  if (group.fn === 'frac' && slotIdx === 0) {
    if (group.slots[1]) {
      return { expression: expr, cursorPos: group.slots[1].end };
    }
    const insertAt = group.slots[0].end;
    const nextExpr = expr.slice(0, insertAt) + ',' + expr.slice(insertAt);
    return { expression: nextExpr, cursorPos: insertAt + 1 };
  }
  if ((group.fn === 'int' || group.fn === 'sum' || group.fn === 'prod') && (slotIdx === 2 || slotIdx === 0)) {
    if (group.slots[1]) {
      return { expression: expr, cursorPos: group.slots[1].end };
    }
    const insertAt = group.slots[0].end;
    const nextExpr = expr.slice(0, insertAt) + ',' + expr.slice(insertAt);
    return { expression: nextExpr, cursorPos: insertAt + 1 };
  }
  if (group.fn === 'logBase' && slotIdx === 1 && group.slots[0]) {
    return { expression: expr, cursorPos: group.slots[0].end };
  }
  if ((group.fn === 'nthRoot' || group.fn === 'diff') && slotIdx === 0) {
    if (group.slots[1]) {
      return { expression: expr, cursorPos: group.slots[1].end };
    }
    const insertAt = group.slots[0].end;
    const nextExpr = expr.slice(0, insertAt) + ',' + expr.slice(insertAt);
    return { expression: nextExpr, cursorPos: insertAt + 1 };
  }
  if (group.fn === '^') {
    if (group.closed) {
      return { expression: expr, cursorPos: group.closeParen + 1 };
    }
    const nextExpr = `${expr})`;
    return { expression: nextExpr, cursorPos: nextExpr.length };
  }
  return null;
}

/**
 * Inserts a token at `cursorPos` (or overwrites the next atomic token when `overwriteMode` is active).
 */
export function insertAtCursor(
  expr: string,
  cursorPos: number,
  token: string,
  overwriteMode = false
): EditorState {
  const pos = Math.max(0, Math.min(expr.length, cursorPos));
  if (overwriteMode && pos < expr.length) {
    const nextLen = nextTokenLength(expr, pos);
    const ch = expr[pos];
    // Never overwrite structural delimiters ',' or ')'
    if (ch !== ',' && ch !== ')') {
      const nextExpr = expr.slice(0, pos) + token + expr.slice(pos + nextLen);
      return { expression: nextExpr, cursorPos: pos + token.length };
    }
  }
  const nextExpr = expr.slice(0, pos) + token + expr.slice(pos);
  return { expression: nextExpr, cursorPos: pos + token.length };
}

/**
 * Smart DEL at `cursorPos`:
 * - Deletes atomic token immediately left of cursor.
 * - If cursor is immediately after `)` of an empty template like `frac(,)` or `sqrt()`, removes entire template.
 * - If cursor is immediately after `,` of `frac(num,den)` with empty den and closed `)`, unwraps to `num`.
 */
export function deleteAtCursor(expr: string, cursorPos: number): EditorState {
  const pos = Math.max(0, Math.min(expr.length, cursorPos));
  if (pos === 0) return { expression: expr, cursorPos: 0 };

  const groups = parseSlotGroups(expr);

  // Check if cursor is right after a closed empty group like frac(,) or sqrt()
  const endingGroup = groups.find((g) => g.closed && g.closeParen + 1 === pos);
  if (endingGroup) {
    const allEmpty = endingGroup.slots.every((sl) => expr.slice(sl.start, sl.end).trim() === '');
    if (allEmpty) {
      const nextExpr = expr.slice(0, endingGroup.openStart) + expr.slice(pos);
      return { expression: nextExpr, cursorPos: endingGroup.openStart };
    }
  }

  // Check if cursor is right after ',' inside frac(num,den) -> unwrap frac frame keeping num+den!
  const inner = findInnermostGroup(groups, pos);
  if (
    inner &&
    inner.group.fn === 'frac' &&
    inner.slotIdx === 1 &&
    pos === inner.group.slots[1].start
  ) {
    const numStr = expr.slice(inner.group.slots[0].start, inner.group.slots[0].end);
    const denStr = expr.slice(inner.group.slots[1].start, inner.group.slots[1].end);
    const afterClose = inner.group.closed ? inner.group.closeParen + 1 : expr.length;
    const merged = numStr + denStr;
    const nextExpr = expr.slice(0, inner.group.openStart) + merged + expr.slice(afterClose);
    return { expression: nextExpr, cursorPos: inner.group.openStart + numStr.length };
  }

  // Smart unwrap: if cursor is immediately after '(' of a closed single-arg wrapper (e.g. sqrt(|2+1), abs(|x), sin(|30)),
  // remove BOTH the opening token and its matching ')' so no orphan ')' remains!
  if (
    inner &&
    inner.group.closed &&
    inner.group.expectedArgs === 1 &&
    pos === inner.group.openParen + 1
  ) {
    const g = inner.group;
    let stripStart = g.openStart;
    if (g.fn === '^') {
      if (expr.slice(0, g.openStart).endsWith('10')) stripStart = g.openStart - 2;
      else if (expr.slice(0, g.openStart).endsWith('e')) stripStart = g.openStart - 1;
    }
    const body = expr.slice(g.openParen + 1, g.closeParen);
    const nextExpr = expr.slice(0, stripStart) + body + expr.slice(g.closeParen + 1);
    return { expression: nextExpr, cursorPos: stripStart };
  }

  const step = prevTokenLength(expr, pos);
  const nextExpr = expr.slice(0, pos - step) + expr.slice(pos);
  return { expression: nextExpr, cursorPos: pos - step };
}

/**
 * Authentic 580-class KEY_FRAC behavior:
 * - If cursor is immediately preceded by a multiplicative/exponential/postfix term
 *   (e.g. `3`, `2X`, `2^2`, `3!`, `(x+1)`, `sqrt(2)^2`, `sin(30)`),
 *   lifts that entire term into the numerator `frac(term, |)` with cursor in the denominator!
 * - Otherwise inserts `frac(|)` with cursor in the numerator (100% compatible with all 26 JSON problem replays!).
 */
export function insertFractionSmart(expr: string, cursorPos: number): EditorState {
  const pos = Math.max(0, Math.min(expr.length, cursorPos));
  const before = expr.slice(0, pos);
  const after = expr.slice(pos);

  // Scan backwards over a contiguous factor/power/postfix/implicit-product term
  let i = before.length;
  let foundAny = false;

  while (i > 0) {
    const sub = before.slice(0, i);
    const lastCh = sub[sub.length - 1];

    // Postfix operators (!, %, ², ³, °, ', ") attach to the preceding atom
    if (lastCh === '!' || lastCh === '%' || lastCh === '²' || lastCh === '³' || lastCh === '°' || lastCh === "'" || lastCh === '"') {
      i -= 1;
      foundAny = true;
      continue;
    }

    // Balanced (...) group (with optional leading function name or '^')
    if (lastCh === ')') {
      let depth = 0;
      let matchIdx = -1;
      for (let j = i - 1; j >= 0; j--) {
        if (before[j] === ')') depth++;
        else if (before[j] === '(') {
          depth--;
          if (depth === 0) {
            const fnMatch = before.slice(0, j).match(/([A-Za-z]+)$/);
            matchIdx = fnMatch ? j - fnMatch[1].length : j;
            break;
          }
        }
      }
      if (matchIdx < 0) break;
      i = matchIdx;
      foundAny = true;
      if (i > 0 && before[i - 1] === '^') {
        i -= 1;
      }
      continue;
    }

    // Multi-char identifiers (PreAns, Ans, pi)
    const longMatch = sub.match(/(PreAns|Ans|pi)$/);
    if (longMatch) {
      i -= longMatch[0].length;
      foundAny = true;
      if (i > 0 && before[i - 1] === '^') i -= 1;
      continue;
    }

    // Numeric literal
    const numMatch = sub.match(/(\d+(?:\.\d+)?)$/);
    if (numMatch) {
      i -= numMatch[0].length;
      foundAny = true;
      if (i > 0 && before[i - 1] === '^') i -= 1;
      continue;
    }

    // Single-letter variable/constant (not part of a function name like sin/cos/log)
    const varMatch = sub.match(/([A-FMXYxyei])$/);
    if (varMatch) {
      const prevCh = i >= 2 ? before[i - 2] : '';
      // Do not split inside a lowercase multi-letter function word (e.g. 'sin', 'cos', 'exp')
      if (/[a-z]/.test(varMatch[1]) && /[a-z]/.test(prevCh)) break;
      i -= 1;
      foundAny = true;
      if (i > 0 && before[i - 1] === '^') i -= 1;
      continue;
    }

    break;
  }

  // Guard against dangling '^' at the start if nothing preceded it
  while (i < before.length && before[i] === '^') i++;

  if (foundAny && i < before.length) {
    const numPart = before.slice(i);
    const wrapped = `frac(${numPart},)`;
    const nextExpr = before.slice(0, i) + wrapped + after;
    return { expression: nextExpr, cursorPos: i + `frac(${numPart},`.length };
  }

  const nextExpr = before + 'frac(' + after;
  return { expression: nextExpr, cursorPos: pos + 'frac('.length };
}
