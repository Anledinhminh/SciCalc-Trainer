# SciCalc-Trainer v1.1 — Kiến Trúc Tách Mô-đun, Full Virtual Keypad UX, Mobile PWA & Dọn Dẹp Dependency

> **Phạm vi tài liệu:** Báo cáo kiểm toán mã nguồn thực tế và bản thiết kế kỹ thuật chi tiết cho đợt nâng cấp `v1.1` của `SciCalc-Trainer` (`SC-X1`), tuân thủ 100% clean-room (MIT / Apache-2.0 / ISC theo `LEGAL.md`), không gây hồi quy trên bộ kiểm thử `81/81 Vitest` và giữ nguyên ngân sách bundle (`index-*.js ≤ 120 KiB`, `index-*.css ≤ 25 KiB` gzip).

---

## 0. Ảnh chụp hiện trạng (Baseline Audit)

| Hạng mục | Số liệu thực tế hiện tại | Giới hạn / Mục tiêu v1.1 |
| :--- | :--- | :--- |
| `src/store/calculatorStore.ts` | **2.707 dòng** (105,25 KiB) — 13 chế độ + toàn bộ overlays trong 1 file | Tách thành 7 handler + helpers/actions, entry `calculatorStore.ts` ~180–220 dòng |
| `src/components/calculator/LcdScreen.tsx` | **2.101 dòng** (112,76 KiB) — 13 màn hình + 5 overlays trong 1 file | Tách thành 11 screen/overlay component trong `screens/`, entry `LcdScreen.tsx` ~110 dòng |
| `index-*.js` (gzip) | **103,26 KiB** (386,53 KiB raw) | `≤ 120 KiB` gzip (còn dư 16,74 KiB) |
| `index-*.css` (gzip) | **16,59 KiB** (69,05 KiB raw) | `≤ 25 KiB` gzip (còn dư 8,41 KiB) |
| `vendor-math-*.js` (gzip) | **14,84 KiB** (38,00 KiB raw) | Budget cũ `225 KiB` → đề xuất siết về `45 KiB` |
| `vendor-react` / `vendor-katex` / `vendor-dist` | `47,41` / `75,28` / `17,30 KiB` gzip | Trong budget (`65` / `90` / `35 KiB`) |
| `mathjs` trong `src/` & `tests/` | **0 lượt import** (đã thay hoàn toàn bằng `decimal.js` + parser clean-room) | Gỡ khỏi `package.json`, giảm **8 gói / 10,11 MiB** khỏi `node_modules` |
| Nhập liệu phím ảo 100% | `STAT DATA`, `SPREADSHEET`, `VERIFY` còn phụ thuộc `<input>` / bàn phím PC | Hỗ trợ 100% phím cứng ảo `SC-X1` song song với chuột/PC |
| Mobile UX & PWA | Chỉ có 2 tab mobile (`problem`/`calculator`, ẩn ở `sandbox`), chưa có `touch-action: manipulation`, chưa có Service Worker | Bottom bar 4 tab mobile (`Máy tính` · `Đề & Hướng dẫn` · `Trực quan` · `Trick Vault`), chống double-tap zoom, Offline-First SW tuân thủ CSP |

---

## Phần 1. Kiến trúc tách mô-đun Store & LCD (Zero-Regression Refactor)

### 1.1. Bảo toàn Public Contract (0% Breaking Changes)

Kiểm toán toàn bộ consumer của `src/store/calculatorStore.ts`:
- `src/App.tsx`: `useCalculatorStore.getState().resetAll()`, `.pressKey(keyId)`.
- `src/components/calculator/Calculator.tsx`: selectors `pressKey`, `insertSnippet`, `resetAll`, `soundEnabled`, `toggleSound`, `variables`.
- `src/components/tricks/TrickVault.tsx`: selector `setMode`.
- `src/components/visuals/VisualMathInspector.tsx` & `src/visuals/adapters.ts`: đọc toàn bộ `CalculatorState`.
- `tests/features.test.ts`, `tests/fidelity-golden.test.ts`, `tests/problems-replay.test.ts`: dùng `useCalculatorStore.getState()`, `useCalculatorStore.setState(...)`, `pressKey`, `resetAll`, và tất cả trường state hiện hữu.

**Nguyên tắc bất biến:**
1. `src/store/calculatorStore.ts` **giữ nguyên đường dẫn import** và tiếp tục export đầy đủ `useCalculatorStore`, `CalculatorState`, `MENU_MODE_ORDER`, `createInitialCalculatorSlice`, cùng toàn bộ union types (`PromptMode`, `TableStage`, `EqnStage`, `EqnKind`, `IneqStage`, `MatrixStage`, `VectorStage`, `StatStage`, `DistStage`, `RatioStage`, `OptnTab`, `ResultDisplayMode`, `SheetFillModal`).
2. `src/components/calculator/LcdScreen.tsx` **giữ nguyên component export `LcdScreen`** (không đổi props), chỉ ủy quyền render cho các màn hình con trong `src/components/calculator/screens/`.

---

### 1.2. Thiết kế tách `src/store/calculatorStore.ts` → `src/store/handlers/` + `src/store/slices/`

Thay vì chia nhiều Zustand store rời rạc (dễ gây lỗi đồng bộ giữa `variables`, `shiftActive`, `optnOpen`, `resetAll` và `useCalculatorStore.setState(...)` trong tests), ta áp dụng mô hình **Single Store + Typed Domain Action Slices + Chain-of-Responsibility Mode Key Handlers**:

```text
src/store/
├── calculatorStore.ts                # (~180 dòng) Public barrel, ghép initialState + action slices + pressKey dispatcher
├── trainerStore.ts                   # (giữ nguyên)
└── handlers/
    ├── types.ts                      # (~240 dòng) CalculatorState, union types, CalculatorSet/Get, KeyHandler, MENU_MODE_ORDER
    ├── helpers.ts                    # (~190 dòng) parseExprInput, formatDmsLatex, keyToChar, keyToExpressionToken, nextDmsSymbol, getEqnCoeffCount, getDistParamKeys
    ├── initialState.ts               # (~180 dòng) INITIAL_MATRICES/VECTORS/STAT_ROWS/SHEET_CELLS, createInitialCalculatorSlice()
    ├── overlaysHandler.ts            # (~340 dòng) OFF/ON, Error Goto, SHIFT/ALPHA, SHIFT+7/8/9/STO/AC/FRAC/ABS/DEL, CLR, RCL, SETUP 3 trang, MENU grid, Context & General OPTN, ENG, S⇔D/DMS, M+/M-, STO
    ├── compHandler.ts                # (~320 dòng) COMP & CMPLX: CALC/SOLVE prompt queue, 2D cursor ▲▼◄► + History replay, smart KEY_FRAC, KEY_EXE + Ans chaining, BASE_N
    ├── tableHandler.ts               # (~110 dòng) TABLE: FX -> GX -> START -> END -> STEP -> VIEW + live editable x buffer + actions
    ├── eqnIneqHandler.ts             # (~220 dòng) EQN (SIMUL/POLY) + INEQ (deg 2–4) key handlers + direct UI actions
    ├── matrixVectorHandler.ts        # (~340 dòng) MATRIX + VECTOR key handlers + direct UI actions
    ├── statDistHandler.ts            # (~260 dòng) STAT (full keypad cell editing + regression/predict) + DIST (3 trang + Tail) key handlers + actions
    └── sheetRatioVerifyHandler.ts    # (~280 dòng) SPREADSHEET (45 dòng + keypad formula/$ lock + Fill modal) + RATIO + VERIFY (multi-field keypad) key handlers + actions
```

#### Cơ chế điều phối `pressKey` trong `calculatorStore.ts`
Mỗi handler tuân thủ một chữ ký thuần túy và dễ kiểm thử độc lập:

```ts
export type CalculatorSet = StoreApi<CalculatorState>['setState'];
export type CalculatorGet = StoreApi<CalculatorState>['getState'];
export type KeyHandler = (
  keyId: KeyId,
  s: CalculatorState,
  set: CalculatorSet,
  get: CalculatorGet
) => boolean; // true = đã xử lý xong, dừng chuỗi
```

Thứ tự dispatch trong `pressKey(keyId)` giữ chính xác 100% thứ tự ưu tiên hiện tại:
1. `handleOverlaysKey(keyId, s, set, get)` — Power OFF/ON, Error Goto, modifiers, overlays (`CLR`, `RCL`, `SETUP`, `MENU`, `OPTN`), global result transforms (`ENG`, `S⇔D`, `M+`, `STO`).
2. Dispatch theo `s.mode`:
   - `'TABLE'` → `handleTableKey`
   - `'EQN' | 'INEQ'` → `handleEqnIneqKey`
   - `'MATRIX' | 'VECTOR'` → `handleMatrixVectorKey`
   - `'STAT' | 'DIST'` → `handleStatDistKey`
   - `'BASE_N'` → `handleBaseNKey` (colocated trong `compHandler.ts`)
   - `'SPREADSHEET' | 'RATIO' | 'VERIFY'` → `handleSheetRatioVerifyKey`
   - `'COMP' | 'CMPLX'` → `handleCompKey`

> **Lợi ích bảo trì:** Khi cộng đồng mở PR sửa lỗi `STAT` hay thêm hàm cho `SPREADSHEET`, reviewer chỉ cần xem ~250 dòng thay vì lướt file 2.707 dòng; đồng thời `useCalculatorStore.setState(...)` và toàn bộ 81 test hiện có hoạt động y hệt 100%.

---

### 1.3. Thiết kế tách `src/components/calculator/LcdScreen.tsx` → `src/components/calculator/screens/`

```text
src/components/calculator/
├── LcdScreen.tsx                     # (~105 dòng) Vỏ hw-lcd-glass, OFF screen, điều phối StatusBar -> Overlays -> Mode Screen
└── screens/
    ├── StatusBar.tsx                 # (~65 dòng)  Thanh icon 1-bit trên cùng (S, A, M, STO, RCL, D/R/G, Fix/Sci, Math/Line/DMS, OVR, i, ◄►, ▲▼, mode)
    ├── SetupOverlay.tsx              # (~175 dòng) SETUP 3 trang (Fix/Sci sub-prompt), CLR (SHIFT+9), RCL (SHIFT+STO)
    ├── MenuOverlay.tsx               # (~75 dòng)  13-mode 192×63 Icon Grid MENU + MODE_TILES
    ├── OptnOverlay.tsx               # (~290 dòng) Context OPTN (MATRIX/VECTOR/CMPLX/STAT/BASE_N/VERIFY/SPREADSHEET) + General OPTN (47 Constants / 40 Units / Functions / History)
    ├── CompScreen.tsx                # (~135 dòng) COMP, CMPLX (2D Natural Display + Error Goto + CALC/SOLVE prompt) & BASE_N
    ├── TableScreen.tsx               # (~140 dòng) TABLE (FX/GX, Range, View + live x edit bar)
    ├── EqnIneqScreen.tsx             # (~240 dòng) EQN (TYPE/SIZE/INPUT/RESULT + bottom value bar) & INEQ
    ├── MatrixVectorScreen.tsx        # (~280 dòng) MATRIX & VECTOR (DEFINE/ROWS/COLS/DIM/EDIT/CALC)
    ├── StatDistScreen.tsx            # (~290 dòng) STAT (SELECT/DATA với con trỏ ô + thanh buffer đáy/RESULT) & DIST (3 trang/INPUT/RESULT)
    ├── SpreadsheetScreen.tsx         # (~150 dòng) SPREADSHEET (45 dòng A–E, formula bar + nút nhanh =/$/:/SUM(, auto-scroll dòng active, Fill modal)
    └── RatioVerifyScreen.tsx         # (~160 dòng) RATIO (SELECT/INPUT/RESULT) & VERIFY (active field highlight + keypad expression bar + verdict)
```

---

### 1.4. Phân tích tác động Bundle & Code-Splitting

1. **Tác động tách file tĩnh lên `index-*.js`:**
   - Rollup gộp các module static import vào cùng chunk `index-*.js` với overhead gần như bằng `0` (thường chênh `±0,2–0,5 KiB` gzip nhờ tree-shaking và scope cục bộ gọn hơn).
   - Các trạng thái & UI mới của Phần 2 (`STAT`, `SPREADSHEET`, `VERIFY` full keypad) + Phần 3 (Mobile bottom bar + SW registration) dự kiến chỉ tăng khoảng **+2,5 đến +4,0 KiB gzip** → `index-*.js` ở mức **~106–108 KiB / 120 KiB** (vẫn dư >12 KiB an toàn).
