<p align="center">
  <img src="./docs/logo-banner.svg" alt="SciCalc-Trainer — SC-X1 13-Mode Scientific Calculator Simulator & 132 Trick Vault" width="100%" />
</p>

<p align="center">
  <a href="https://scicalc-trainer.minhan6099.workers.dev"><img src="https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Live Demo on Cloudflare Workers" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Stack-React%2018%20%C2%B7%20TypeScript%20%C2%B7%20Vite%20%C2%B7%20KaTeX-181c22?style=flat-square" alt="Tech Stack" />
  <img src="https://img.shields.io/badge/Calculator-13%20Modes%20Clean--Room-e85d2a?style=flat-square" alt="13 Modes" />
  <img src="https://img.shields.io/badge/Guided%20Problems-26%20(VI%2FEN)-2563eb?style=flat-square" alt="26 Guided Problems" />
  <img src="https://img.shields.io/badge/Trick%20Vault-132%20(49%20VDC%20%C2%B7%2040%20Uni)-dc2626?style=flat-square" alt="132 Tricks" />
  <img src="https://img.shields.io/badge/Vitest-81%2F81%20Passing-16a34a?style=flat-square" alt="81/81 Tests Passing" />
</p>

<br />

> **Tiếng Việt:** **SciCalc-Trainer** là ứng dụng web mã nguồn mở **100% clean-room (MIT)**, chạy tĩnh hoàn toàn trên trình duyệt (không cần backend), kết hợp **máy tính khoa học mô phỏng 13 chế độ (`SC-X1`)**, **hệ thống luyện bấm tương tác 2 chiều (26 bài mẫu + Auto-Play 4 tốc độ)** và **Kho Tài Liệu Trick Lỏ (132 công thức thực chiến từ cơ bản đến VDC 9+ & 40 trick Đại học STEM)**.
>
> **English:** An independent, 100% clean-room open-source (**MIT**) static web app combining a **13-mode scientific calculator simulator (`SC-X1`)**, **two-way synchronized step-by-step math walkthroughs (26 bilingual problems + 4-speed Auto-Play)**, and a **132-recipe Calculator Trick Vault** covering High School (up to 9+ Advanced) and 40 University STEM workflows.

> [!IMPORTANT]
> **Tuyên bố Độc lập & Miễn trừ Pháp lý / Legal Disclaimer:**
> Dự án giáo dục mã nguồn mở độc lập, **không liên kết, không được tài trợ hay đại diện cho CASIO Computer Co., Ltd.** hay bất kỳ nhà sản xuất thiết bị phần cứng nào. Toàn bộ lõi tính toán, đồ họa SVG và giao diện được tự viết clean-room — tuyệt đối không chứa ROM, firmware, font chữ hay hình ảnh độc quyền. Xem đầy đủ tại [LEGAL.md](./LEGAL.md).

---

## 1. Điểm nổi bật cốt lõi / Core Highlights

### A. Máy tính khoa học 13 chế độ hoạt động thật (`SC-X1` Clean-Room Engine)
Toàn bộ các chế độ, phím bổ trợ (`SHIFT`, `ALPHA`, `OPTN` ngữ cảnh động, `STO`, `RCL`, `CLR`, `S⇔D`, `d/c`, `DMS`, `M+/M-`, `▲▼ Replay`) đều chạy thực tế trên lõi TypeScript tự xây dựng — hỗ trợ cả **click chuột** lẫn **bàn phím vật lý** (`0-9`, `+-*/`, `Enter`, `Backspace`, `Esc`, phím mũi tên) và âm phím Web Audio tùy chọn.

