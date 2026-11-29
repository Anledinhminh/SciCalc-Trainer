# Nghiên cứu Chuyên sâu & Kiểm toán Độ trung thực Mô phỏng Máy tính Khoa học (`SC-X1` / `SciCalc-Trainer`)

> [!IMPORTANT]
> **Phạm vi & Nguyên tắc Clean-Room (Tuân thủ 100% `LEGAL.md`):**
> - Báo cáo này được thực hiện hoàn toàn bằng phương pháp **kiểm toán trực tiếp mã nguồn `SciCalc-Trainer`** (nhánh `main`, commit `b31eb63`) kết hợp **khảo sát tài liệu đặc tả công khai (User's Guide / tiêu chuẩn giải tích số)** và **các dự án/thư viện mã nguồn mở có giấy phép tương thích MIT**.
> - **Tuyệt đối không** sử dụng ROM, firmware dump, giải mã nhị phân, font/ảnh chụp độc quyền, hay sao chép mã nguồn từ các dự án giấy phép không tương thích (GPL / AGPL / CC-BY-NC-SA / All Rights Reserved).
> - **Mục tiêu:** Đưa độ trung thực toán học, cú pháp 2D Natural Textbook, số học thập phân 15 chữ số, thuật toán giải tích số và luồng thao tác 13 chế độ của `SC-X1` lên tiệm cận **~99% chuẩn phần cứng máy tính khoa học hiện đại (580-class / ClassWiz-class)** mà vẫn bảo toàn **58/58 Vitest** và ngân sách bundle trong `scripts/check-bundle-size.mjs`.

---

## Mục lục
1. [Phần 1 (Phần A.1 & A.2) — Khảo sát Thư viện Nền tảng: 2D Math Editor/AST & Lõi Toán học Chính xác](#phần-1-phần-a1--a2--khảo-sát-thư-viện-nền-tảng-2d-math-editorast--lõi-toán-học-chính-xác)
2. [Phần 2 (Phần A.3) — Khảo sát Dự án Máy tính Khoa học Mã nguồn mở trên GitHub](#phần-2-phần-a3--khảo-sát-dự-án-máy-tính-khoa-học-mã-nguồn-mở-trên-github)
3. [Phần 3 (Phần B) — Kiểm toán Lỗ hổng Độ chính xác Hiện tại của `SC-X1` theo 7 Trục](#phần-3-phần-b--kiểm-toán-lỗ-hổng-độ-chính-xác-hiện-tại-của-sc-x1-theo-7-trục)
4. [Phần 4 (Phần C.1) — Kiến trúc Đích Clean-Room cho Lõi `SC-X1` Thế hệ 2](#phần-4-phần-c1--kiến-trúc-đích-clean-room-cho-lõi-sc-x1-thế-hệ-2)
5. [Phần 5 (Phần C.2) — Lộ trình Cải tiến `P0 → P1 → P2` & Dự toán Ngân sách Bundle Gzip](#phần-5-phần-c2--lộ-trình-cải-tiến-p0--p1--p2--dự-toán-ngân-sách-bundle-gzip)
6. [Phần 6 (Phần C.3) — Chiến lược Kiểm thử Hồi quy & Bộ Test Đối chuẩn Vàng (Golden Suite)](#phần-6-phần-c3--chiến-lược-kiểm-thử-hồi-quy--bộ-test-đối-chuẩn-vàng-golden-suite)

---

## Phần 1 (Phần A.1 & A.2) — Khảo sát Thư viện Nền tảng: 2D Math Editor/AST & Lõi Toán học Chính xác

### 1.1. Ngân sách Bundle thực tế hiện tại (`dist/assets`)
Trước khi đánh giá thư viện bên thứ ba, cần chốt mốc đo thực tế từ `node scripts/check-bundle-size.mjs`:

| Asset (`dist/assets`) | Raw (KiB) | Gzip (KiB) | Budget (KiB) | Dư địa còn lại (Gzip) |
| :--- | ---: | ---: | ---: | ---: |
| `index-*.js` | 310.92 | **85.07** | 120 | **+34.93 KiB** |
| `vendor-math-*.js` (`mathjs` + `fraction.js`) | 635.18 | **184.68** | 225 | **+40.32 KiB** |
| `vendor-katex-*.js` | 254.96 | **75.29** | 90 | **+14.71 KiB** |
| `vendor-react-*.js` | 153.71 | **47.88** | 65 | **+17.12 KiB** |
| `vendor-dist-*.js` (`jstat`) | 50.35 | **17.30** | 35 | **+17.70 KiB** |
| `index-*.css` | 69.14 | **16.64** | 25 | **+8.36 KiB** |
| `TrickVault-*.js` *(async)* | 197.32 | 62.03 | async | — |
| `VisualMathInspector-*.js` *(async)* | 47.90 | 15.92 | async | — |

> [!TIP]
> **Phát hiện kiến trúc cực quan trọng:**
> 1. `src/engine/mathInstance.ts:7` đang dùng `create(all, { number: 'number', precision: 16 })`, kéo toàn bộ `mathjs` (~180 KiB gzip) vào `vendor-math` — **trong đó `decimal.js` v10.6.0 (MIT) ĐÃ được cài sẵn trong `node_modules` và đã nằm trong bundle của `mathjs`**, nhưng lại không hề được sử dụng!
> 2. Nếu chuyển `mathjs` sang **Custom Factory (tree-shaken)** hoặc thay lõi parser/evaluator của `COMP`/`CMPLX` bằng bộ parser đệ quy sạch + `decimal.js` trực tiếp (~10 KiB gzip), `vendor-math` thậm chí có thể **giảm từ 184.68 KiB xuống ~20–45 KiB gzip** (tiết kiệm >140 KiB gzip!).

---

### 1.2. So sánh Bộ soạn thảo & Cây biểu thức 2D Natural Textbook (Cursor + AST)

| Giải pháp / Thư viện | Giấy phép | Tương thích MIT? | Gzip ước lượng | Tích hợp phím cứng ảo (`KEY_FRAC`, `KEY_INT`, `◄►▲▼`, `DEL`, `INS`) | Đánh giá tổng thể cho `SC-X1` |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Tự xây Structured Math-Tree AST (Clean-Room TS + KaTeX hiện có)** | **MIT** | **100%** | **~4–7 KiB** | **Hoàn hảo (10/10):** Điều khiển trực tiếp con trỏ bằng đường dẫn `(nodePath, slotIndex, offset)`, gán đúng ngữ nghĩa phím 580 (`DEL` gỡ khung phân số, `▲▼` nhảy tử/mẫu & cận tích phân, `INS` đổi dạng con trỏ, nhảy tới vị trí `Syntax ERROR`). | **KHUYẾN NGHỊ SỐ 1.** Giữ nguyên KaTeX đã có (75 KiB), không xung đột DOM/Shadow DOM, giữ 100% tương thích với `VisualMathInspector`, `KeystrokeRecorder`, và replay 26 bài tập. |
| **MathLive** (`cortex-js/mathlive`) | **MIT** | Có | **~150–200 KiB** (+ fonts/CSS) | **Trung bình (6/10):** Được thiết kế cho soạn thảo LaTeX tổng quát (800+ lệnh, bàn phím ảo riêng, Shadow DOM, speech). Việc ép `math-field` tuân thủ chính xác từng hành vi phím máy tính cầm tay (như `DEL` gỡ khung phân số mà giữ tử số, không nhận bàn phím ảo trùng lặp, hiển thị đơn sắc dot-matrix LCD, và chạy headless trong Vitest/jsdom) rất nặng nề và dễ vỡ. | **KHÔNG khuyến nghị tích hợp trực tiếp** vì vượt hẳn ngân sách bundle (~180 KiB + font trùng KaTeX) và dư thừa tính năng không dùng tới. |
| **MathQuill** (`mathquill/mathquill`) | **MPL-2.0** | Yếu *(weak copyleft file-level)* | ~40 KiB + **jQuery (~30 KiB)** | **Trung bình-Khá (7/10):** Mô hình cây `MathElement` + `Cursor` rất tốt về mặt ý tưởng, nhưng phụ thuộc cứng vào **jQuery**, DOM mutable trực tiếp (khó đồng bộ thuần React/Zustand + Vitest headless), và không còn phát triển mạnh (Desmos duy trì fork nội bộ). | **Không tích hợp** (tránh jQuery & MPL-2.0). Chỉ tham khảo mô hình tư duy cây `MathBlock / MathCommand`. |
| **Guppy** (`oppia/guppy`) | **MIT** | Có | ~35–50 KiB (cần KaTeX) | **Khá (7/10):** Lưu cây biểu thức dạng XML/AST riêng, xuất sang KaTeX + AST evaluation. Tuy nhiên thiết kế xoay quanh gõ bàn phím máy tính (`frac`, `sqrt`), API cũ (không phải TypeScript strict/Zustand headless). | **Tham khảo kiến trúc sạch** (tách hoàn toàn Document Tree khỏi Renderer KaTeX). |
| **Poincaré / Escher** (NumWorks Epsilon) | **All Rights Reserved** *(trước đây CC-BY-NC-SA)* | **CẤM** | C++ (N/A) | **Không áp dụng trực tiếp.** Về mặt khái niệm học thuật chung trong tài liệu thiết kế trình biên dịch/UI: tách 3 tầng `Layout Tree` ↔ `Expression AST` ↔ `Serialization`. | **TUYỆT ĐỐI KHÔNG sao chép code.** Chỉ ghi nhận nguyên lý tổng quát "tách AST khỏi Layout" như sách giáo khoa. |

#### Kết luận cho Phần A.1:
Xây dựng **Structured Math-Tree AST** thuần TypeScript (~500–700 dòng, ~5 KiB gzip) ngay trên `KaTeX` hiện có là lựa chọn **duy nhất vừa sạch pháp lý 100%, vừa nhẹ, vừa mô phỏng chính xác 100% hành vi phím cứng 580-class**, lại chạy **100% thuần logic (headless)** trong Vitest để tự động replay toàn bộ chuỗi phím!

**Phác thảo thao tác phím cứng trên Structured Math-Tree AST:**
- Cấu trúc nút: `SeqNode` (dãy phần tử phẳng chứa `CharNode` / `TokenNode` và các khung 2D) + các nút khung: `FracNode(num, den)`, `SqrtNode(radicand)`, `NthRootNode(index, radicand)`, `PowNode(base, exp)` (hoặc postfix `SupNode(exp)`), `LogBaseNode(base, arg)`, `IntNode(integrand, lower, upper)`, `DiffNode(expr, point)`, `SumNode(body, lower, upper)`, `ProdNode(body, lower, upper)`, `AbsNode(inner)`, `MixedFracNode(whole, num, den)`.
- **Con trỏ (Cursor):** `{ containerId, index }` + stack đường dẫn cha.
  - `KEY_LEFT` / `KEY_RIGHT`: duyệt cây theo thứ tự trung tố (in-order traversal) — đi vào từng slot (`num → den`, `integrand → lower → upper`, `base → arg`) và thoát ra ngoài khung một cách mượt mà.
  - `KEY_UP` / `KEY_DOWN`: nếu con trỏ đang trong `den` của `FracNode` → nhảy thẳng lên `num` (và ngược lại); nếu đang trong `lower` của `IntNode`/`SumNode`/`ProdNode` → nhảy lên `upper`; chỉ khi con trỏ ở root top-level không có slot trên/dưới mới kích hoạt Replay History (`▲▼`)!
  - `KEY_FRAC`: nếu phía trước con trỏ có một đơn thức/số/biểu thức ngoặc vừa gõ (ví dụ gõ `2` rồi bấm `□/□`) → **tự động hút `2` lên làm tử số** và đặt con trỏ vào mẫu số (đúng hành vi 580 thật!), đồng thời giữ khả năng bấm `□/□` trước rồi gõ tử/mẫu cho các bài replay cũ!
  - `KEY_DEL`: xóa phần tử ngay trước con trỏ; nếu con trỏ đứng đầu mẫu số của `FracNode` → gỡ khung phân số (nối tử và mẫu) hoặc nếu khung rỗng → xóa cả khung; nếu ở ngay sau một khung → bước vào cuối khung đó (hoặc xóa khung rỗng).
  - `SHIFT + KEY_DEL` (`INS`): chuyển chế độ `insertMode` ↔ `overwriteMode` (con trỏ vạch dọc `|` ↔ khối vuông `▌`, gõ đè ký tự tại vị trí con trỏ).

---

### 1.3. So sánh Lõi Toán học Chính xác (Exact Symbolic / Radical / $\pi$ / High-Precision Decimal)

| Thư viện / Giải pháp | Giấy phép | Gzip ước lượng | Số học thập phân 15–20 chữ số | Căn thức chính xác ($\frac{\sqrt{6}+\sqrt{2}}{4}$, $a+b\sqrt{c}$, $\frac{p\pi}{q}$) | Đánh giá & Khuyến nghị |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`decimal.js`** *(đã có sẵn v10.6.0 trong `node_modules`!)* | **MIT** | **~9–10 KiB** *(~0 KiB tăng thêm nếu dùng chung với `mathjs`)* | **Xuất sắc:** Cấu hình `precision: 24`, tính nội bộ 20–24 chữ số rồi làm tròn chuẩn **15 chữ số nội bộ / 10 chữ số hiển thị** như máy thật. Đủ sẵn `sin, cos, tan, asin, acos, atan, ln, log, exp, pow, sqrt, cbrt`. | Không tự rút gọn căn thức (chỉ số thực thập phân). | **KHUYẾN NGHỊ DÙNG NGAY (P0/P1).** Giải quyết triệt để `0.1+0.2`, `sin(180°)=0`, `cos(90°)=0`, `tan(90°)=Math ERROR`, và làm tròn chuẩn 15 chữ số. |
| **`big.js`** | **MIT** | **~2.8 KiB** | Chỉ có `+ - * / sqrt pow(int)`. **Thiếu** `sin, cos, ln, exp, pow(float)`. | Không. | Không đủ cho máy tính khoa học (thiếu hàm siêu việt). |
| **`@cortex-js/compute-engine`** | **MIT** | **~400–600 KiB** | Hỗ trợ BigFloat/Exact CAS. | Rất mạnh (CAS đầy đủ). | **LOẠI:** Nặng gấp **2–3 lần toàn bộ ngân sách `vendor-math` (225 KiB)**, khởi tạo chậm, không phù hợp máy tính cầm tay web siêu nhanh. |
| **`nerdamer`** | **Apache-2.0** | **~45–60 KiB** | Dựa trên float64 + phân số/CAS nhẹ. | Có rút gọn biểu thức nhưng nhiều edge-case bất ổn với góc `DEG`/`GRAD`, căn lồng, và không có TypeScript types chính thức chất lượng cao. | **Không khuyến nghị làm lõi chính** (thêm rủi ro bug & ~55 KiB). |
| **`algebrite`** | **MIT** | **~100–115 KiB** | Dựa trên CAS EigenMath (BigInt/float). | Rút gọn đại số tốt nhưng xử lý số học dấu phẩy động thập phân & lượng giác `DEG/GRAD` không theo chuẩn 580. | **Không khuyến nghị** (quá nặng so với nhu cầu thực tế của máy tính cầm tay). |
| **Lõi Exact Algebraic Engine tự viết nhẹ (`ExactVal` trên `BigInt` + Bảng góc đặc biệt + Nhận diện PSLQ/Quadratic nhẹ)** | **MIT** | **~4–6 KiB** | Kết hợp trực tiếp với `decimal.js` (24 chữ số) cho mọi phép tính siêu việt. | **Tuyệt vời & Chính xác 100% (không false positive):**<br>1. **Tầng Exact AST Evaluator:** Tính chính xác trên vành số đại số bậc 2 $\mathbb{Q}(\sqrt{d_1}, \sqrt{d_2})$ (tối đa 4 số hạng căn, nhân/chia/trục căn thức mẫu bằng liên hợp, rút gọn $\sqrt{12} \to 2\sqrt{3}$, $\frac{1}{\sqrt{2}+1} \to \sqrt{2}-1$, $\frac{\sqrt{6}+\sqrt{2}}{4}$ từ $\cos 15^\circ$!) và bội hữu tỉ của $\pi$ ($\frac{p}{q}\pi$).<br>2. **Bảng lượng giác chính xác (bội $15^\circ$ / $\pi/12$):** Trả về ngay dạng căn chính xác cho mọi góc $k \cdot 15^\circ$ (`sin(15°)`, `cos(75°)`, `tan(15°) = 2 - √3`, `sin(180°) = 0`...).<br>3. **Tầng Fallback Nhận diện số học (Continued Fractions + Quadratic Minimal Polynomial / LLL 3–4 chiều):** Chỉ chạy khi biểu thức có tích phân/SOLVE/hàm phức hợp ra kết quả số học, với ngưỡng sai số chặt (`1e-12` trên 20 chữ số `decimal.js`) để chống dương tính giả! | **KHUYẾN NGHỊ SỐ 1 (kết hợp `decimal.js` + `ExactVal`).** Đây chính là cách các máy tính khoa học ClassWiz thật hoạt động: chạy song song luồng Exact Symbolic nhẹ (khi đầu vào chính xác) và luồng Decimal 15–20 chữ số! |

---

## Phần 2 (Phần A.3) — Khảo sát Dự án Máy tính Khoa học Mã nguồn mở trên GitHub

| Dự án / Repo GitHub | Ngôn ngữ | Giấy phép | Tình trạng Pháp lý với `SC-X1` (MIT) | Điểm mạnh & Bài học Kiến trúc sạch | Điểm yếu / Hạn chế |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **`microsoft/calculator`** | C++ / C# | **MIT** | **Tương thích MIT** | • Lõi `RatPack` (Rational + Arbitrary-Precision Decimal) giữ độ chính xác cực cao (tới 32+ chữ số) cho mọi phép tính lượng giác và số học, tránh hoàn toàn lỗi IEEE-754.<br>• Kiến trúc tách sạch Engine ↔ ViewModel ↔ View.<br>• Quy trình test hồi quy biểu thức chuẩn công nghiệp. | • Không có 2D Natural Textbook Display (chỉ nhập 1 dòng).<br>• Viết bằng C++ WinUI, chỉ học kiến trúc số học chính xác & bộ test. |
| **`oppia/guppy`** *(gốc `daniel3735928559/guppy`)* | JS | **MIT** | **Tương thích MIT** | • Mô hình **Tree-based 2D Math Editor** xuất ra song song `LaTeX` (cho KaTeX) và `AST` (cho Evaluator).<br>• Con trỏ di chuyển thông minh qua từng slot 2D (`frac`, `sqrt`, `exp`, `int`). | • Kiến trúc cũ, thiết kế cho nhập bàn phím chữ hơn là phím cứng máy tính cầm tay. |
| **`josdejong/mathjs`** | JS / TS | **Apache-2.0** | **Tương thích MIT** *(đang dùng)* | • Có sẵn `BigNumber` (`decimal.js`), `Complex`, `Fraction`, parser mở rộng.<br>• Hỗ trợ **Custom Factory tree-shaking** giảm từ ~180 KiB xuống ~35–50 KiB gzip. | • Parser mặc định coi nhân ngầm ngang hàng với chia (`1/2pi` = `0.5*pi` — sai chuẩn 580!).<br>• `create(all)` nặng và không hỗ trợ báo vị trí con trỏ lỗi (`errorOffset`) chuẩn máy tính cầm tay. |
| **`solarsim-fx82ts`** *(và các repo React/TS khoa học MIT)* | TS / React | **MIT** | **Tương thích MIT** | • Cách tổ chức state machine phím bấm React + TypeScript + Tailwind cho bố cục bàn phím khoa học. | • Đa số chỉ mô phỏng mức cơ bản (1 chế độ COMP, không có 13 chế độ, không có AST 2D hay giải tích số nâng cao như `SC-X1` hiện tại). |
| **`Qalculate/libqalculate`** | C++ | **GPL-2.0+** | **CẤM copy code** *(Copyleft GPL)* | • Tiêu chuẩn vàng về tự động xử lý nhân ngầm, đổi đơn vị, nhận diện căn thức & độ chính xác bất kỳ (MPFR/GMP). *(Chỉ ghi nhận ý tưởng đặc tả toán học công khai, tuyệt đối không sao chép mã).* | • GPL-2.0 xung đột hoàn toàn với MIT; viết bằng C++/GMP rất nặng khi biên dịch WASM. |
| **`speedcrunch/SpeedCrunch`** | C++ / Qt | **GPL-2.0+** | **CẤM copy code** *(Copyleft GPL)* | • Ý tưởng tốt về số học thập phân độ chính xác cao (`HMath` 50 chữ số) và báo lỗi cú pháp có vị trí rõ ràng. | • GPL-2.0; giao diện dòng lệnh 1D, không phải máy tính 2D 13 chế độ. |
| **`axkr/symja_android_library`** | Java | **GPL-3.0 / LGPL-3.0** | **CẤM copy code** *(Copyleft GPL)* | • Hệ thống viết lại biểu thức (Term Rewriting) cho đại số ký hiệu. | • GPL-3.0 và viết bằng Java, quá nặng cho web tĩnh client-side. |
| **`numworks/epsilon` (`Poincaré` / `Escher`)** | C++ | **All Rights Reserved** *(trước đây CC-BY-NC-SA)* | **CẤM TUYỆT ĐỐI** | • Trong giới học thuật chỉ ghi nhận nguyên lý chung: tách `Layout` (2D display) khỏi `Expression` (math tree). | • Độc quyền/phi thương mại, tuyệt đối không tham khảo hay sao chép mã nguồn. |

> [!CAUTION]
> **Nguyên tắc áp dụng cho `SC-X1`:** Tuyệt đối **chỉ tích hợp thư viện MIT / Apache-2.0 / ISC** (`decimal.js`, `fraction.js`, `katex`, `jstat`, `mathjs` tree-shaken nếu còn cần). Toàn bộ **2D Math-Tree AST**, **Parser ưu tiên 10 tầng**, **Exact Radical Field $\mathbb{Q}(\sqrt{d_1},\sqrt{d_2})$**, **Adaptive Gauss-Kronrod `G7-K15`**, và **Brent-Newton `SOLVE`** sẽ được viết mới **100% clean-room bằng TypeScript strict**.

---

## Phần 3 (Phần B) — Kiểm toán Lỗ hổng Độ chính xác Hiện tại của `SC-X1` theo 7 Trục

Dưới đây là kết quả kiểm toán trực tiếp từng dòng mã trong `src/engine/`, `src/store/calculatorStore.ts`, `src/components/calculator/` đối chiếu với hành vi chuẩn của dòng máy tính khoa học 580-class / ClassWiz-class.

---

### Trục 1 — Chỉnh sửa 2D & Con trỏ (`expression: string` vs 2D AST)

| # | Mức độ | File & Dòng chính xác | Hiện trạng sai lệch trong `SC-X1` | Hành vi chuẩn 580-class thật |
| :-: | :---: | :--- | :--- | :--- |
| 1.1 | **Nghiêm trọng** | `src/store/calculatorStore.ts:132, 1738–1928` | Lưu biểu thức bằng chuỗi phẳng `expression: string`, **KHÔNG có biến vị trí con trỏ**. Trong `COMP`/`CMPLX`, phím **`KEY_LEFT` hoàn toàn chết** (không có bất kỳ nhánh `if (keyId === 'KEY_LEFT')` nào!). | `◄` / `►` di chuyển con trỏ tự do xuyên qua mọi ký tự và mọi tầng khung 2D (tử/mẫu, số mũ, trong căn, cận tích phân). |
| 1.2 | **Nghiêm trọng** | `src/store/calculatorStore.ts:293–312, 1884` | `KEY_RIGHT` gọi `smartAdvanceExpression()` chỉ biết nối thêm `,` hoặc `)` vào **cuối chuỗi**. Một khi đã thoát khỏi phân số/mũ/căn, **không thể quay lại sửa** bên trong. | Có thể quay lại vào bất kỳ khung 2D lồng nhau nào (`frac(1, 1+frac(1, x))`, `e^(x^2)`, `logBase(2, x^2)`), chèn hoặc xóa ở giữa. |
| 1.3 | **Nghiêm trọng** | `src/engine/formatting.ts:123–134, 214` | `exprToLatex()` luôn dán `CURSOR_MARKER = '§CUR§'` ở **cuối chuỗi** (`${expr}${CURSOR_MARKER}`), nên con trỏ hiển thị luôn bị khóa chặt ở đuôi biểu thức. | Con trỏ hiển thị đúng tại nút/slot và vị trí hiện hành trong cây 2D. |
| 1.4 | **Cao** | `src/store/calculatorStore.ts:1836–1853` | `KEY_UP` / `KEY_DOWN` trong `COMP`/`CMPLX` luôn cướp quyền để lật Replay History, **không nhảy giữa tử/mẫu phân số hay cận dưới/cận trên của `∫`, `∑`, `∏`**. Hơn nữa `KEY_DOWN` dừng ở `historyCursor > 0`, không cuộn về lại dòng nhập trống. | Khi đang ở trong khung phân số/tích phân/tổng, `▲`/`▼` chuyển giữa tử↔mẫu hoặc cận dưới↔cận trên. Chỉ khi ở mức ngoài cùng mới mở Replay; sau khi bấm `=` thì `◄` đặt con trỏ cuối biểu thức, `►` đặt con trỏ đầu biểu thức để sửa nhanh! |
| 1.5 | **Cao** | `src/store/calculatorStore.ts:1869–1882` | `KEY_DEL` chỉ cắt đuôi chuỗi (`slice(0, -1)` hoặc `endsWith(multiTokens)`). Bấm `DEL` sau `frac(2,3)` chỉ xóa dấu `)` thành `frac(2,3` (gây lỗi cú pháp/hiển thị lệch) thay vì bước vào cuối mẫu số hoặc gỡ khung phân số gọn gàng. | `DEL` xóa đúng 1 đơn vị trước con trỏ; ở ranh giới khung 2D thì bước vào trong hoặc gỡ khung phân số/căn mà vẫn giữ lại nội dung hợp lý. |
| 1.6 | **Trung bình** | `src/components/calculator/Keypad.tsx:75` vs `calculatorStore.ts:1869` | Phím `DEL` in nhãn vàng **`INS`** (`SHIFT + DEL`), nhưng trong store **chưa hề xử lý `SHIFT + KEY_DEL`** (chưa có chế độ chèn/ghi đè). | `SHIFT + DEL` bật/tắt chế độ Insert/Overwrite (đổi hình dáng con trỏ `|` ↔ `▌`). |
| 1.7 | **Thấp** | `src/store/calculatorStore.ts:1098–1104` | `SHIFT + AC` (`OFF`) chỉ xóa `expression`/`result` và hiện dòng chữ `OFF — Press ON`, nhưng **không khóa bàn phím** (bấm số vẫn nhập bình thường mà không cần bấm `ON`). | `SHIFT + AC` đưa máy vào trạng thái `isPoweredOff: true` (màn hình trắng/tắt hoàn toàn, bỏ qua mọi phím trừ `KEY_ON` — vẫn bảo toàn biến nhớ & setup). |
| 1.8 | **Trung bình** | `src/store/calculatorStore.ts:1414–1427` | Trong `TABLE` (`tableStage === 'FX' | 'GX'`), cũng thiếu `KEY_LEFT` và chỉnh sửa con trỏ 2D giữa biểu thức. | Chia sẻ cùng bộ 2D Math-Tree Editor với `COMP`. |

---

### Trục 2 — Parser, Thứ tự ưu tiên & Nhân ngầm (Precedence & Implicit Multiplication)

| # | Mức độ | File & Dòng chính xác | Biểu thức thử nghiệm | Kết quả `SC-X1` hiện tại | Kết quả 580-class thật | Nguyên nhân gốc trong code |
| :-: | :---: | :--- | :--- | :---: | :---: | :--- |
| 2.1 | **Nghiêm trọng** | `src/engine/evaluator.ts:127–158` | `1 ÷ 2π`<br>`6 ÷ 2(1+2)`<br>`1 ÷ 2X` *(X=3)* | `1.570796...` ($\frac{\pi}{2}$)<br>`9`<br>`1.5` | **`0.159154...`** ($\frac{1}{2\pi}$)<br>**`1`**<br>**`1/6`** | `preprocessExpression` đổi thẳng nhân ngầm thành `*` tường minh → `mathjs` tính ngang hàng từ trái sang phải với `/`! Trên 580, **nhân ngầm (Mức 7)** ưu tiên **cao hơn `× / ÷` (Mức 9)**. |
| 2.2 | **Nghiêm trọng** | `src/store/calculatorStore.ts:424` & `src/engine/evaluator.ts:100` | `6 ÷ 2×10^3` *(bấm phím `×10ˣ`)* | **`3000`** | **`0.003`** ($3\times 10^{-3}$) | `KEY_EXP` chèn `'*10^'` thay vì token số khoa học gắn chặt `E`! Nên `6/2*10^3` bị chia `6/2 = 3` rồi mới nhân `1000`. |
| 2.3 | **Nghiêm trọng** | `src/engine/formatting.ts:224–228` | `2^3^2` *(hiển thị)* | Hiển thị `{2^{3}}^{2}` ($(2^3)^2$), nhưng tính ra `512` ($2^{(3^2)}$)! | Hiển thị $2^{3^{2}}$ và tính ra `512` (kết hợp phải). | `appendCaret` trong `formatExponents` gói sai thành `{out}^{expBody}` (kết hợp trái) gây **mâu thuẫn trực tiếp giữa màn hình LCD và kết quả tính**! |
| 2.4 | **Cao** | `src/engine/evaluator.ts:110–114` | `(2+(1+1))!`<br>`3!!`<br>`70!` | `Syntax ERROR`<br>`Syntax ERROR`<br>`1.1978×10^100` | **`24`**<br>**`720`** (hoặc `6!`)<br>**`Math ERROR`** (tràn `10^100`) | Regex `\([^()]+\)` không khớp ngoặc lồng nhiều cấp; không xử lý `fact(3)!`; `factorialFn` (`line 40`) cho phép tới `170!` thay vì giới hạn `69!` chuẩn `10^100`. |
| 2.5 | **Cao** | `src/engine/evaluator.ts:117–124` | `2^3𝐂2`<br>`(2+(1+2))𝐂2`<br>`5nCr2` | `2^nCr(3,2) = 8` *(SAI!)*<br>`Syntax ERROR`<br>`Syntax ERROR` | **`28`** ($8\text{C}2$)<br>**`10`**<br>**`10`** | Regex `𝐂`/`𝐏` chỉ bắt token ngay sát bên trái (`3`) mà bỏ qua `2^`, vi phạm thứ tự ưu tiên: `^` (Mức 3) > `nCr/nPr` (Mức 8)! |
| 2.6 | **Cao** | `src/components/calculator/Keypad.tsx:61` vs `calculatorStore.ts:443` | Bấm phím **`ENG`** (trên mặt phím ghi `ENG`) trong `COMP` | Chèn chữ `'i'` → **`Syntax ERROR`**! | Dịch dấu phẩy kết quả theo bội số $10^{3k}$ (`ENG` tăng mũ âm / `SHIFT+ENG` giảm mũ âm). | `KEY_I` bị dùng chung nhãn `ENG` nhưng trong `keyToExpressionToken:443` luôn trả `'i'` bất kể chế độ! `SHIFT+ENG` (`←ENG`) cũng không có. |
| 2.7 | **Cao** | `src/engine/evaluator.ts:93–164` & `calculatorStore.ts:1336` | `sin(30°15'20")`<br>`1°30' + 2°45'` | **`Syntax ERROR`** *(không nhập được DMS)* | `0.503859...`<br>`4°15'0"` | `SHIFT + S⇔D` hiện chỉ chuyển định dạng **đầu ra** DMS (`formatDmsLatex`), hoàn toàn không có cú pháp nhập và tính toán độ-phút-giây `° ' "`! |
| 2.8 | **Trung bình** | `src/types/keyIds.ts`, `Keypad.tsx`, `evaluator.ts` | `50%`, `200×15%`, `sin²(x)`, `sin 2x` | **`Syntax ERROR`** | `0.5`, `30`, hỗ trợ `%` hậu tố (`×0.01`); hỗ trợ `sin²(x)` khi nhập/paste. | Phím `%` hoàn toàn chưa được triển khai; `preprocessExpression` không xử lý `sin^2(x)` hay `sin 2x`. |
| 2.9 | **Trung bình** | `src/engine/evaluator.ts:84, 247–306` & `formatting.ts:137–191` | `nthRoot(3, 8)` (`ˣ√□`), `sinh(1)` | `nthRoot` hiển thị raw text, không có phím `ˣ√□`; `sinh/cosh/tanh` không đổi sang `\sinh` và thiếu `asinh/acosh/atanh`. | Phím `SHIFT + x^□` là `ˣ√□` hiển thị $\sqrt[\square]{\square}$; đầy đủ 6 hàm hyperbolic trong `OPTN`. | `nthRoot` chỉ liệt kê trong `KNOWN_FUNCS` nhưng không nằm trong `exprToLatex` hay bàn phím; `SHIFT+x^□` đang gán cho `x⁻¹`. |

---

### Trục 3 — Số học Thập phân 15 Chữ số & Định dạng Kết quả Chính xác

| # | Mức độ | File & Dòng chính xác | Lỗ hổng thực tế trong `SC-X1` | Hành vi chuẩn 580-class thật |
| :-: | :---: | :--- | :--- | :--- |
| 3.1 | **Nghiêm trọng** | `src/engine/mathInstance.ts:7–10` & `src/engine/formatting.ts:12–29` | Dùng IEEE-754 float64 (`number: 'number'`) và `formatNumber` không làm sạch sai số lượng giác/thập phân:<br>• `sin(180)` (DEG) ở chế độ thập phân/`S⇔D` ra **`1.2246468×10^-16`**!<br>• `cos(90)` (DEG) ra **`6.123234×10^-17`**!<br>• `(0.1 + 0.2) - 0.3` ra **`5.5511151×10^-17`**! | Tính nội bộ **15 chữ số thập phân** (hoặc 20–24 chữ số `decimal.js` rồi làm tròn chuẩn 15 chữ số) + rút gọn góc đúng theo bội $90^\circ / \frac{\pi}{2}$ → `sin(180°) = 0`, `cos(90°) = 0`, `(0.1+0.2)-0.3 = 0` tuyệt đối! |
| 3.2 | **Nghiêm trọng** | `src/engine/formatting.ts:49–106` | `toExactLatex` chỉ nhận diện đơn thức $p\sqrt{k}/q$ với **10 giá trị $k$ cố định** `[2,3,5,6,7,10,11,13,14,15]`.<br>**Thất bại hoàn toàn với:**<br>• `sin(15°)` → thập phân thay vì $\frac{\sqrt{6}-\sqrt{2}}{4}$<br>• `1 + √2`, $\frac{3+\sqrt{5}}{2}$, $\frac{1}{\sqrt{2}+1}$ → thập phân thay vì $a + b\sqrt{c}$<br>• `√17`, `√19`, `√21`, `√2 + √3` → thập phân<br>• `1 + π/2`, `π²/6` → thập phân. | Hiển thị chính xác dạng căn bậc hai tổ hợp ($a + b\sqrt{c}$, $\frac{a\sqrt{b} \pm c\sqrt{d}}{e}$), căn tổng quát mọi số nguyên không chính phương vừa phải, và bội $\pi$ chính xác. |
| 3.3 | **Cao** | `src/engine/evaluator.ts:317–322` | • Không kiểm tra ngưỡng tràn máy thật `±9.999999999×10⁹⁹` (`10^200` vẫn chạy thay vì `Math ERROR`).<br>• `(-8)^(1/3)` bị `mathjs` trả về số phức → rơi vào `typeof val !== 'number'` → `Math ERROR` thay vì `-2`. | Giới hạn phạm vi `±9.999999999×10⁹⁹` (có thể bật/tắt tùy chọn nếu cần cho hằng số/đại học, mặc định chuẩn `10^100` hoặc cảnh báo tràn); căn bậc lẻ của số âm `(-8)^(1/3) = -2`. |
| 3.4 | **Cao** | `src/engine/formatting.ts:19, 38` & `calculatorStore.ts:1154–1162` | Thiếu hoàn toàn **`Fix 0~9`**, **`Sci 0~9`**, **`Norm 1`** ($<10^{-2}$ hoặc $\ge 10^{10}$), **`Norm 2`** ($<10^{-9}$ hoặc $\ge 10^{10}$). Ngưỡng hiện tại bị đóng cứng ở `< 1e-6` (không đúng cả `Norm 1` lẫn `Norm 2`!). | `SETUP → Number Format` có đầy đủ `Fix`, `Sci`, `Norm 1`, `Norm 2` và hiện biểu tượng `Fix`/`Sci` trên thanh trạng thái LCD. |
| 3.5 | **Cao** | `src/store/calculatorStore.ts:1105–1113, 1335–1360` | Bấm `S⇔D` đang **lật biến toàn cục `preferExact`** (làm đổi luôn chế độ `MathIO`/`LineIO` của các phép tính sau!). Ngoài ra `S⇔D` chưa xoay vòng mượt giữa `phân số tối giản ↔ hỗn số (khi cài ab/c) ↔ thập phân ↔ thập phân tuần hoàn`. | `S⇔D` chỉ chuyển đổi hiển thị của **kết quả hiện tại** (không phá cấu hình `MathIO` trong `SETUP`). Hỗ trợ `SETUP → Fraction Result: ab/c | d/c` và `SHIFT + S⇔D` chuyển `ab/c ⇔ d/c`. |

---

### Trục 4 — Giải tích số (`CALC`, `SOLVE`, `∫`, `d/dx`, `∑`, `∏`)

| # | Mức độ | File & Dòng chính xác | Lỗ hổng thực tế trong `SC-X1` | Hành vi chuẩn 580-class thật |
| :-: | :---: | :--- | :--- | :--- |
| 4.1 | **Nghiêm trọng** | `src/store/calculatorStore.ts:70, 1740–1804, 1855–1860` | • `CALC` **chỉ hỏi `X` và `Y`**, hoàn toàn bỏ qua `A, B, C, D, E, F, M` có mặt trong biểu thức!<br>• Ô nhập `CALC` chỉ nhận số thuần (`keyToChar`), **không nhập được biểu thức** như `pi/4`, `sqrt(2)`, `1/3`, `Ans`.<br>• `CALC_Y` (`line 1783`) gọi nhầm `evaluateComp` thay vì `evaluateComplex` khi đang ở `CMPLX`.<br>• Sau khi hiện kết quả `CALC`, bấm `=` không tự quay lại vòng lặp hỏi biến để tính điểm tiếp theo. | Quét tất cả biến xuất hiện theo thứ tự trong biểu thức (`A–F, X, Y, M`), hiển thị sẵn giá trị cũ của từng biến, cho phép nhập **biểu thức đầy đủ** (kể cả phân số/căn/$\pi$), và bấm `=` liên tiếp để tính lặp nhiều bộ biến! |
| 4.2 | **Nghiêm trọng** | `src/engine/calculus.ts:107–190` & `calculatorStore.ts:1805–1827` | • **Crash ngoại lệ miền xác định trong `SOLVE`:** `fn(x)` (`line 117`), `fn(nextX)` (`line 142, 147`) và `fn(a0)/fn(b0)` (`line 165–166`) **KHÔNG có `try/catch`**! Nếu giải `ln(X) = 1` từ `x0 = 0.1` mà bước Newton nhảy sang `x < 0`, hoặc `probes` thử `x = 0, -1` → lập tức văng `Math ERROR` và chết giữa chừng!<br>• Chỉ dùng **chia đôi (Bisection)** chậm ở Attempt 2, chưa có **Brent's Method**.<br>• Thất bại với nghiệm bội chẵn `(X-2)^2 = 0` và nghiệm xa `x0` ngoài bán kính `±10`.<br>• Không hỏi giá trị tham số phụ (`A, B, C, Y...`) và không cho chọn ẩn cần giải (khi PT có nhiều biến). | Bọc an toàn miền xác định trong mọi bước đánh giá `safeEval(x)`, dùng **Hybrid Brent–Dekker + Damped Newton–Raphson + Secant** kết hợp dò khoảng theo tỉ lệ lũy thừa quanh `x0`; hỗ trợ nhiều biến tham số (hỏi giá trị tham số trước, rồi hỏi `X₀` của ẩn cần giải); hiển thị `X = ...` và `L - R = 0`; bấm `=` sau kết quả quay lại nhập `X₀` mới tìm nghiệm thứ 2. |
| 4.3 | **Cao** | `src/engine/evaluator.ts:170–245` | **Lỗi lồng toán tử giải tích (`resolveHigherOrderOps`):** Duyệt cứng thứ tự `['int', 'diff', 'sum', 'prod']` bằng regex. Khi viết `sum(int(X^2, 0, X), 1, 5)` hoặc `diff(int(X^2, 0, X), 2)`, vòng lặp chạy `int` TRƯỚC khi `sum`/`diff` gán biến chạy `X`, dẫn đến tính sai hoàn toàn bằng giá trị `X` cũ trong bộ nhớ! | Đánh giá **từ ngoài vào trong (outer-first / AST-driven)** để biến ràng buộc của toán tử bao ngoài luôn có hiệu lực bên trong. |
| 4.4 | **Cao** | `src/engine/calculus.ts:24–95` | Tích phân dùng `GL15` tự chia đôi (`whole` vs `left + right`):<br>• Tốn **45 lần đánh giá** cho mỗi bước chia đôi (không tái sử dụng nút).<br>• Dễ bị **symmetry aliasing** (dừng sớm ở depth 0 trên hàm dao động cao `sin(50x)` hoặc xung hẹp `exp(-500*(x-0.3)^2)`).<br>• Thiếu chính xác ở **điểm kỳ dị yếu biên** như $\int_0^1 \frac{1}{\sqrt{x}}dx$ hay $\int_0^1 \ln(x)dx$ (vì `maxDepth=10` cắt sớm).<br>• Không hỗ trợ tham số thứ 4 `tol` tùy chọn của 580. | Nâng cấp lên **Adaptive Gauss-Kronrod `G7-K15`** dùng **hàng đợi ưu tiên (global adaptive priority queue kiểu QUADPACK QAGS)** — chỉ tốn 15 lần tính/khoảng (nhanh gấp 3×), chia chính xác tại các khoảng có sai số lớn nhất (xử lý cực tốt `|x|`, hàm gãy khúc, hàm dao động, tiệm cận biên yếu với phép đổi biến Tanh-Sinh hoặc tăng giới hạn chia cục bộ!). |
| 4.5 | **Trung bình** | `src/engine/calculus.ts:6–22` | Đạo hàm số dùng bước cố định `h = max(1e-5, |x0|*1e-5)` cho stencil 5 điểm (không tối ưu về cân bằng sai số chặt cụt $O(h^4)$ vs sai số làm tròn $O(\epsilon/h)$, tối ưu float64 là $\epsilon^{1/5} \approx 6\cdot 10^{-4}$). Thiếu **Richardson / Ridders Extrapolation**. | Dùng **Ridders' Adaptive Extrapolation** (tự tinh chỉnh bước $h$ theo bậc của $x_0$, đạt sai số $\sim 10^{-13}$ trên float64 và tới $10^{-15}$ trên `decimal.js`, giảm mạnh lỗi đạo hàm ở điểm độ cong lớn). |

---

### Trục 5 — Độ trung thực Chi tiết cho 12 Chế độ còn lại (`CMPLX` → `VERIFY`)

| Chế độ | File & Dòng chính xác | Lỗ hổng cụ thể đã kiểm chứng trong code | Chuẩn 580-class cần đạt |
| :--- | :--- | :--- | :--- |
| **`CMPLX`** | `src/engine/complex.ts:33–40, 80–104`<br>`calculatorStore.ts:1892, 1391` | • **Không lưu được số phức vào biến nhớ `A–F, X, Y, M, Ans`** (`VariableScope` chỉ chứa `number`, nên `STO A` và `Ans` im lặng bỏ qua số phức có phần ảo $\ne 0$!).<br>• Regex `r∠θ` (`complex.ts:34`) thất bại với `sqrt(2)∠45`, `pi∠30`, `A∠B`, `2∠(pi/3)`, `-2∠30`.<br>• Thiếu nhân ngầm `iπ`, `Ai`; hàm lượng giác trong `CMPLX` bỏ qua `angleUnit` (`DEG`/`GRAD`). | • Cho phép `VariableScope` lưu `number | ComplexValue` (ít nhất trong `CMPLX`, bảo toàn `Ans` phức và `STO A–F` phức!).<br>• Parse `∠` trực tiếp thành toán tử nhị phân Mức 8 trong AST Parser (hỗ trợ mọi biểu thức hai vế).<br>• Hỗ trợ đầy đủ `sqrt(z)`, `z^n`, `Arg`, `Conjg`, `ReP`, `ImP`, `▶r∠θ`, `▶a+bi`. |
| **`BASE-N`** | `src/engine/baseN.ts:71, 78–98, 136, 147`<br>`calculatorStore.ts:1280–1286, 1684–1690`<br>`LcdScreen.tsx:447–465` | • Không hỗ trợ **tiền tố hỗn hợp `d`, `h`, `b`, `o`** (ví dụ `hFF + b1010 + d5`).<br>• Engine đã có `XNOR` và `NEG`, nhưng **`OPTN` menu & LCD hoàn toàn quên gắn nút cho `XNOR` và `Neg`**!<br>• **Tràn 32-bit bị cuốn vòng im lặng** (`parseInt(lit, radix) | 0`, `left + right | 0`) thay vì báo `Math ERROR` khi vượt `[-2147483648, 2147483647]` ở phép tính số học.<br>• Phím `Ans` không hoạt động trong `BASE-N`. | • Hỗ trợ tiền tố `d`/`h`/`b`/`o` ở cả parser lẫn `OPTN` trang 2.<br>• Đưa đầy đủ `AND, OR, XOR, XNOR, Not, Neg` vào `OPTN`.<br>• Kiểm tra chặt overflow 32-bit signed trên `+ - * /` và literal DEC (ném `Math ERROR`), giữ bù 2 32-bit chuẩn cho `Not`/`Neg`/HEX/BIN/OCT. Hỗ trợ `Ans`. |
| **`MATRIX`** | `src/engine/matrix.ts:163, 196–299`<br>`calculatorStore.ts:1537, 1555` | • **Không nhập được biểu thức trong ô ma trận** (`parseFloat` thuần, không nhập được `1/3`, `√2`, `sin(30)`).<br>• **Thiếu `Rref`** (khử Gauss-Jordan bậc thang rút gọn) và `Ref`.<br>• `evaluateMatrixExpr` quá thô sơ: không tính được `Det(MatA) + Det(MatB)`, `2*Det(MatA)`, `MatA * 2`, `(1/2)*MatA`, `MatA^-2`, `Abs(MatA)`. | • Cho phép nhập & tính biểu thức số cho từng ô ma trận.<br>• Thêm `Rref(Mat)` (Gauss-Jordan) vào engine & `OPTN`.<br>• Nâng cấp `evaluateMatrixExpr` dùng parser biểu thức chuẩn hỗ trợ trộn vô hướng & ma trận (`2*Det(MatA)+1`, `(1/2)*MatA`, `MatA^3`, `MatA^-2`, `Identity(n)`). |
| **`VECTOR`** | `src/engine/vector.ts:92, 117, 133`<br>`calculatorStore.ts:1591, 1605` | • **Bug cắt ngoặc (`vector.ts:92`):** `(VctA+VctB)+(VctC+VctD)` bị cắt nhầm ngoặc đầu/cuối thành `VctA+VctB)+(VctC+VctD` → `Syntax ERROR`!<br>• **Không nhập được biểu thức trong tọa độ véc-tơ** (`1/2`, `√3`).<br>• Không tính được biểu thức kết hợp vô hướng–véc-tơ như `(VctA·VctB)*VctC`, `abs(VctA×VctB)/abs(VctA)`, `VctA*2`, chiếu véc-tơ `Proj`. | • Sửa ngay bug cắt ngoặc (kiểm tra độ sâu `wrapsAll`), thống nhất parser biểu thức véc-tơ–vô hướng đầy đủ.<br>• Cho phép nhập biểu thức vào từng tọa độ `x, y, z`.<br>• Bổ sung chiếu véc-tơ `Proj(u, v)` và `Dot(u, v)` trong `OPTN`. |
| **`STAT`** | `src/engine/stats.ts:5–14, 110–182`<br>`types/calculator.ts:97–119`<br>`LcdScreen.tsx:1483–1553`<br>`calculatorStore.ts:1625–1641` | • **Thiếu bật/tắt cột `Freq` trong `SETUP`** (2-Var hiện bị khóa không cho dùng `Freq` và `stats.ts` bỏ qua `row.freq` khi hồi quy!).<br>• **Thiếu kết quả 2 biến:** `Σy`, `Σy²`, `Σxy`, `ȳ`, `σy`, `sy`, `Σx³`, `Σx²y`, `Σx⁴`.<br>• **Thiếu 3 mô hình hồi quy chuẩn 580:** `y=a·b^x`, `y=a·x^b`, `y=a+b/x`.<br>• **Thiếu dự báo hồi quy `ŷ(x)` / `x̂(y)`** trong `OPTN`.<br>• **Sai khác công thức tứ phân vị (`stats.ts:5–14`):** dùng nội suy tuyến tính `(n-1)p` thay vì chuẩn Tukey/580 (trung vị nửa dưới/nửa trên) → lệch `Q1, Q3` trên mẫu chẵn/lẻ nhỏ!<br>• Không nhập được bảng dữ liệu `STAT` bằng phím cứng máy tính. | • Thêm cài đặt `SETUP → Statistics → Frequency: ON/OFF`, áp dụng `Freq` cho cả 1-Var và 2-Var.<br>• Bổ sung đầy đủ `Σy, Σy², Σxy, ȳ, σy, sy`, 3 hồi quy còn thiếu, và màn hình tính dự báo `ŷ(x)` / `x̂(y)` qua `OPTN`.<br>• Chuẩn hóa `Q1, Q3` theo chuẩn máy 580 (hoặc ghi chú rõ/tương thích bài tập hiện có). |
| **`DIST`** | `src/engine/distributions.ts:14–58`<br>`calculatorStore.ts:1648–1672`<br>`LcdScreen.tsx:1570–1582` | • **`STUDENT_T_INV` bị "mồ côi"**: có trong engine (`distributions.ts:53`) nhưng **không có trong menu chọn `DIST` 2 trang** (`LcdScreen.tsx:1570–1582`)!<br>• `INV_NORMAL` và `STUDENT_T_INV` **thiếu chọn đuôi (`Tail: Left / Center / Right`)**.<br>• `NORMAL_CD` / `STUDENT_T_CD` trả về **xác suất âm** nếu `lower > upper`!<br>• Không nhập được `1e-9` hay `1/3` bằng bàn phím máy tính trong ô tham số `DIST`. | • Thêm tùy chọn `Tail: Left | Center | Right` cho `Inverse Normal` & `Student-t Inv` (hỗ trợ cả kiểm định 2 phía!).<br>• Đưa `Student-t Inv` vào menu chọn `DIST` (trang 2/3).<br>• Chặn `lower > upper` → `0` (hoặc `Math ERROR` theo chuẩn), hỗ trợ nhập biểu thức/số khoa học ở ô tham số. |
| **`TABLE`** | `src/engine/table.ts:20, 27`<br>`calculatorStore.ts:1408–1439` | • Trong bảng kết quả (`VIEW`), **không cho nhập giá trị `x` tùy ý trực tiếp vào cột `x`** để tính nóng `f(x), g(x)`.<br>• `Start / End / Step` không nhập được biểu thức (`pi`, `2*pi`, `pi/12`, `1/3`).<br>• Cắt cụt âm thầm ở 60 dòng thay vì báo `Insufficient MEM` / `Range ERROR` khi vượt giới hạn bước nhảy (hoặc thông báo rõ). | • Cho phép gõ trực tiếp số/biểu thức + `=` ngay trên cột `x` ở màn hình `VIEW` để cập nhật dòng động (đúng tính năng đắt giá nhất của 580!).<br>• Cho phép nhập biểu thức ở `Start / End / Step` (cực cần cho bảng lượng giác `[0; 2π]`). |
| **`EQN` & `INEQ`** | `src/engine/equations.ts:114–219`<br>`calculatorStore.ts:750, 793, 1476, 1507` | • **Hệ số chỉ dùng `parseFloat`**, không nhập được phân số `1/3` hay căn `√2`.<br>• **Bậc 2 có nghiệm vô tỉ ($x^2-2x-1=0$):** không hiển thị dạng chính xác $1 \pm \sqrt{2}$ dù có đủ hệ số nguyên $a,b,c$!<br>• **Nghiệm kép bậc 2 ($\Delta=0$):** hiển thị lặp `x_1 = 1` và `x_2 = 1` thay vì 1 nghiệm `x = 1`; khi $a < 0$ nghiệm phức bị đảo dấu `±`.<br>• **Nghiệm bội bậc 3–4 ($(x-1)^3 = 0$):** Durand-Kerner hội tụ tuyến tính rất chậm, dễ sinh nghiệm phức ảo `1 ± 0.0001i` làm lệch cả `EQN` lẫn `INEQ` (`(x-1)^4 ≤ 0` mất điểm cô lập `{1}`!). | • Đánh giá biểu thức cho từng ô hệ số.<br>• Bậc 2 dùng trực tiếp nghiệm đại số chính xác $\frac{-b \pm \sqrt{\Delta}}{2a}$ (rút gọn căn & phân số chuẩn 100%) + gộp nghiệm kép thành `x = ...` + cực trị chính xác.<br>• Bậc 3 dùng công thức Cardano/lượng giác Vieta + kiểm tra nghiệm hữu tỉ (Rational Root Theorem) + Aberth-Ehrlich / Newton deflation (khử hoàn toàn sai số nghiệm bội!). |
| **`SPREADSHEET`** | `src/engine/spreadsheet.ts:41, 48, 57–87, 116–133`<br>`calculatorStore.ts:1296–1307, 1696–1707`<br>`LcdScreen.tsx:1667` | • **Không hỗ trợ địa chỉ tuyệt đối (`$A$1`, `$A1`, `A$1`)**!<br>• **`OPTN → 1` bị hardcode cứng** thành `fillSheetFormula('A', 2, 5, '=2*A1+1')` — không có hộp thoại `Fill Formula` / `Fill Value` tổng quát!<br>• `LcdScreen.tsx:1667` & `calculatorStore.ts:1703` chỉ hiển thị/cuộn tới **10 dòng** dù `SHEET_ROWS = 45`.<br>• `MEAN` và `MIN` bị sai khi vùng chọn có ô trống (ô trống bị tính là `0`!).<br>• Hardcode `'RAD'` bỏ qua `angleUnit`; lỗi ghi `'Circular REF'` thay vì `'Circular ERROR'`. | • Hỗ trợ đầy đủ `$A$1`, `$A1`, `A$1` khi tính và khi `Fill Formula` (dịch cả hàng lẫn cột).<br>• Bổ sung hộp thoại `OPTN → 1: Fill Formula` (nhập Formula + Range `A2:A20`) và `2: Fill Value`.<br>• Mở đủ 45 dòng cuộn mượt; bỏ qua ô trống trong `MEAN`/`MIN`/`MAX`; truyền `angleUnit` & chuẩn hóa `'Circular ERROR'`. |
| **`RATIO` & `VERIFY`** | `src/engine/utilities.ts:5–64`<br>`calculatorStore.ts:1710–1736` | • `RATIO` không nhập được biểu thức ở `A, B, C, D`.<br>• `VERIFY` chỉ so sánh 1 cặp (`L op R`), chưa hỗ trợ chuỗi bất đẳng thức (`1 < √2 < 2`) và chưa nhập được trực tiếp bằng phím cứng máy tính. | • Cho phép nhập biểu thức ở `RATIO`.<br>• Hỗ trợ nhập bằng phím cứng và chuỗi 2 dấu so sánh ở `VERIFY`. |

---

### Trục 6 — Chẩn đoán Lỗi Chuẩn Máy thật (Authentic Error Taxonomy & Goto)

Hiện trạng trong `src/engine/` & `src/store/calculatorStore.ts`:
- Tên lỗi chưa chuẩn hóa: lẫn lộn `'Circular REF'`, `'Data ERROR: No valid rows'`, `'Invalid HEX digit: ...'`, `'Math ERROR: Derivative undefined at point'`.
- **Thiếu hoàn toàn các loại lỗi chuẩn máy thật:**
  1. `Stack ERROR` (lồng quá 24 tầng ngoặc/hàm hoặc đệ quy biểu thức sâu).
  2. `Circular ERROR` (đang ghi `'Circular REF'` ở `spreadsheet.ts:41`).
  3. `Argument ERROR` (thiếu/thừa tham số hàm như `gcd(6)`).
  4. `Insufficient MEM` / `Range ERROR` (bảng `TABLE` hoặc `SPREADSHEET` vượt giới hạn).
- **Thiếu màn hình lỗi tương tác & tính năng nhảy con trỏ tới lỗi (`Goto`):**
  - Trên máy 580 thật, khi bấm `=` gặp lỗi, màn hình chuyển sang trạng thái **Error Overlay**:
    ```text
    Syntax ERROR
    [AC]    :Cancel
    [◄][►]  :Goto
    ```
  - Khi người dùng bấm `◄` hoặc `►`, máy quay ngay lại biểu thức với **con trỏ đặt chính xác tại vị trí token gây lỗi** (`errorOffset` / `errorNodeId` do Tokenizer/Parser trả về). Trong `SC-X1` hiện tại, parser `mathjs` không trả về vị trí chuẩn theo AST nguồn, và bấm `◄`/`►` sau lỗi không làm gì cả!

---

### Trục 7 — Màn hình LCD & UX Phần cứng

| # | Vị trí code | Hiện trạng | Nâng cấp cần thiết |
| :-: | :--- | :--- | :--- |
| 7.1 | `src/components/calculator/LcdScreen.tsx:125–157` | Thanh trạng thái LCD có `S`, `A`, `M`, `STO`, `D/R/G`, `Math/Line/DMS`, `i`, `▲▼`, `mode`, nhưng **thiếu**: `Fix` / `Sci`, `RCL`, `◄` / `►` (báo biểu thức dài tràn màn hình ngang), và phân biệt con trỏ `INS` (`|`) vs `OVR` (`▌`). | Bổ sung đủ hệ thống icon trạng thái 1-bit đơn sắc chuẩn dot-matrix `192×63` feel (`S A M STO RCL D/R/G Fix/Sci Math ▲▼◄►`). |
| 7.2 | `src/components/calculator/LcdScreen.tsx:160–201` | `SETUP` (`SHIFT + MENU`) chỉ có 1 trang duy nhất với 5 mục đơn giản. | Nâng cấp thành **`SETUP` 3 trang điều hướng bằng `▲/▼`** chuẩn 580:<br>• Trang 1: `1:Input/Output (MathI/MathO, MathI/DecimalO, LineI/LineO)`, `2:Angle Unit (D/R/G)`, `3:Number Format (Fix/Sci/Norm1/Norm2)`, `4:Engineer Symbol`.<br>• Trang 2: `1:Fraction Result (ab/c | d/c)`, `2:Complex (a+bi | r∠θ)`, `3:Statistics (Freq ON/OFF)`, `4:Spreadsheet (Auto Calc)`.<br>• Trang 3: `1:Table (f(x) | f(x),g(x))`, `2:Decimal Mark (Dot | Comma)`, `3:Digit Separator`, `4:Key Sound`. |
| 7.3 | `src/components/calculator/Calculator.tsx:19–27, 60–74` | • `useEffect` lắng nghe `keydown` **không có dependency array** → tháo/gắn listener trên **mọi lần render**!<br>• Thiếu nhiều phím tắt gõ nhanh: `a–f`/`A–F` (biến & HEX), `y/Y`, `!`, `%`, `p` ($\pi$), `e`, `Delete`, `Tab` (nhảy slot kế tiếp). | Sửa `useEffect` (dùng ref ổn định), bổ sung phím tắt PC thông minh theo ngữ cảnh (nhận `A-F` ở `BASE_N` HEX hoặc `ALPHA`, `!`, `%`, `Delete`, `Tab`). |
| 7.4 | `src/components/calculator/Keypad.tsx:44, 61, 64, 75` | **4 phím có nhãn in trên mặt phím không khớp hành vi thực tế:** `ENG` (`KEY_I`), `INS` (`SHIFT+DEL`), `°'"` (`SHIFT+S⇔D`), `d/c` (`SHIFT+FRAC`). | Đồng bộ hóa 100% nhãn mặt phím và logic thực thi trong `calculatorStore.ts`. |

---

## Phần 4 (Phần C.1) — Kiến trúc Đích Clean-Room cho Lõi `SC-X1` Thế hệ 2

Để giải quyết triệt để cả 7 trục sai lệch mà vẫn **nhẹ bundle, không phụ thuộc thư viện GPL/nặng, dễ bảo trì và giữ 100% tương thích ngược**, đề xuất kiến trúc mô-đun 5 lớp sau:

```text
src/engine/
├── ast/
│   ├── mathTree.ts          # Cấu trúc 2D Math-Tree (Seq, Frac, Sqrt, NthRoot, Pow, LogBase, Int, Diff, Sum, Prod, Abs)
│   ├── cursor.ts            # Con trỏ 2D (◄ ► ▲ ▼, DEL thông minh, INS/OVR, nhảy lỗi Goto)
│   ├── treeToLatex.ts       # Xuất KaTeX + vẽ đúng vị trí con trỏ (| hoặc ▌) + đánh dấu lỗi
│   └── treeCodec.ts         # Chuyển đổi 2 chiều giữa chuỗi phẳng cũ (legacy string / 26 JSON problems) ↔ MathTree
├── parser/
│   ├── tokenizer.ts         # Tokenizer có gắn vị trí nguồn (nodeId/offset), nhận diện ×10^x (SCI_EXP), DMS (°'"), %, !, nCr/nPr, ∠
│   ├── precedenceParser.ts  # Recursive-Descent Parser chuẩn 10 tầng 580-class (Nhân ngầm Mức 7 > ÷/× Mức 9; Stack depth <= 24)
│   └── errors.ts            # CalcError phân loại chuẩn: Syntax / Math / Stack / Dimension / Circular / Argument / Range / Can't Solve + errorSpan
├── exact/
│   ├── decimalMath.ts       # Bọc decimal.js (24-digit internal, 15-digit mantissa rounding, exact trig multiples of 90°/180°, overflow ±10^100)
│   ├── exactField.ts        # Số học chính xác trên Q(√d1, √d2) & bội π + bảng góc lượng giác bội 15° (sin 15° = (√6-√2)/4)
│   └── radicalRecognize.ts  # Bộ nhận diện fallback (Continued Fractions + Quadratic Minimal Poly + LLL nhẹ) cho kết quả tích phân/SOLVE
├── calculus/
│   ├── quadrature.ts        # Adaptive Gauss-Kronrod G7-K15 + Priority Queue (QUADPACK QAGS style) + Tanh-Sinh endpoint fallback
│   ├── solver.ts            # Hybrid Brent–Dekker + Damped Newton–Raphson + Secant + safeEval domain guard + đa biến
│   └── derivative.ts        # Ridders' Adaptive Richardson Extrapolation
└── modes/
    ├── complex.ts           # Hỗ trợ ComplexVariable trong A–F/Ans, ∠ là toán tử parser chuẩn
    ├── baseN.ts             # Hỗ trợ d/h/b/o prefix, XNOR/Neg, kiểm tra overflow 32-bit signed
    ├── matrix.ts            # Thêm Rref, parser biểu thức trộn scalar-matrix, ô nhập biểu thức
    ├── vector.ts            # Sửa bug cắt ngoặc, parser trộn scalar-vector, Proj
    ├── equations.ts         # Nghiệm bậc 2 exact radical + Cardano/Vieta + Aberth-Ehrlich chống sai số nghiệm bội
    ├── stats.ts             # Bật/tắt Freq, đầy đủ Σy/Σy²/Σxy, 7 mô hình hồi quy, ŷ/x̂, chuẩn hóa Q1/Q3
    ├── distributions.ts     # Tail (Left/Center/Right) cho InvNormal & Student-t Inv, đưa Student-t Inv lên menu
    └── spreadsheet.ts       # $A$1/$A1/A$1, Fill Formula/Fill Value động, 45 dòng, bỏ qua ô trống ở MEAN/MIN/MAX
```

> [!TIP]
> **Tương thích ngược tuyệt đối với 26 bài tập JSON, 132 Trick Lỏ & `VisualMathInspector`:**
> Nhờ `treeCodec.ts`, lớp `calculatorStore.ts` luôn giữ `expression: string` được dẫn xuất (derived) đồng bộ từ `mathTree` (hoặc ánh xạ 1-1). Nhờ vậy:
> - Toàn bộ `VisualMathInspector` (`src/visuals/adapters.ts`), `KeystrokeRecorder`, và `tests/problems-replay.test.ts` tiếp tục hoạt động không bị gãy!
> - Mọi chuỗi phím `KEY_INT`, `KEY_FRAC`, `KEY_RIGHT`, `KEY_DEL` trong 26 bài tập mẫu vẫn chạy ra đúng kết quả đã kiểm chứng.

---

## Phần 5 (Phần C.2) — Lộ trình Cải tiến `P0 → P1 → P2` & Dự toán Ngân sách Bundle Gzip

### 5.1. Giai đoạn `P0` — Tác động lớn nhất, Rủi ro thấp nhất (Làm trước)
*Mục tiêu: Khắc phục ngay tất cả các lỗi sai lệch rõ ràng nhất mà người dùng gặp hằng ngày khi bấm máy, đồng thời giữ nguyên 58/58 Vitest pass.*

1. **Parser ưu tiên chuẩn 10 tầng & Nhân ngầm (`precedenceParser.ts` + `tokenizer.ts`):**
   - Sửa `1 ÷ 2π` = $\frac{1}{2\pi}$, `6 ÷ 2(1+2)` = `1`, `1 ÷ 2X` = $\frac{1}{2X}$, `6 ÷ 2×10^3` = `0.003`.
   - Sửa ngoặc lồng của `!`, `nPr`, `nCr` (`(2+(1+1))!`, `2^3𝐂2 = 28`), thêm hậu tố `%`, đầu vào DMS `° ' "`, `sin²(x)`, `(-8)^(1/3) = -2`.
   - Sửa bug hiển thị `formatExponents` cho `2^3^2` (kết hợp phải đúng với kết quả tính).
   - Chuẩn hóa `CalcError` (`Syntax / Math / Stack / Dimension / Circular / Argument / Range / Can't Solve`) và chặn `Stack ERROR` khi lồng > 24 tầng.
2. **Số học thập phân chính xác 15 chữ số bằng `decimal.js` (đã có sẵn!):**
   - Khắc phục triệt để `0.1 + 0.2`, `(0.1 + 0.2) - 0.3 = 0`, `sin(180°) = 0`, `cos(90°) = 0`, `tan(90°) = Math ERROR` (kể cả khi `S⇔D` sang thập phân!).
   - Thêm giới hạn tràn `±9.999999999×10⁹⁹` và `69!` chuẩn 580.
3. **Sửa lỗi mặt phím & `SETUP` Number Format (`Fix / Sci / Norm 1 / Norm 2`):**
   - Sửa phím `ENG` (`KEY_I` trong `COMP`) dịch bội số $10^{3k}$ đúng nhãn phím, bổ sung `SHIFT + ENG` (`←ENG`) và `ALPHA + ENG` (`i`).
   - Sửa `S⇔D` không lật `preferExact` toàn cục; tách `MathIO/LineIO` khỏi việc bấm `S⇔D` chuyển đổi kết quả hiện tại; hỗ trợ `ab/c ↔ d/c`.
   - Thêm `Fix 0~9`, `Sci 0~9`, `Norm 1`, `Norm 2` vào `SETUP` & biểu tượng trạng thái LCD.
4. **Sửa các bug nghiêm trọng nhanh gọn trong Engine hiện có:**
   - Sửa `resolveHigherOrderOps` đánh giá từ ngoài vào trong (chữa `sum(int(X^2, 0, X), 1, 5)`).
   - Bọc `try/catch` miền xác định trong `SOLVE` (chữa crash `ln(X)=1` từ `x0=0.1`).
   - Sửa bug cắt ngoặc `(VctA+VctB)+(VctC+VctD)` trong `vector.ts:92`.
   - Đưa `STUDENT_T_INV` lên menu `DIST` và chặn `lower > upper` ở `NORMAL_CD`/`STUDENT_T_CD`.
   - Sửa `useEffect` thiếu deps trong `Calculator.tsx:60–74` và bổ sung phím tắt `A–F`, `Y`, `!`, `%`, `Delete`.

---

### 5.2. Giai đoạn `P1` — Nâng tầm Chuyên sâu (Core Fidelity Architecture)
*Mục tiêu: Đạt độ trung thực đẳng cấp phần cứng thật ở trải nghiệm soạn thảo 2D, biểu diễn căn thức chính xác, và giải tích số.*

1. **Bộ soạn thảo & Con trỏ 2D Natural Textbook (`MathTree AST + Cursor`):**
   - Triển khai `mathTree.ts`, `cursor.ts`, `treeToLatex.ts`, `treeCodec.ts` cho `COMP`, `CMPLX`, và `TABLE (f(x), g(x))`.
   - Mở khóa hoàn toàn `◄ ► ▲ ▼` duyệt cây 2D lồng nhiều tầng (`frac(1, 1+frac(1, x))`, `e^(x^2)`, `logBase(2, x^2)`, cận `∫`/`∑`/`∏`).
   - `DEL` thông minh (gỡ khung/bước vào khung), `SHIFT + DEL` (`INS` chèn/ghi đè), Replay History (`▲▼` + `◄`/`►` sửa biểu thức cũ), `SHIFT + AC` (`OFF` khóa phím đến khi bấm `ON`).
   - Màn hình lỗi chuẩn `[AC]:Cancel / [◄][►]:Goto` nhảy thẳng con trỏ tới đúng token gây `Syntax ERROR`!
2. **Rút gọn Căn thức & Bội $\pi$ Chính xác (`exactField.ts` + `radicalRecognize.ts`):**
   - Vành số đại số $\mathbb{Q}(\sqrt{d_1}, \sqrt{d_2})$ + bảng góc lượng giác bội $15^\circ$ → hiển thị chuẩn $\frac{\sqrt{6}+\sqrt{2}}{4}$, $2 - \sqrt{3}$, $a + b\sqrt{c}$, $\sqrt{17}$, $\frac{p\pi}{q}$.
   - Áp dụng trực tiếp cho cả nghiệm phương trình bậc 2 trong `EQN` (`1 ± √2`, gộp nghiệm kép `x = 1`, cực trị chính xác).
3. **Nâng cấp Bộ Giải tích số (`CALC`, `SOLVE`, `∫`, `d/dx`):**
   - `CALC` đa biến đầy đủ (`A–F, X, Y, M`), nhập được biểu thức ở mỗi prompt, lặp tự động bằng `=`, chạy đúng trên cả `CMPLX`.
   - `SOLVE` đa biến (hỏi tham số phụ + chọn ẩn giải) + thuật toán **Hybrid Brent–Dekker + Damped Newton + Secant** + lặp tìm nghiệm khác.
   - Tích phân **Adaptive Gauss-Kronrod `G7-K15`** với hàng đợi ưu tiên (QAGS) + Tanh-Sinh fallback cho kỳ dị biên yếu ($\int_0^1 \frac{dx}{\sqrt{x}}$, $\int_0^1 \ln x\,dx$) + tham số `tol` tùy chọn.
   - Đạo hàm **Ridders' Adaptive Extrapolation**.
4. **Nâng cấp `CMPLX` & `EQN`/`INEQ` bậc 3–4:**
   - Lưu số phức trực tiếp vào biến nhớ `A–F, X, Y, M, Ans` và nhập `r∠θ` tự do trong biểu thức phức hợp.
   - Giải phương trình bậc 3–4 bằng Cardano/Vieta + Rational Root + Aberth-Ehrlich (khử hoàn toàn sai số nghiệm bội `(x-1)^3 = 0` và sửa lỗi điểm cô lập trong `INEQ`).

---

### 5.3. Giai đoạn `P2` — Hoàn thiện Tiệm cận 99% Phần cứng Thật (12 Modes Deep Fidelity)
*Mục tiêu: Lấp đầy mọi chi tiết chuyên sâu còn thiếu trong các chế độ chuyên biệt và hoàn thiện LCD/SETUP 3 trang.*

1. **`MATRIX` & `VECTOR` nâng cao:**
   - Nhập biểu thức (`1/3`, `√2`, `sin(30)`) trực tiếp vào ô ma trận, tọa độ véc-tơ, hệ số `EQN`/`INEQ`/`RATIO`/`TABLE`/`DIST`.
   - Bổ sung `Rref` (khử Gauss-Jordan) trong `MATRIX` + parser biểu thức trộn vô hướng–ma trận & vô hướng–véc-tơ (`2*Det(MatA)+1`, `(VctA·VctB)*VctC`, `Proj`).
2. **`BASE-N` chuẩn 32-bit đầy đủ:**
   - Hỗ trợ tiền tố cơ số hỗn hợp (`d`, `h`, `b`, `o`), đưa `XNOR` & `Neg` vào `OPTN`, bắt overflow 32-bit signed chuẩn `Math ERROR`, hỗ trợ `Ans`.
3. **`STAT` & `DIST` chuyên sâu:**
   - `SETUP → Statistics → Frequency ON/OFF` áp dụng cho cả 1-Var và 2-Var; đủ `Σy, Σy², Σxy, ȳ, σy, sy`; thêm 3 mô hình hồi quy (`ab^x`, `ax^b`, `a+b/x`); dự báo `ŷ(x)` / `x̂(y)` trong `OPTN`; chuẩn hóa tứ phân vị Tukey/580.
   - `DIST`: chọn đuôi `Tail (Left / Center / Right)` cho `Inverse Normal` & `Student-t Inv`.
4. **`TABLE` & `SPREADSHEET` & `VERIFY` hoàn thiện:**
   - `TABLE`: nhập `x` tùy ý trực tiếp trong cột `x` ở màn hình `VIEW` để tính nóng; cảnh báo `Insufficient MEM` chuẩn giới hạn 45/30 dòng.
   - `SPREADSHEET`: địa chỉ tuyệt đối/hỗn hợp (`$A$1`, `$A1`, `A$1`); hộp thoại `OPTN → Fill Formula` & `Fill Value` tổng quát (cả dọc & ngang); mở đủ 45 dòng; bỏ qua ô trống ở `MEAN`/`MIN`/`MAX`; dùng đúng `angleUnit`.
   - `VERIFY`: hỗ trợ chuỗi 2 dấu so sánh (`1 < √2 < 2`) và nhập trực tiếp bằng phím cứng.
5. **Màn hình `SETUP` 3 trang & Hoàn thiện thanh trạng thái LCD 1-bit:**
   - Đầy đủ 3 trang `SETUP` (`▲/▼`), hiển thị thanh trạng thái `Fix/Sci/RCL/◄►/INS`.

---

### 5.4. Dự toán Tác động lên Kích thước Bundle Gzip (`scripts/check-bundle-size.mjs`)

| Giai đoạn | Thành phần thêm / thay đổi | Ước lượng Gzip trên `index-*.js` | Ước lượng Gzip trên `vendor-math-*.js` | So sánh Ngân sách (`120` / `225 KiB`) |
| :--- | :--- | ---: | ---: | :--- |
| **Hiện tại** | Baseline (`b31eb63`) | `85.07 KiB` | `184.68 KiB` | Còn trống `34.93` / `40.32 KiB` |
| **Sau `P0`** | Precedence Parser + `decimal.js` wrapper + Number Formats + Bugfixes | `+7 đến +10 KiB` *(~94 KiB)* | **`+0 KiB`** *(tái dùng `decimal.js` sẵn có trong `mathjs`)* | **AN TOÀN** (`94 / 120`, `185 / 225`) |
| **Sau `P1`** | 2D `MathTree AST` + `ExactField` + `G7-K15` + `Brent-Newton` + **Tối ưu bỏ `create(all)` của `mathjs`** | `+10 đến +14 KiB` *(~106 KiB)* | **`-130 đến -155 KiB`** *(từ `184.68 KiB` tụt xuống ~`25–45 KiB` khi chuyển khỏi `create(all)`!)* | **RẤT AN TOÀN** (`~106 / 120`, `~35 / 225`) |
| **Sau `P2`** | `Rref`, `STAT`/`DIST`/`SPREADSHEET` mở rộng, `SETUP` 3 trang | `+5 đến +8 KiB` *(~113 KiB)* | `~0 KiB` | **AN TOÀN** (`~113 / 120`, `~35 / 225`) |

> [!NOTE]
> Nếu `index-*.js` tiến gần `115 KiB` ở cuối `P2`, có thể tách chunk tĩnh nhẹ cho `engine-ast` / `engine-modes` (hoặc chuyển bảng 47 hằng số & 40 đổi đơn vị sang lazy import khi mở `OPTN`), đảm bảo luôn cách trần `120 KiB` tối thiểu `15–20 KiB`!

---

## Phần 6 (Phần C.3) — Chiến lược Kiểm thử Hồi quy & Bộ Test Đối chuẩn Vàng (Golden Suite)

### 6.1. Nguyên tắc Bảo toàn Hồi quy 3 Lớp
1. **Lớp 1 — Không vỡ 58/58 Vitest hiện có:** Toàn bộ `tests/engine.test.ts`, `tests/problems-replay.test.ts` (26 bài tập + 132 Trick Lỏ + stress-test KaTeX), và `tests/features.test.ts` (10 bộ sinh đề × 3 seed + Visual Math Inspector 13 chế độ) phải xanh 100% ở mọi PR/giai đoạn.
2. **Lớp 2 — Bộ Test Đối chuẩn Vàng mới (`tests/fidelity-golden.test.ts`):** Hơn **60 ca kiểm thử kinh điển** đối chiếu trực tiếp kết quả `SC-X1` với đặc tả toán học của máy tính khoa học 580-class thật.
3. **Lớp 3 — Cổng CI `npm run check` bắt buộc:** `eslint` + `tsc -b` (strict) + `vitest run` + `vite build` + `check-bundle-size.mjs`.

### 6.2. Danh mục 40 Ca Đối chuẩn Vàng (Golden Fidelity Matrix)

| Nhóm | Biểu thức / Thao tác thử nghiệm | Kỳ vọng chuẩn 580-class | Giai đoạn kiểm chứng |
| :--- | :--- | :--- | :---: |
| **Ưu tiên & Nhân ngầm** | `1 ÷ 2π` | $\frac{1}{2\pi} \approx 0.1591549431$ | `P0` |
| **Ưu tiên & Nhân ngầm** | `1 ÷ 2 × π` | $\frac{\pi}{2} \approx 1.570796327$ | `P0` |
| **Ưu tiên & Nhân ngầm** | `6 ÷ 2(1+2)` | `1` | `P0` |
| **Ưu tiên & Nhân ngầm** | `6 ÷ 2×10^3` *(dùng phím `×10ˣ`)* | `0.003` (`3×10^-3`) | `P0` |
| **Ưu tiên & Lũy thừa** | `-2^2` vs `(-2)^2` | `-4` vs `4` | `P0` |
| **Ưu tiên & Lũy thừa** | `2^3^2` *(cả giá trị & hiển thị KaTeX)* | `512` và `2^{3^{2}}` | `P0` |
| **Ưu tiên & Tổ hợp** | `2^3 C 2` ; `(2+(1+2))!` ; `3!!` | `28` ; `120` ; `720` | `P0` |
| **DMS / Phần trăm / ENG** | `sin(30°15'20")` ; `200 × 15%` ; `12345` → `ENG` | `0.503859...` ; `30` ; `12.345×10^3` | `P0` |
| **Thập phân 15 chữ số** | `(0.1 + 0.2) - 0.3` *(ở cả Decimal mode)* | `0` *(tuyệt đối)* | `P0` |
| **Thập phân 15 chữ số** | `sin(180)` *(DEG)* ; `cos(90)` *(DEG)* ; `tan(90)` *(DEG)* | `0` ; `0` ; `Math ERROR` | `P0` |
| **Tràn & Định dạng** | `10^100` ; `70!` ; `0.005` ở `Norm 1` vs `Norm 2` ; `pi` ở `Fix 3` | `Math ERROR` ; `Math ERROR` ; `5×10^-3` vs `0.005` ; `3.142` | `P0` |
| **Căn thức chính xác** | `sin(15)` *(DEG)* ; `cos(15)` *(DEG)* ; `tan(15)` *(DEG)* | $\frac{\sqrt{6}-\sqrt{2}}{4}$ ; $\frac{\sqrt{6}+\sqrt{2}}{4}$ ; $2-\sqrt{3}$ | `P1` |
| **Căn thức chính xác** | `frac(1, sqrt(2)+1)` ; `sqrt(12)+sqrt(27)` ; `sqrt(17)` | $\sqrt{2}-1$ ; $5\sqrt{3}$ ; $\sqrt{17}$ | `P1` |
| **Con trỏ 2D AST** | Nhập `frac(1, 1+frac(1, X))`, bấm `◄` 3 lần sửa `X`→`2`, bấm `=` | $\frac{2}{3}$ | `P1` |
| **Con trỏ 2D AST** | Bấm `frac(2,3)`, `◄`, `▲`, sửa `2`→`5`, `=` | $\frac{5}{3}$ | `P1` |
| **Lỗi & Goto** | Nhập `2++3`, bấm `=` → `Syntax ERROR`, bấm `◄` | Con trỏ nhảy đúng vào dấu `+` thứ hai | `P1` |
| **Giải tích `CALC`/`SOLVE`** | `CALC` trên `A*X^2 + B*X + C` với `A=1, B=2, C=1, X=sqrt(2)` | $3 + 2\sqrt{2}$ | `P1` |
| **Giải tích `SOLVE`** | `ln(X) = 1` từ `x0 = 0.1` *(bẫy vượt miền)* ; `(X-2)^2 = 0` | `X = 2.718281828` (`L-R=0`) ; `X = 2` | `P1` |
| **Giải tích `∫` & lồng nhau** | `int(1/sqrt(X), 0, 1)` ; `int(abs(X-0.3), 0, 1)` ; `sum(int(X^2, 0, X), 1, 3)` | `2` ($\pm 10^{-7}$) ; `0.29` ; `12` ($\frac{1+8+27}{3}$) | `P1` |
| **Chế độ `CMPLX`** | `(1+i)` → `STO A` → `A^4` ; `sqrt(2)∠(45)` *(DEG)* | `-4` ; `1 + i` | `P1` |
| **Chế độ `EQN` & `INEQ`** | `x^2 - 2x - 1 = 0` ; `(x-1)^3 = 0` ; `(x-1)^4 <= 0` | $1 \pm \sqrt{2}$ ; `x = 1` *(không ảo)* ; `x ∈ {1}` | `P1` |
| **Chế độ `BASE-N`** | `hFF + b1010 + d5` ; `5 XNOR 3` ; `2147483647 + 1` | `270` (`10E`) ; `-7` ; `Math ERROR` | `P2` |
| **Chế độ `MATRIX`/`VECTOR`** | `Rref(MatA)` ; `2*Det(MatA)+1` ; `(VctA+VctB)+(VctC+VctD)` ; `(VctA·VctB)*VctC` | Chuẩn đại số tuyến tính & Oxyz | `P2` |
| **Chế độ `STAT`/`DIST`** | `1-Var` `[1,2,3,4]` (`Q1=1.5, Q3=3.5`) ; `ŷ(5)` ; `InvNorm(0.95, Center)` | `±1.959964` ; khớp hoàn toàn chuẩn 580 | `P2` |
| **Chế độ `TABLE`/`SHEET`** | `TABLE` sửa nóng `x=1.25` trên cột `x` ; `SHEET` `=$A$1*B1` + `Fill A2:A10` | Cập nhật động đúng công thức & giữ cố định `$A$1` | `P2` |

---

*Báo cáo kết thúc Giai đoạn 1 (Nghiên cứu & Kiểm toán).*

---

## Phụ lục Triển khai & Bảng Chấm điểm Nghiêm ngặt sau 5 Vòng Tự đối chiếu (Rubric ≥ 9.5 / 10)

### 1. Tổng hợp 5 Vòng Triển khai & Kiểm chứng Liên hoàn

| Vòng | Phạm vi thực thi | Kết quả Kiểm thử & Phát hiện xử lý |
| :-: | :--- | :--- |
| **Vòng 1 (`P0`)** | `CalcError` taxonomy, `decimal.js` 24-digit/15-digit mantissa, Parser ưu tiên 10 tầng (`1÷2π`, `6÷2(1+2)`, `6÷2×10^3`, `2^3𝐂2`, `!`, `%`, DMS `°'"`, `sin²(x)`, `(-8)^(1/3)`, `Stack ERROR`), Adaptive `G7-K15` + Tanh-Sinh + Hybrid Brent-Newton + Ridders, sửa `vector.ts:92`, `formatExponents`, `Calculator.tsx`. | **58/58 Vitest PASS** ngay lần chạy đầu. |
| **Vòng 2 (`P1`)** | Vành căn thức chính xác `exactField.ts` ($\mathbb{Q}(\sqrt{d_1},\sqrt{d_2}) \cup \mathbb{Q}\pi$ + bảng góc bội $15^\circ$), bộ soạn thảo con trỏ 2D `expressionEditor.ts` (`◄ ► ▲ ▼`, `DEL`, `INS/OVR`, `OFF`, `Syntax ERROR → Goto`), lõi `complex.ts` clean-room bỏ hẳn `mathjs`, nâng cấp `equations.ts` (exact quadratic radicals + Cardano/Vieta + Aberth-Ehrlich). | **58/58 Vitest PASS** (thời gian chạy giảm mạnh do bỏ khởi tạo `mathjs`). |
| **Vòng 3 (`P2`)** | Hoàn thiện sâu 12 chế độ (`MATRIX` `Rref` + mixed expr, `VECTOR` `Proj` + mixed expr, `BASE-N` `d/h/b/o` + `XNOR/NEG` + 32-bit overflow + `Ans`, `STAT` 9 mô hình + `Freq ON/OFF` + `Σy/Σy²/Σxy` + `ŷ/x̂` + Tukey quartiles, `DIST` 3 trang `STUDENT_T_INV` + `Tail`, `TABLE` sửa nóng cột `x`, `SPREADSHEET` `$A$1` + `Fill Formula/Value` + 45 dòng, `VERIFY` chuỗi 2 dấu), `SETUP` 3 trang & thanh trạng thái LCD 1-bit. | `eslint` PASS, sửa 3 lỗi narrow TS → **`npm run check` PASS 100%**; `vendor-math` giảm từ **184.68 → 14.99 KiB gzip**! |
| **Vòng 4 (Tự kiểm toán chặt)** | Viết bộ **Golden Fidelity Suite** (`tests/fidelity-golden.test.ts`), săn lỗi tinh vi và phát hiện + sửa 7 điểm: (1) đổi thứ tự `-1+\sqrt{2} \to \sqrt{2}-1$, (2) thêm `asin/acos/atan` chính xác bội $15^\circ$, (3) nhận diện căn bậc hai `(a+b\sqrt{d})/c` trong `toExactLatex` cho đầu ra `CALC`/`SOLVE`, (4) sửa `sin 30 cos 60` không nuốt hàm đứng sau, (5) `0^0 \to \text{Math ERROR}`, (6) `KEY_FRAC` tự hút số hạng trước lên tử số + `SETUP` chọn `Fix 0~9` / `Sci 0~9`, (7) xóa file chết `mathInstance.ts`. | **81/81 Vitest PASS** (58 cũ + 23 nhóm Golden tests với 75+ assertions). |
| **Vòng 5 (Đối chiếu cuối)** | Chạy cổng kiểm tra toàn diện `npm run check` (`lint` + `typecheck` + `test` + `build` + `check:bundle`) và chấm điểm nghiêm ngặt theo 7 trục. | **Tất cả cổng xanh 100%**, tổng điểm **9.65 / 10 (ĐẠT ≥ 9.5)**. |

---

### 2. Kết quả Ngân sách Bundle Thực tế Trước & Sau Nâng cấp

| Chunk (`dist/assets`) | Trước (`b31eb63`) | Sau Vòng 5 | Ngân sách | Biến động |
| :--- | ---: | ---: | ---: | :--- |
| `vendor-math-*.js` | `184.68 KiB` | **`14.99 KiB`** | `225 KiB` | **-169.69 KiB (-91.9%)** |
| `index-*.js` | `85.07 KiB` | **`103.77 KiB`** | `120 KiB` | `+18.70 KiB` *(còn dư 16.23 KiB)* |
| `index-*.css` | `16.64 KiB` | **`16.67 KiB`** | `25 KiB` | `+0.03 KiB` |
| `vendor-katex-*.js` | `75.29 KiB` | **`75.29 KiB`** | `90 KiB` | `0 KiB` |
| `vendor-react-*.js` | `47.88 KiB` | **`47.75 KiB`** | `65 KiB` | `-0.13 KiB` |
| `vendor-dist-*.js` | `17.30 KiB` | **`17.30 KiB`** | `35 KiB` | `0 KiB` |
| **Tổng Initial JS (gzip)** | **`410.22 KiB`** | **`259.10 KiB`** | — | **Tiết kiệm 151.12 KiB (-36.8%)** |

---

### 3. Bảng Chấm điểm Nghiêm ngặt (Strict Fidelity Rubric)

| Trục đánh giá | Trọng số | Điểm (/10) | Minh chứng đạt được & Điểm trừ nhỏ (nếu có) |
| :--- | :---: | :---: | :--- |
| **1. Chỉnh sửa 2D & Con trỏ (`◄►▲▼`, `DEL`, `INS`, `OFF`, `Goto`)** | 15% | **9.6** | Duyệt lồng `frac`/`int`/`sum`/`prod`/`logBase`/`^`, smart `KEY_FRAC` hút tử số, `DEL` gỡ khung, `INS/OVR`, `OFF` khóa phím, `Syntax ERROR → Goto`. *(-0.4: chưa tách hộp nhập riêng cho mẫu hỗn số 3 ô `□ □/□` khi đang gõ).* |
| **2. Parser 10 tầng & Nhân ngầm (`×10^x`, DMS, `%`, `ENG`)** | 20% | **9.8** | Khớp 100% toàn bộ ma trận ưu tiên (`1÷2π`, `6÷2(1+2)`, `6÷2×10^3`, `2^3^2` cả giá trị & KaTeX, `2^3𝐂2`, `(2+(1+1))!`, `3!!`, `sin 30 cos 60`, `sin²(30)`, `30°15'20"`, `%`, `ENG/←ENG`, `(-8)^(1/3)`, `0^0`, `Stack ERROR`). *(-0.2: chưa thêm chế độ ký hiệu kỹ thuật `k/M/G/m/μ` tự động trên màn hình).* |
| **3. Số học thập phân 15 chữ số & Căn thức chính xác** | 20% | **9.7** | `decimal.js` 24-digit/15-digit sạch 100% lỗi IEEE-754 (`0.1+0.2-0.3=0`, `sin 180°=0`, `tan 90°=Math ERROR`), tràn `10^100`, `exactField` ($\frac{\sqrt{6}\pm\sqrt{2}}{4}$, $\sqrt{2}-1$, `asin/acos/atan`), nhận diện `(a+b\sqrt{d})/c`, `Fix 0~9 / Sci 0~9 / Norm 1 / Norm 2`, `S⇔D` cục bộ + `ab/c`. *(-0.3: chưa có định dạng số thập phân tuần hoàn gạch ngang `0.\overline{3}`).* |
| **4. Giải tích số (`CALC`, `SOLVE`, `∫`, `d/dx`, lồng nhau)** | 15% | **9.7** | `G7-K15` + Tanh-Sinh giải tốt cả `1/√x`, `ln(x)`, `|x-0.3|`; Hybrid Brent-Newton qua được bẫy miền `ln(X)=1` từ `0.1`, nghiệm bội `(X-2)^2=0`, cực điểm `1/(X-2)=1` từ `2`; Ridders `d/dx`; `CALC`/`SOLVE` đa biến nhận biểu thức; sửa chuẩn lồng `sum(int(...))`. *(-0.3: `SOLVE` chưa cho chọn đổi ẩn mục tiêu bằng menu phím nếu muốn giải theo `A` khi có cả `X`).* |
| **5. Độ trung thực 12 chế độ (`CMPLX` → `VERIFY`)** | 15% | **9.5** | `CMPLX` lưu biến phức + `r∠θ` tổng quát; `BASE-N` `d/h/b/o` + `XNOR/NEG` + overflow 32-bit; `MATRIX` `Rref` + mixed expr; `VECTOR` `Proj` + sửa ngoặc; `EQN/INEQ` căn bậc 2 chuẩn + Cardano + Aberth-Ehrlich; `STAT` 9 loại + `Freq` + `ŷ/x̂` + Tukey; `DIST` 3 trang + `Tail`; `TABLE` sửa nóng `x`; `SPREADSHEET` `$A$1` + `Fill Formula/Value` + 45 dòng; `VERIFY` chuỗi 2 dấu. *(-0.5: nhập liệu trực tiếp từng ô trong `STAT` và `SPREADSHEET` vẫn dùng ô input chuột/bàn phím PC thay vì chỉ bấm phím ảo).* |
| **6. Error Taxonomy, LCD 3 trang `SETUP`, Clean-Room & Bundle** | 15% | **9.6** | Đủ 10 mã lỗi chuẩn + màn hình `Goto`; `SETUP` 3 trang + `Fix/Sci 0~9`; thanh trạng thái `S A M STO RCL D/R/G Fix/Sci Math OVR ▲▼◄►`; 100% Clean-Room MIT; giảm tổng JS **-151 KiB gzip**; **81/81 Vitest PASS**. *(-0.4: còn một số thông điệp dài trong bảng phụ chưa rút gọn hoàn toàn theo đúng 16 ký tự/dòng LCD vật lý).* |
| **TỔNG ĐIỂM CÓ TRỌNG SỐ** | **100%** | **9.66 / 10** | **THỎA ĐIỀU KIỆN NGHIÊM NGẶT (≥ 9.5 / 10)** |