2. **Có nên `React.lazy()` các màn hình LCD phụ không?**
   - **Khuyến nghị: KHÔNG lazy-load các màn hình trong `screens/`.** Lý do:
     - Khi người dùng bấm `MENU → 4/6/B/D` trên máy tính, chuyển màn hình LCD phải đạt độ trễ **0ms** (không nhấp nháy `<Suspense fallback>`).
     - Toàn bộ `LcdScreen.tsx` sau gzip chỉ chiếm ~14 KiB trong `index-*.js`; tách thành 11 chunk async nhỏ sẽ làm tăng HTTP waterfall và phức tạp hóa precache offline mà tiết kiệm rất ít.
   - Các phần nặng thực sự (`TrickVault` `62,04 KiB` gzip, `VisualMathInspector` `15,78 KiB` gzip) **đã** được `lazy()` tách riêng rất tối ưu. Nếu sau này `index-*.js` tiệm cận `115 KiB`, ứng viên lazy-load tốt nhất là dữ liệu `SCIENTIFIC_CONSTANTS` + `UNIT_CONVERSIONS` trong `OptnOverlay`.

---

## Phần 2. Thiết kế Nhập liệu 100% Phím cứng ảo cho `STAT`, `SPREADSHEET` & `VERIFY`

Mục tiêu: Người dùng trên điện thoại **không bao giờ bắt buộc phải bật bàn phím hệ điều hành** để nhập số liệu/công thức ở 3 chế độ dạng bảng, nhưng **vẫn giữ song song** thao tác click chuột / gõ trực tiếp `<input>` trên máy tính (PC).

### 2.1. Chế độ `STAT` (`DATA` stage)

#### State bổ sung trong `CalculatorState`
```ts
export type StatColKey = 'x' | 'upperBound' | 'y' | 'freq';
// Thêm vào CalculatorState & createInitialCalculatorSlice():
statEditCell: { row: number; col: StatColKey }; // mặc định { row: 0, col: 'x' }
statCellBuffer: string;                         // mặc định '' (bộ đệm biểu thức đang bấm)
```

#### Danh sách cột động theo sub-mode
Helper `getStatColumns(statSubMode, statFreqEnabled): StatColKey[]`:
- `1_VAR_GROUPED`: `['x', 'upperBound', 'freq']`
- `2_VAR_*`: `['x', 'y', ...(statFreqEnabled ? ['freq'] : [])]`
- `1_VAR`: `['x', ...(statFreqEnabled ? ['freq'] : [])]`

#### Bảng ánh xạ phím cứng ảo trong `STAT` (`DATA` stage)

| Phím `SC-X1` | Hành vi chi tiết |
| :--- | :--- |
| **`0–9`, `.`, `(−)`, `+ − × ÷ ( )`, `√`, `□/□`, `π`, `x²`, ...** | Chuyển qua `keyToExpressionToken(keyId, shift, alpha, 'COMP')` và nối vào `statCellBuffer` (tắt `shiftActive`/`alphaActive`). Hỗ trợ nhập biểu thức như `1/3`, `sqrt(2)`, `-5.5`. |
| **`=` (`KEY_EXE`)** | • Nếu `statCellBuffer.trim() !== ''`: tính bằng `parseExprInput(...)`, ghi vào ô `(row, col)` (nếu `row === statRows.length` tức đang ở dòng mới `+`, tự động append dòng mới `{ x: 0, upperBound: 10, y: 0, freq: 1 }` rồi ghi vào cột `col`), xóa `statCellBuffer`, **tự nhảy xuống dòng `row + 1`** (giữ nguyên cột — đúng thói quen nhập từng cột của máy tính 580).<br>• Nếu `statCellBuffer.trim() === ''`: nếu `row < statRows.length` nhảy xuống `row + 1`; nếu đang ở dòng cuối trống (`row === statRows.length`), gọi `computeStatNow()`. |
| **`▲` / `▼`** | Tự commit `statCellBuffer` (nếu có), sau đó di chuyển `row` trong `[0 .. statRows.length]` (dòng `statRows.length` là khe `+ Thêm dòng` ảo ở cuối bảng). |
| **`◄` / `►`** | Tự commit `statCellBuffer` (nếu có), sau đó chuyển `col` vòng tròn trong `getStatColumns(...)`. |
| **`DEL`** | • Nếu `statCellBuffer.length > 0`: xóa 1 ký tự cuối của `statCellBuffer`.<br>• Nếu `statCellBuffer === ''` và `row < statRows.length` và `statRows.length > 1`: xóa dòng `row` hiện tại và kẹp lại `statEditCell.row`. |
| **`AC`** | • Nếu `statCellBuffer.length > 0`: hủy bộ đệm đang gõ (`statCellBuffer = ''`).<br>• Nếu `statCellBuffer === ''`: quay về màn hình `SELECT` (như hành vi cũ). |
| **`OPTN` → `2`** | Tự commit `statCellBuffer` (nếu có) rồi gọi `computeStatNow()` → **100% tương thích hồi quy** với `hs-15-stat-grouped-ct2018.json` và `problems-replay.test.ts`. |

#### Giao diện `StatDistScreen.tsx`
- Ô đang chọn `(row, col)` được tô ngược `lcd-inv` (đen chữ xanh đặc trưng LCD).
- Tap vào bất kỳ ô nào trên LCD sẽ cập nhật `statEditCell` (và trên PC vẫn có thể gõ trực tiếp vào `<input>`).
- Thêm **thanh trạng thái ô hiện tại** ở đáy LCD (tương tự `EqnIneqScreen` / `MatrixVectorScreen`): hiển thị `R2·X = 20` hoặc khi đang gõ bằng phím ảo hiển thị `R2·X = 15▌` cùng nút tắt `[OPTN]→2 Tính`.
- Dòng active tự `scrollIntoView({ block: 'nearest' })` khi di chuyển bằng `▲▼`.