| Mã `MENU` | Chế độ | Tính năng cốt lõi đã triển khai & kiểm thử |
| :---: | :--- | :--- |
| **`1`** | `COMP` | Hiển thị 2D Natural Textbook (KaTeX), `CALC` 1–2 biến, `SOLVE` (`x = ...` / `L-R = 0`), $\frac{d}{dx}$, $\int_a^b$ (Gauss-Legendre), $\sum$, $\prod$, hậu tố `x!`, trung tố `nPr`/`nCr`, `Pol`/`Rec` (tự lưu `X, Y`), `FACT`, `GCD/LCM`, `Rnd`, `Ran#`, `RanInt`, `S⇔D`, `d/c`, `DMS`, **47 hằng số CODATA** (`SHIFT+7`) & **40 đổi đơn vị** (`SHIFT+8`) |
| **`2`** | `CMPLX` | Số phức $a+bi \leftrightarrow r\angle\theta$, `ENG` gõ $i$, `OPTN` ngữ cảnh (`1:Arg`, `2:Conjg`, `3:ReP`, `4:ImP`, `5:▶r∠θ`, `6:▶a+bi`), `Abs` |
| **`3`** | `BASE-N` | Phím cứng đổi nhanh `x²` (`DEC`), `x^□` (`HEX`), `log` (`BIN`), `ln` (`OCT`) + `OPTN` toán tử bit (`AND`, `OR`, `XOR`, `NOT`) |
| **`4`** | `MATRIX` | Luồng `Tạo (MatA–D)` → `Dòng (1~4)` → `Cột (1~4)` → lưới ngoặc vuông → `AC` Tính toán → `OPTN` 2 trang (`Det`, `Trn`, `Identity`, `Rank`, `MatAns`), nghịch đảo `MatA^(-1)`, nhân/cộng/trừ |
| **`5`** | `VECTOR` | Luồng `Tạo (VctA–D)` → `2D/3D` → véc-tơ cột dọc → `AC` Tính toán → `OPTN` 2 trang (`VctA×VctB`, `· Dot`, `Angle`, `UnitV`, `Abs`, `VctAns`) |
| **`6`** | `STAT` | Menu đơn sắc 6 loại: 1 biến thô, **1 biến ghép nhóm `[a; b)` (Toán 12 CT 2018)**, hồi quy 2 biến (tuyến tính, bậc 2, log, mũ) → `OPTN → 2` xuất $\bar{x}, \sigma_x, s_x, Q_1, M_e, Q_3, a, b, r$ |
| **`7`** | `DIST` | Menu phân trang `▼/▲` (8 phân phối: `Normal PD/CD`, `Inverse Normal`, `Binomial PD/CD`, `Poisson PD/CD`, `Student-t CD`) dùng `jstat` |
| **`8`** | `TABLE` | Luồng `f(x)` → `g(x)` (`=` bỏ qua hoặc quét 2 hàm song song) → `Phạm vi bảng (Start/End/Step)` → tự đánh dấu `MAX / MIN` & đếm số lần đổi dấu |
| **`9`** | `EQN` | `1: Hệ PT (2~4 ẩn)` / `2: PT đa thức (bậc 2~4)` → khung phương trình thật → duyệt từng nghiệm bằng `=`/`▼`/`▲` + tự in tọa độ **Cực đại / Cực tiểu** bậc 2–3 |
| **`A`** | `INEQ` | Bất phương trình đa thức bậc 2, 3, 4 (`>`, `<`, `≥`, `≤`) xuất tập nghiệm khoảng KaTeX |
| **`B`** | `SPREADSHEET` | Bảng tính 5 cột × 45 dòng, công thức truy hồi (`=2*A1+1`, `=SUM(A1:A5)`), điều hướng D-pad + `OPTN` |
| **`C`** | `RATIO` | Chọn dạng `1: A:B = X:D` / `2: A:B = C:X`, nhập phím số trực tiếp giải tỉ lệ thức |
| **`D`** | `VERIFY` | Chọn dấu quan hệ `=, ≠, >, <, ≥, ≤` bằng `OPTN`, kiểm chứng `TRUE / FALSE` |

---

