import { ALL_KEY_IDS, type KeyId } from '../types/keyIds';
import type { MathProblem } from '../types/problem';

export interface RecordedRecipe {
  v: 1;
  title: string;
  note?: string;
  keys: KeyId[];
}

const VALID_KEYS = new Set<string>(ALL_KEY_IDS);
const KEY_TO_IDX = new Map<KeyId, number>(ALL_KEY_IDS.map((k, i) => [k, i]));

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

/**
 * Encodes a RecordedRecipe into a compact URL-safe token (#recipe=<token>).
 * Uses integer indices from ALL_KEY_IDS for maximum compactness.
 */
export function encodeRecipe(recipe: RecordedRecipe): string {
  const payload = {
    v: 1,
    t: recipe.title.trim().slice(0, 100) || 'SC-X1 Recipe',
    ...(recipe.note?.trim() ? { n: recipe.note.trim().slice(0, 240) } : {}),
    k: recipe.keys
      .filter((k): k is KeyId => VALID_KEYS.has(k))
      .slice(0, 180)
      .map((k) => KEY_TO_IDX.get(k) ?? 0),
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return toBase64Url(bytes);
}

/**
 * Decodes and strictly validates a recipe token from URL hash.
 * Returns null if malformed or containing invalid KeyIds.
 */
export function decodeRecipe(token: string): RecordedRecipe | null {
  try {
    if (!token || token.length > 4096) return null;
    const bytes = fromBase64Url(token.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as { v?: unknown; t?: unknown; n?: unknown; k?: unknown };
    if (parsed.v !== 1 || !Array.isArray(parsed.k) || parsed.k.length === 0) return null;

    const keys: KeyId[] = [];
    for (const item of parsed.k) {
      if (typeof item === 'number' && Number.isInteger(item) && item >= 0 && item < ALL_KEY_IDS.length) {
        keys.push(ALL_KEY_IDS[item]);
      } else if (typeof item === 'string' && VALID_KEYS.has(item)) {
        keys.push(item as KeyId);
      } else {
        return null;
      }
    }
    if (keys.length === 0) return null;

    return {
      v: 1,
      title: typeof parsed.t === 'string' && parsed.t.trim() ? parsed.t.trim().slice(0, 100) : 'SC-X1 Recipe',
      note: typeof parsed.n === 'string' && parsed.n.trim() ? parsed.n.trim().slice(0, 240) : undefined,
      keys,
    };
  } catch {
    return null;
  }
}

export function buildRecipeShareUrl(recipe: RecordedRecipe, baseHref?: string): string {
  const token = encodeRecipe(recipe);
  const href = baseHref ?? (typeof window !== 'undefined' ? window.location.href : 'https://scicalc-trainer.app/');
  const cleanBase = href.split('#')[0];
  return `${cleanBase}#recipe=${token}`;
}

export function parseRecipeFromHash(hash: string): RecordedRecipe | null {
  const match = hash.match(/(?:^#|&)recipe=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  return decodeRecipe(match[1]);
}

/**
 * Converts a recorded keystroke sequence into a valid MathProblem JSON template
 * ready for local practice or contributing a Pull Request to SciCalc-Trainer.
 */
export function recipeToMathProblemJson(recipe: RecordedRecipe): MathProblem {
  const slug = recipe.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'custom-recipe';

  return {
    id: `custom-${slug}`,
    level: 'high_school',
    topic: { vi: 'Chuỗi phím tự tạo', en: 'Custom Keystroke Recipe' },
    topicKey: 'custom',
    modeFocus: 'COMP',
    title: { vi: recipe.title, en: recipe.title },
    sourceTag: { vi: 'Ghi phím SC-X1 (MIT)', en: 'Recorded on SC-X1 (MIT)' },
    difficulty: 'intermediate',
    statementLatex: {
      vi: recipe.note || 'Chuỗi phím bấm mẫu được ghi trực tiếp trên máy tính SC-X1.',
      en: recipe.note || 'Custom keystroke walkthrough recorded directly on SC-X1.',
    },
    options: [
      { label: 'A', latex: '1' },
      { label: 'B', latex: '2' },
      { label: 'C', latex: '3' },
      { label: 'D', latex: '4' },
    ],
    correctOption: 'A',
    trickSummary: {
      vi: recipe.note || 'Bấm theo chuỗi phím gợi ý hoặc nhấn Tự bấm mẫu (Auto-Play).',
      en: recipe.note || 'Follow the highlighted keys or press Auto-Play to replay.',
    },
    steps: [
      {
        stepNumber: 1,
        title: { vi: 'Thực hiện chuỗi phím đã ghi', en: 'Execute recorded keystroke sequence' },
        explanation: {
          vi: recipe.note || 'Bấm lần lượt các phím theo thứ tự đã ghi lại.',
          en: recipe.note || 'Press the keys sequentially in the recorded order.',
        },
        expectedKeys: recipe.keys,
        expectedResultHint: {
          vi: 'Quan sát kết quả trên màn hình LCD SC-X1 & Trực quan hóa.',
          en: 'Inspect the output on the SC-X1 LCD & Visual Inspector.',
        },
      },
    ],
  };
}