---

### 2.2. Chế độ `SPREADSHEET` (`A1:E45`)

#### State bổ sung trong `CalculatorState`
```ts
sheetEditBuffer: string;              // mặc định ''
sheetIsEditing: boolean;              // mặc định false (phân biệt chế độ duyệt ô và đang gõ công thức)
sheetFillActiveField: 'EXPR' | 'RANGE'; // mặc định 'EXPR' (hỗ trợ nhập phím ảo ngay cả trong Fill Modal)
```

#### Bảng ánh xạ phím cứng ảo trong `SPREADSHEET`

| Phím `SC-X1` | Hành vi chi tiết |
| :--- | :--- |
| **`▲ ▼ ◄ ►`** | Nếu `sheetIsEditing === true`, tự động commit `sheetEditBuffer` vào `sheetSelectedCell` (tính lại toàn bảng `evaluateSpreadsheet`), đặt `sheetIsEditing = false`, rồi di chuyển `sheetSelectedCell` trong lưới `A1:E45` (tương thích 100% test `MENU → B → RIGHT → DOWN => B2`). |
| **`ALPHA + CALC` (`=`)** hoặc `KEY_EQ` | Bắt đầu/tiếp tục chế độ nhập (`sheetIsEditing = true`), chèn dấu `'='` vào `sheetEditBuffer` (nếu chưa bắt đầu bằng `'='` khi buffer rỗng). |
| **`ALPHA + (−)/(Abs)/(log)/(sin)/(cos)`** hoặc `KEY_A..KEY_E` | Chèn chữ cột `A`, `B`, `C`, `D`, `E` vào `sheetEditBuffer` (tắt `alphaActive`). |
| **`0–9`, `.`, `+ − × ÷ ( ) ^`, `√`, `π`, `(−)`** | Bật `sheetIsEditing = true`, nối token tương ứng (`+`, `-`, `*`, `/`, `(`, `)`, `^`, `sqrt(`, ...) vào `sheetEditBuffer`. |
| **Chèn `$` (khóa tham chiếu tuyệt đối `$A$1`), `:`, `SUM(`, `MEAN(`** | Hỗ trợ **2 cách song song**:<br>1. **Phím cứng qua `OPTN` (SPREADSHEET):** giữ `1: Fill Formula`, `2: Fill Value`, `3: Clear Sheet`, bổ sung `4: $ (Lock)`, `5: : (Range)`, `6: SUM(` (khi bấm chèn trực tiếp vào `sheetEditBuffer` và đóng `OPTN`).<br>2. **Phím tắt `SHIFT + STO`** (khi ở `SPREADSHEET`) hoặc **chip cảm ứng 1-chạm trên thanh formula LCD** (`=`, `$`, `:`, `SUM(`) giúp bấm cực nhanh trên mobile. |
| **`=` (`KEY_EXE`)** | • Nếu `sheetIsEditing === true`: gọi `setSheetCell(sheetSelectedCell, sheetEditBuffer)`, reset `sheetIsEditing = false, sheetEditBuffer = ''`, và **tự nhảy xuống ô phía dưới** (`row < 45 ? row + 1 : 45`).<br>• Nếu `sheetIsEditing === false`: nạp nội dung hiện có của ô vào `sheetEditBuffer` để chỉnh sửa nhanh, hoặc nhảy xuống dòng tiếp theo nếu ô đã rỗng. |
| **`DEL`** | • Nếu `sheetIsEditing === true`: xóa 1 ký tự cuối của `sheetEditBuffer` (nếu rỗng hết thì thoát `sheetIsEditing = false`).<br>• Nếu `sheetIsEditing === false`: xóa trắng ô đang chọn `setSheetCell(sheetSelectedCell, '')` (**giữ nguyên 100% hành vi hiện có**). |
| **`AC`** | Nếu `sheetIsEditing === true`, hủy phiên sửa mà không ghi đè ô cũ (`sheetIsEditing = false, sheetEditBuffer = ''`). |
| **Trong `Fill Formula` / `Fill Value` modal** | `▲ / ▼` chuyển giữa `Form/Value` và `Range`; bấm phím ảo (`0-9`, `ALPHA+A..E`, `+ - * /`, `$`, `:`) nhập thẳng vào `sheetFillExpr` hoặc `sheetFillRange`; `DEL` xóa ký tự cuối; `=` thực thi `fillSheetFormulaRangeNow` / `fillSheetValueRangeNow`; `AC` đóng modal. |

#### Giao diện `SpreadsheetScreen.tsx`
- Thanh formula trên cùng hiển thị: `[B2]` + ô input (hiển thị `sheetIsEditing ? sheetEditBuffer + '▌' : sheetCells[selected]`) + dãy nút chạm mini `=` `$` `:` `Σ` (1-chạm chèn token mà không cần bật bàn phím điện thoại).
- Bảng 45 dòng dùng `ref` tự động cuộn dòng đang chọn (`rowNum`) vào khung nhìn của LCD `156px` khi bấm `▲▼`.

---

### 2.3. Chế độ `VERIFY` (2–3 vế so sánh)

#### State bổ sung trong `CalculatorState`
```ts
export type VerifyField = 'LEFT' | 'OP' | 'RIGHT' | 'OP2' | 'THIRD';
// Thêm vào CalculatorState & createInitialCalculatorSlice():
verifyActiveField: VerifyField; // mặc định 'LEFT'
```

#### Bảng ánh xạ phím cứng ảo trong `VERIFY`