### B. Luyện tập tương tác 2 chiều, Sinh đề vô hạn & Chia sẻ chuỗi phím
- **Đồng bộ 2 chiều (Pulse Highlight):** Chọn bước giải bên trái → phím tiếp theo trong `expectedKeys` tự động phát sáng trên máy tính bên phải; bấm đúng sẽ tự chuyển sang phím kế tiếp.
- **Bấm mẫu tự động (Auto-Play):** Hỗ trợ **4 tốc độ** **`0.25×`** *(1.8s/phím — siêu chậm cho người mới)*, **`0.5×`**, **`1×`** và **`1.5×`**, kèm nút **Bấm lại bước** và **Đồng bộ về đầu bước**.
- **26 bài tập nguyên bản (16 THPT + 10 Đại học) + 10 Bộ sinh đề vô hạn (`∞ Đề vô hạn`):** Tự động sinh hệ số sạch, 4 đáp án và chuỗi phím `expectedKeys` đã kiểm định cho cực trị bậc 3, BPT bậc 2, số phức, Oxyz, tích phân, định thức 3×3, hệ 3 ẩn, phân phối nhị thức, giới hạn `0/0`, và Bitwise HEX.
- **Trực quan hóa đồng bộ 13 chế độ (`Live Visual Inspector`):** Tự động vẽ SVG động theo state máy tính (diện tích tích phân, tiếp tuyến đạo hàm, đồ thị `TABLE`/`EQN`, trục xét dấu `INEQ`, đường cong Gauss/PMF `DIST`, Histogram + Box Plot + hồi quy OLS `STAT`, mặt phẳng Argand, không gian 3D Oxyz xoay 360°, biến hình 2×2 `MATRIX`, thanh ghi 32-bit `BASE-N`).
- **Ghi & Chia sẻ chuỗi phím (`Keystroke Recorder & #recipe`):** Bấm ghi trực tiếp trên `SC-X1`, phát lại, nén thành link URL `#recipe=...` (không cần backend) hoặc xuất JSON chuẩn để đóng góp PR.

---

### C. Kho Tài Liệu Trick Lỏ — 132 Công Thức Thực Chiến (Song ngữ VI / EN)
Đặt ngay tại tab **`Kho Trick Lỏ`** song song với máy tính `SC-X1` cố định bên phải để đọc mẹo và bấm thử tức thì:

| Cấp độ lọc | Số lượng | Tiêu biểu |
| :--- | :---: | :--- |
| **`VDC 9+`** *(Vận dụng cao)* | **49** | Hàm đặc trưng gán `Y = 100` dịch số, chia nghiệm `f(x)/(X-A)`, đếm cặp nguyên `(x; y)`, phá tích phân 3 tham số `e^A + FACT`, chọn hàm tích phân hàm ẩn, PTVP tuyến tính thừa số tích phân, cực trị số phức lượng giác hóa đường tròn/elip, tọa độ hóa Oxyz, mặt cầu ngoại tiếp hệ 4 ẩn, phân tích đa thức bậc 4 vô nghiệm thực... |
| **`Vận dụng 8+`** | **12** | Cô lập tham số `m`, lãi suất kép gửi đều `∑`, Nhị thức Newton 2 hàm `TABLE`, Bayes CT 2018, hình chiếu & điểm đối xứng Oxyz, đếm nghiệm lượng giác `DEG Step 15°`... |
| **`Nhanh 5–10s`** | **31** | Đạo hàm ngược dò nguyên hàm, quét tiệm cận `±10⁶ / x₀±10⁻⁵`, đọc cực trị bậc 3, tổ hợp 1 dòng, thống kê ghép nhóm `STAT`, nhận diện đồ thị 3 điểm... |
| **`Đại học STEM`** | **40** | Giá trị riêng & véc-tơ riêng, chuyển cơ sở, Sylvester dạng toàn phương, Gram–Schmidt, Hessian cực trị 2 biến, tích phân kép/đường, PTVP cấp 2 & Euler `SPREADSHEET`, Laplace/Fourier, Newton–Raphson `Ans`, nội suy Lagrange `EQN`, Simpson/Hình thang, $B(n,p)$/Poisson/CI/OLS, NPV & IRR `SOLVE`, nghịch đảo modular RSA, bù 2 `BASE-N`, mạch 2 vòng phức $S=UI^*$, cân bằng pH $K_a$ & sai số thí nghiệm $s_x$ |

---

## 2. Cấu trúc dự án / Project Architecture