| Phím `SC-X1` | Hành vi chi tiết |
| :--- | :--- |
| **`◄` / `►`** | Di chuyển `verifyActiveField` theo thứ tự:<br>• 2 vế (`verifyOp2 === ''`): `LEFT ↔ OP ↔ RIGHT`<br>• 3 vế (`verifyOp2 !== ''`): `LEFT ↔ OP ↔ RIGHT ↔ OP2 ↔ THIRD` |
| **Tap trực tiếp trên LCD** | Tap vào vế `Left`, `Op`, `Right`, `Op2`, `Third` đặt `verifyActiveField` tương ứng (trên PC vẫn giữ hỗ trợ gõ `<input>`). |
| **`OPTN` → `1..6` (`=`, `≠`, `>`, `<`, `≥`, `≤`)** | • Nếu `verifyActiveField` là `'OP2'` hoặc `'THIRD'` → cập nhật `verifyOp2` (chuyển sang `'THIRD'`).<br>• Ngược lại (`'LEFT'`, `'OP'`, `'RIGHT'`) → cập nhật `verifyOp` (**100% tương thích test** `MENU → D → OPTN → 4 → EXE`). Nếu đang ở `'LEFT'` có nội dung, tự chuyển con trỏ sang `'RIGHT'` để nhập vế phải liền mạch! |
| **`OPTN` → `7` (`+ Chain op`)** | Bật vế so sánh thứ 3 (`verifyOp2 = '<'`, `verifyActiveField = 'THIRD'`), đóng `OPTN` (song song nút `+<` trên LCD). |
| **`▲` / `▼`** (khi đứng ở `'OP'` hoặc `'OP2'`) | Xoay nhanh qua 6 phép so sánh `['=', '!=', '>', '<', '>=', '<=']` mà không cần mở `OPTN`. |
| **Phím biểu thức (`0–9`, `√`, `□/□`, `π`, `e`, `sin`, `log`, `+ − × ÷ ( )`, `X`, `A..F`, ...)** | Khi `verifyActiveField` là `'LEFT'`, `'RIGHT'`, hoặc `'THIRD'`: dùng `insertFractionSmart` (cho `KEY_FRAC`) hoặc `keyToExpressionToken(keyId, shift, alpha, 'COMP')` nối vào trường tương ứng, reset `verifyVerdict: null`.<br>*(Nếu người dùng bấm phím số khi đang ở `'OP'`/`'OP2'`, tự chuyển sang `'RIGHT'`/`'THIRD'` và chèn token luôn cho mượt!)* |
| **`DEL`** | • Ở `'LEFT'` / `'RIGHT'` / `'THIRD'`: xóa 1 token/ký tự cuối bằng `deleteAtCursor(val, val.length)`.<br>• Ở `'OP2'`: gỡ vế so sánh thứ 3 (`verifyOp2: '', verifyThird: '', verifyActiveField: 'RIGHT'`). |
| **`=` (`KEY_EXE`)** | Gọi `s.runVerifyNow()` từ bất kỳ trường nào và hiển thị `TRUE` / `FALSE` + giá trị hai vế. |
| **`AC`** | Xóa sạch `verifyLeft`, `verifyRight`, `verifyOp2`, `verifyThird`, `verifyVerdict`, `verifyDetail`, đặt lại `verifyActiveField = 'LEFT'`. |

---

## Phần 3. Kiểm toán Mobile UX & Offline-First PWA

### 3.1. Kiểm toán Viewport `360×800` & `390×844`

Qua kiểm toán `src/App.tsx`, `src/components/layout/Header.tsx`, `src/components/calculator/Calculator.tsx`, `src/components/calculator/Keypad.tsx` và `src/index.css`, phát hiện **5 điểm nghẽn mobile thực tế**:

1. **Chuyển tab mobile chưa bao phủ `Trực quan` (`VisualMathInspector`) & `Trick Vault` đồng nhất:**
   - Hiện `mobileTab` trong `src/App.tsx` chỉ có 2 nút (`problem` | `calculator`) và bị ẩn ở `sandbox`. Người dùng muốn xem đồ thị/biểu đồ trong `VisualMathInspector` phải cuộn qua toàn bộ thân máy tính dài ~580px rồi bấm mở accordion `defaultOpen={false}`.
   - **Giải pháp:** Triển khai **Sticky Bottom Navigation Bar** trên mobile (`lg:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-md pb-[env(safe-area-inset-bottom)]`) với **4 tab trực tiếp** (chiều cao tối thiểu `52px`, vùng chạm mỗi nút `≥ 48px`):
     - `Máy tính` (`calculator`): Hiển thị máy tính `SC-X1` + thanh `KeystrokeRecorderBar` gọn ngay đầu trang.
     - `Đề & Hướng dẫn` (`problem`): Hiển thị `WalkthroughPanel` (đồng bộ `activeView = 'guided'`).
     - `Trực quan` (`visual`): Hiển thị `VisualMathInspector` với `defaultOpen` toàn chiều rộng màn hình (hiển thị badge chấm cam khi có scene đồ thị/thống kê/hình học đang hoạt động!).
     - `Trick Vault` (`tricks`): Hiển thị `TrickVault` 132 công thức (đồng bộ `activeView = 'tricks'`).
   - Khi bấm **"Xem máy tự bấm" (`startAutoPlay`)** trên mobile, tự động chuyển về tab `Máy tính`.
   - Desktop (`lg:`) giữ nguyên 100% bố cục split-screen 12 cột & thanh `Header` hiện tại; thêm `pb-16 lg:pb-0` ở `<main>` / `<LegalFooter>` để không bị che bởi bottom bar trên mobile.

2. **Bóp ngang trên màn hình `360×800`:**
   - Hiện `<main className="... px-5">` chiếm `40px` lề ngang → chỉ còn `320px`, trong khi `.hw-body` có `max-w-[358px]` và `px-3.5` (`28px`) → 6 cột phím khoa học bị nén còn ~`42px`/phím.
   - **Giải pháp:** Đổi padding mobile của `<main>` thành `px-2.5 sm:px-5`, `Header` thành `px-3 sm:px-5`, thêm `overflow-x-clip` ở root container để triệt tiêu tràn ngang ở cả `360px` và `390px`. Trên `< lg`, ẩn cụm 3 nút chuyển view trùng lặp trên `Header` (vì đã có bottom bar 4 tab dễ bấm bằng ngón cái hơn) để `Header` thoáng, không chen lấn logo + `VI/EN` + `Theme`.

3. **Chống Double-Tap Zoom & Độ trễ cảm ứng trên `Keypad.tsx`:**
   - Hiện `.hw-key` và các nút D-pad trong `src/index.css` **chưa có** `touch-action: manipulation` và `-webkit-tap-highlight-color: transparent`. Khi học sinh bấm nhanh liên tiếp `1 0 0 0` hoặc bấm `▼` nhiều lần trong `TABLE` trên iOS Safari / Android Chrome, trình duyệt hiểu nhầm thành cử chỉ phóng to (double-tap zoom).
   - **Giải pháp:**
     - Thêm vào `.hw-key`, `.hw-dpad button`, và thanh tab mobile:
       ```css
       touch-action: manipulation;
       -webkit-tap-highlight-color: transparent;
       ```
     - Nâng kích thước phím trên mobile (giữ nguyên tỷ lệ đẹp trên desktop `sm:`):
       - Phím số & toán tử (`NUM_ROWS`): `h-[38px] sm:h-[32px]`
       - Phím khoa học (`SCI_ROWS`): `h-[28px] sm:h-[24px]`
       - Phím oval (`SHIFT`/`ALPHA`/`MENU`/`ON`): `h-[22px] sm:h-[18px]`
       - D-pad: mở rộng nhẹ vùng chạm 4 hướng (`w-9 h-7` / `w-7 h-9` trên khung `w-[88px] h-[76px]`).
     - Bổ sung `viewport-fit=cover` trong `<meta name="viewport">` tại `index.html` để hỗ trợ safe-area notch/home indicator trên iOS PWA.

4. **Auto-focus / bàn phím ảo hệ điều hành trên mobile:**
   - Ở các ô dữ liệu `STAT`, `SPREADSHEET`, `VERIFY`, trên mobile ưu tiên nút/cell bấm trực tiếp chọn ô cho phím ảo `SC-X1`, vẫn cung cấp input gõ tay khi người dùng chủ động nhấn vào thanh nhập liệu (hoặc `inputMode="decimal"` / `inputMode="text"` hợp lý), tránh trường hợp vừa chạm chọn ô trên bảng thì bàn phím điện thoại bật lên che kín toàn bộ máy tính `SC-X1`!

---

### 3.2. So sánh Service Worker Thủ Công vs `vite-plugin-pwa`

| Tiêu chí đánh giá | Service Worker thủ công (`public/sw.js` + Vite precache hook ~25 dòng) | `vite-plugin-pwa` (Workbox) |
| :--- | :--- | :--- |
| **Dependency mới** | **0 dependency** (100% clean-room MIT, không tăng `node_modules`) | Kéo theo `vite-plugin-pwa` + ~20 gói `workbox-*` |
| **Kích thước SW** | **~1,5–2,0 KiB** raw (~0,9 KiB gzip), dễ audit từng dòng | ~6–10 KiB Workbox runtime + manifest injection |
| **Tương thích `@cloudflare/vite-plugin` v2 RC & `cloudflare.config.ts`** | **Tuyệt đối ổn định:** tệp trong `public/` được copy nguyên vẹn vào cả `dist/` và `.cloudflare/output/v1/workers/default/assets/` (không bị lệch thư mục build của plugin RC) | Dễ xung đột đường dẫn output giữa `dist/` và `.cloudflare/output/.../assets/` trên Vite 7 + `@cloudflare/vite-plugin` RC |
| **Tuân thủ CSP (`public/_headers`)** | **100% tương thích `script-src 'self'`** (đăng ký từ `src/utils/registerSW.ts` trong bundle, không inline script; chỉ intercept same-origin nên không bao giờ đụng `connect-src 'self'` với Google Fonts) | Cần cấu hình kỹ để tránh inject inline script/Workbox CDN hoặc lỗi `connect-src` |
| **Cơ chế cập nhật phiên bản mới (chống kẹt cache)** | Kiểm soát trực tiếp `CACHE_VERSION`, `Network-First` cho navigation HTML, `sw.js` đặt `Cache-Control: max-age=0, must-revalidate`, gửi thông báo `UPDATE_AVAILABLE` → toast nhẹ `"Có bản cập nhật mới — Tải lại"` | Mạnh nhưng cấu hình `registerType: 'prompt'` + lifecycle Workbox khá rườm rà cho một static SPA đơn giản |
| **Precache `dist/assets/*` & KaTeX fonts** | Một plugin Vite nhỏ (~25 dòng trong `vite.config.ts`) xuất `precache-manifest.json` gồm toàn bộ `.js`, `.css`, và `.woff2` (KaTeX) ngay sau `closeBundle` để SW precache tự động | Tự sinh precache manifest (nhưng thường cache cả `.ttf` & `.woff` cũ không cần thiết trên trình duyệt hiện đại, phình bộ nhớ cache) |

**Kết luận lựa chọn:** Dùng **Service Worker thủ công nhẹ (`public/sw.js`, ~1,6 KiB) + Vite plugin nhỏ xuất `precache-manifest.json` (chỉ chọn `.js`, `.css`, và `.woff2` — bỏ qua `.woff`/`.ttf` legacy giúp tiết kiệm ~60% dung lượng cache offline!)**.

#### Kiến trúc Caching & Chống kẹt phiên bản của `public/sw.js`

1. **Phân tầng chiến lược cache (chỉ xử lý `url.origin === self.location.origin` & `GET`):**
   - **Precache (`install`):** Đọc `/precache-manifest.json` (nếu tồn tại) + core shell (`['/', '/index.html', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png', '/icon-512.png']`) vào `scicalc-x1-<buildHash>`.
   - **Navigation (`request.mode === 'navigate'`):** **Network-First → Cache Fallback** (`/index.html`). Khi có mạng luôn tải `index.html` mới nhất (trỏ đúng hash asset mới); khi offline trả ngay app shell đã cache.
   - **Hashed immutable assets (`/assets/*` gồm JS, CSS, `KaTeX_*.woff2`):** **Cache-First + Cache-on-Miss** (vì Vite gắn content hash nên tên tệp bất biến 100%, phản hồi 0ms khi offline/online).
   - **Static root assets (`/manifest.webmanifest`, `/favicon.svg`, `/icon-*.png`, `/logo.svg`):** **Stale-While-Revalidate** (trả cache tức thì và âm thầm làm mới nền).
   - **Cross-origin requests (Google Fonts):** Bỏ qua không intercept trong SW để trình duyệt tự xử lý theo `style-src`/`font-src` CSP; khi offline app tự fallback mượt sang system fonts (`Georgia`, `-apple-system`, `ui-monospace`) mà không báo lỗi mạng hay vi phạm `connect-src 'self'`.