```text
SciCalc-Trainer/
├── public/
│   ├── favicon.svg              # Clean-room SVG favicon
│   └── logo.svg                 # 128×128 clean-room brand emblem
├── docs/
│   ├── logo-banner.svg          # README hero banner
│   ├── RESEARCH.md              # Architecture & open-source stack research
│   └── DESIGN.md                # Visual & interaction design spec
├── src/
│   ├── engine/                  # 13-mode clean-room math engine (mathjs + fraction.js + jstat)
│   ├── store/                   # Zustand state machines (calculatorStore.ts, trainerStore.ts)
│   ├── components/
│   │   ├── calculator/          # SC-X1 chassis, monochrome LcdScreen, Keypad, LcdIcons
│   │   ├── walkthrough/         # Split-screen guided problem panel & keycap chip map
│   │   ├── tricks/              # 132-recipe interactive TrickVault
│   │   ├── layout/              # Header (with logo & theme/locale toggles), LegalFooter
│   │   └── common/              # KatexMath & MixedLatexText ($...$, **bold**, `code`)
│   ├── data/
│   │   ├── problems/            # 26 static bilingual JSON problems (16 HS + 10 Uni)
│   │   └── tricks/              # 8 modular trick packs totaling 132 recipes (40 Uni STEM)
│   ├── i18n/                    # Vietnamese (vi.ts) & English (en.ts) dictionaries
│   └── types/                   # Strict TypeScript schemas (keyIds, calculator, problem)
├── tests/
│   ├── engine.test.ts           # Unit tests for all 13 math engine modules
│   └── problems-replay.test.ts  # Auto-replays all 26 JSON problems + strict KaTeX validation on all 132 tricks
└── .github/workflows/deploy.yml # Static GitHub Pages CI/CD pipeline
```

---

## 3. Cài đặt, Kiểm thử & Triển khai / Quickstart & Deployment

### Chạy Local (Development)
```bash
git clone https://github.com/Anledinhminh/SciCalc-Trainer.git
cd SciCalc-Trainer
npm install
npm run dev
```
Mở trình duyệt tại `http://localhost:5173/`.

### Kiểm thử tự động, Lint & Build Production
```bash
# Kiểm tra ESLint 9 + TypeScript strict + 58 bài test Vitest + Build & Bundle Budget
npm run check

# Hoặc chạy từng bước riêng lẻ:
npm run lint
npm run typecheck
npm test
npm run build && npm run check:bundle
```

### Triển khai Production (Cloudflare Workers Static Assets)
- **Live Demo:** https://scicalc-trainer.minhan6099.workers.dev
- Dự án đã chuẩn hóa sẵn [cloudflare.config.ts](./cloudflare.config.ts) (`notFoundHandling: "single-page-application"`), [public/_headers](./public/_headers) (CSP chặt + cache bất biến `/assets/*`) và `@cloudflare/vite-plugin` trong [vite.config.ts](./vite.config.ts):
1. Đăng nhập Cloudflare CLI (`npx cf auth login`) và chạy `npm run deploy` (`cf deploy`).
2. Hoặc kết nối trực tiếp repository GitHub với **Cloudflare Workers & Pages** (Build command: `npm run build`, Node version: `22`).
3. *(Tùy chọn)* Vẫn giữ [.github/workflows/deploy.yml](./.github/workflows/deploy.yml) chạy tay (`workflow_dispatch`) cho GitHub Pages mirror.

---

## 4. Đóng góp Đề bài & Trick Lỏ / Contributing

Kho đề bài (`src/data/problems/`) và Kho Trick (`src/data/tricks/`) được tách hoàn toàn thành dữ liệu tĩnh có kiểu TypeScript rõ ràng:
1. Đọc quy tắc nguồn đề sạch (nguyên bản, không sao chép tài liệu thương mại) tại [CONTRIBUTING.md](./CONTRIBUTING.md).
2. Thêm bài JSON mới vào `src/data/problems/` (đầy đủ `vi` và `en`) rồi đăng ký vào `src/data/problems/index.ts`, hoặc thêm trick mới vào module tương ứng trong `src/data/tricks/`.
3. Chạy `npm test` — hệ thống sẽ tự động replay toàn bộ `expectedKeys` của bạn trên lõi máy tính thật và kiểm tra mọi công thức KaTeX trước khi bạn mở Pull Request!

---

## 5. Giấy phép & Tài liệu Pháp lý / License & Legal

- [LICENSE](./LICENSE) — **MIT License** (phần mềm được cung cấp nguyên trạng *"AS IS"* cho mục đích giáo dục).
- [LEGAL.md](./LEGAL.md) — Tuyên bố không liên kết nhãn hiệu, Trade Dress độc lập và miễn trừ trách nhiệm.
- [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) — Ghi công các thư viện mã nguồn mở (React, Vite, Tailwind CSS, KaTeX, mathjs, fraction.js, jStat, Zustand, Lucide).