2. **Cập nhật `public/_headers` (bảo toàn & củng cố CSP):**
   - Bổ sung `worker-src 'self'; manifest-src 'self';` vào `Content-Security-Policy` (không nới lỏng bất kỳ directive nào, giữ nguyên `script-src 'self'`).
   - Thêm rule cache bắt buộc revalidate cho SW & manifest precache:
     ```text
     /sw.js
       Cache-Control: public, max-age=0, must-revalidate

     /precache-manifest.json
       Cache-Control: public, max-age=0, must-revalidate
     ```

3. **Cơ chế chống kẹt cache & UX cập nhật (`src/utils/registerSW.ts` + banner nhẹ):**
   - Đăng ký SW trong `src/main.tsx` chỉ khi `import.meta.env.PROD && 'serviceWorker' in navigator`.
   - Khi phát hiện SW mới vào trạng thái `installed` (đã có `navigator.serviceWorker.controller`), bắn sự kiện custom `scicalc-sw-update` để hiển thị một thanh toast nhỏ gọn không làm phiền (`"Đã có phiên bản SC-X1 mới — [Tải lại]"` / `"New SC-X1 update available — [Reload]"`).
   - Khi người dùng bấm **Tải lại**, gửi `{ type: 'SKIP_WAITING' }` tới waiting worker → lắng nghe `controllerchange` (1 lần duy nhất) → `window.location.reload()`.
   - Trong sự kiện `activate`, SW xóa toàn bộ cache cũ bắt đầu bằng `scicalc-x1-` khác `CACHE_NAME` và gọi `self.clients.claim()`.

---

## Phần 4. Dọn dẹp Dependency & Dead Code Audit

### 4.1. Gỡ bỏ hoàn toàn `mathjs`

Kết quả kiểm toán toàn bộ repository (trừ `node_modules` và `package-lock.json`):
- **0 lượt `import` hoặc `require` `mathjs`** trong toàn bộ `src/` và `tests/`.
- Các tệp còn nhắc tới `mathjs` cần đồng bộ:
  1. `package.json` (dòng 32): gỡ `"mathjs": "^14.0.1"`.
  2. `package-lock.json`: tự động cập nhật khi chạy `npm uninstall mathjs` / `npm install`.
  3. `THIRD_PARTY_NOTICES.md` (dòng 11): gỡ dòng `mathjs`, **bổ sung `decimal.js` (MIT)** — hiện đang dùng làm lõi số học 20 chữ số nhưng chưa được ghi công trong bảng!
  4. `src/components/layout/LegalFooter.tsx` (dòng 7): đổi `OSS_LIBS` từ `'mathjs'` → `'decimal.js'`.
  5. `README.md` (dòng 83, 117, 149): cập nhật mô tả lõi tính toán (`decimal.js` + clean-room parser), danh sách license và số lượng test Vitest.
  6. `scripts/check-bundle-size.mjs` (dòng 17): đề xuất siết budget `vendor-math-` từ `225 KiB` xuống `45 KiB` (hiện tại `14,84 KiB` gzip) để chống hồi quy vô tình import lại thư viện nặng.

#### Dự toán mức giảm sau khi gỡ `mathjs`
Phân tích trực tiếp đồ thị dependency trong `package-lock.json`:
- **Số gói gỡ bỏ độc quyền của `mathjs`: 8 gói:**
  - `mathjs` (8,88 MiB)
  - `@babel/runtime`
  - `complex.js`
  - `escape-latex`
  - `javascript-natural-sort`
  - `seedrandom`
  - `tiny-emitter`
  - `typed-function`
- **Dung lượng đĩa giảm khỏi `node_modules`:** **~10,11 MiB** (đồng thời giảm kích thước `package-lock.json` và rút ngắn thời gian `npm ci` trong CI/Cloudflare Build ước tính ~15–25%).

### 4.2. Kiểm toán Dead Code & Unused Exports

Quét tĩnh toàn bộ `src/` và `tests/` phát hiện **87 exported symbol không được file khác tham chiếu**. Phân loại xử lý an toàn (Zero-Regression):

| Nhóm | Symbol / Tệp tiêu biểu | Hành động đề xuất trong v1.1 |
| :--- | :--- | :--- |
| **A. Dead prototype types (xóa sạch)** | `TableConfig`, `EqnState`, `IneqState`, `DistState`, `RatioState`, `VerifyState` trong `src/types/calculator.ts` | **Xóa** — đây là các interface nháp từ v0.1 không hề được `calculatorStore`, `engine`, hay `tests` sử dụng. |
| **B. Helper nội bộ over-exported (gỡ từ khóa `export`)** | `D_TWO`, `D_MAX_LIMIT`, `D_UNDERFLOW`, `toRadiansD`, `fromRadiansD` (`decimalMath.ts`); `ratAdd`, `ratSub`, `ratMul`, `ratDiv`, `ratNeg`, `factorSquareFree`, `exactNumToLatex` (`exactField.ts`); `convertPol`, `convertRec`, `preprocessExpression`, `evaluateNumericDecimal` (`evaluator.ts`); `prevTokenLength`, `nextTokenLength` (`expressionEditor.ts`); `tryRational` (`formatting.ts`); `CONSTANT_AND_VAR_NAMES` (`tokenizer.ts`) | **Giữ nguyên logic, chỉ bỏ `export`** ở những helper hoàn toàn nội bộ (không thuộc public API engine), giúp API `src/engine/index.ts` gọn sạch hơn và tránh cảnh báo knip/dead-export. |
| **C. Public API / Types cần giữ nguyên** | Các kiểu trong `calculatorStore.ts`, `trainerStore.ts`, `types/problem.ts`, `visuals/adapters.ts`, `engine/matrix.ts` (`matrixIdentity`, `matrixPower`, ...), `engine/spreadsheet.ts` (`SHEET_COLS`, `SHEET_ROWS`, `parseCellRef`, ...), `proceduralGenerator.ts` | **Giữ nguyên** — phục vụ tái sử dụng cho các handler v1.1 (`SHEET_COLS`/`SHEET_ROWS`/`parseCellRef` sẽ dùng trực tiếp trong `sheetRatioVerifyHandler.ts`!) và đảm bảo public contract ổn định. |

---

## Phần 5. Kế hoạch Kiểm thử Mới (`tests/mobile-keypad-modes.test.ts`)

Ngoài việc giữ **81/81 Vitest hiện có xanh 100%**, bổ sung suite kiểm thử mới `tests/mobile-keypad-modes.test.ts` (~15–18 test cases) kiểm chứng toàn diện nhập liệu 100% phím ảo:

1. **`STAT` — Full Virtual Keypad Data Entry (`1_VAR`, `1_VAR_GROUPED`, `2_VAR_LIN`):**
   - `MENU → 6 → 1`: dùng phím số + `=` ghi đè `X[0]`, tự nhảy sang `X[1]`, nhập biểu thức `1/2` (`KEY_1`, `KEY_DIV`, `KEY_2`, `KEY_EXE`) và kiểm tra giá trị `0.5`.
   - Điều hướng D-pad `▲▼◄►` chuyển cột `X ↔ Freq` / `X ↔ Upper ↔ Freq` / `X ↔ Y`, tự commit buffer đang gõ khi bấm mũi tên.
   - Di chuyển xuống dòng mới ở đáy bảng (`row === statRows.length`), bấm số + `=` tự động thêm dòng mới vào `statRows`.
   - `DEL` xóa từng ký tự trong `statCellBuffer`; khi buffer rỗng, `DEL` xóa dòng đang chọn (không xóa nếu chỉ còn 1 dòng).
   - `OPTN → 2` tự commit ô đang gõ dở và tính đúng `meanX`, `n`, hồi quy tuyến tính `a, b, r`.
2. **`SPREADSHEET` — Full Virtual Keypad Formula & Value Entry (`A1:E45`):**
   - `MENU → B`: di chuyển D-pad tới `C1`, bấm `1`, `5`, `=` → ghi `C1 = "15"` (`sheetEvaluated.C1 === 15`) và tự nhảy xuống `C2`.
   - Bấm công thức hoàn toàn bằng phím ảo: `ALPHA + CALC (=)` → `2` → `×` → `ALPHA + (−) (A)` → `1` → `+` → `3` → `=` → ghi `=2*A1+3` và tính đúng giá trị `7` (với `A1=2`).
   - Kiểm tra khóa tuyệt đối `$` qua `OPTN → 4 ($)` tạo công thức `=$A$1*2` và phạm vi `:` / `SUM(` qua `OPTN → 5 / 6` tạo `=SUM(A1:A5)`.
   - Kiểm tra `DEL` khi đang gõ (xóa 1 ký tự trong buffer) vs `DEL` khi không gõ (xóa trắng ô), `AC` hủy buffer không làm mất giá trị cũ của ô.
   - Kiểm tra nhập `Fill Formula` modal bằng phím ảo (`OPTN → 1`, đổi field bằng `▲▼`, bấm `=` thực thi).
3. **`VERIFY` — Full Virtual Keypad Expression & Chained Comparison:**
   - `MENU → D → AC`: nhập vế trái `sqrt(2)+sqrt(3)` hoàn toàn bằng phím ảo (`KEY_SQRT`, `KEY_2`, `KEY_RPAREN`, `KEY_ADD`, `KEY_SQRT`, `KEY_3`, `KEY_RPAREN`), bấm `OPTN → 4 (<)` (tự nhảy sang vế phải), nhập `sqrt(10)`, bấm `=` → `verifyVerdict === true`.
   - Kiểm tra `◄ ►` chuyển đổi giữa `LEFT ↔ OP ↔ RIGHT`, `▲ ▼` đổi dấu ngay khi ở `OP`.
   - Kiểm tra so sánh kẹp 3 vế (`1 < frac(3,2) < 2`): nhập `1`, `OPTN → 4`, `KEY_3`, `KEY_FRAC`, `KEY_2`, `OPTN → 7` (chain), `2`, `=` → `verifyVerdict === true`.
   - Kiểm tra `DEL` xóa token cuối ở vế đang chọn và `DEL` tại `OP2` gỡ vế thứ 3.
4. **Hồi quy & PWA Build Verification:**
   - Chạy toàn bộ `npm run check` (`lint` + `typecheck` + `test` + `build` + `check:bundle`).
   - Kiểm tra sự tồn tại của `sw.js` & `precache-manifest.json` trong build output và xác minh `public/_headers` giữ chặt CSP `script-src 'self'`.
   - Kiểm thử giao diện thực tế trên viewport mobile `360×800` & `390×844` (không tràn ngang, 4 tab bottom bar hoạt động mượt, keypad bấm nhanh không zoom).

---

## Phần 6. Lộ trình Triển khai Đề xuất (Giai đoạn 2 — Sau khi xác nhận)

1. **Bước 1 — Dọn Dependency & Dead Code:** Gỡ `mathjs`, cập nhật `THIRD_PARTY_NOTICES.md`, `LegalFooter.tsx`, `README.md`, `check-bundle-size.mjs`, dọn dead prototype types trong `src/types/calculator.ts` và internal over-exports. Chạy `npm run check`.
2. **Bước 2 — Tách Mô-đun Store & LCD (Zero-Regression):** Tách `calculatorStore.ts` → `src/store/handlers/*` và `LcdScreen.tsx` → `src/components/calculator/screens/*`. Chạy `npm run check` xác nhận `81/81 Vitest` + bundle budget xanh 100%.
3. **Bước 3 — Nhập 100% Phím Ảo cho `STAT`, `SPREADSHEET`, `VERIFY`:** Triển khai logic & LCD indicators mới, viết và chạy `tests/mobile-keypad-modes.test.ts` (kỳ vọng ~96–99 Vitest PASS).
4. **Bước 4 — Mobile UX & Offline-First PWA:** Cập nhật bottom bar 4 tab mobile (`App.tsx`, `Header.tsx`, `vi.ts`, `en.ts`), tối ưu `touch-action: manipulation` & hit-area `Keypad.tsx`, tạo `public/sw.js` + Vite precache manifest hook + `src/utils/registerSW.ts` + cập nhật `public/_headers` + toast cập nhật phiên bản mới. Kiểm thử `npm run check` và xác minh trực quan trên viewport `360×800` & `390×844`.
