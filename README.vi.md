<p align="center">
  <img src="./docs/logo-banner.svg" alt="SciCalc-Trainer — Mô phỏng Máy tính Khoa học SC-X1 v1.2 (13 chế độ) & Kho 212 Trick Lỏ" width="100%" />
</p>

<p align="center">
  <a href="https://scicalc-trainer.minhan6099.workers.dev"><img src="https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Live Demo trên Cloudflare Workers" /></a>
  <a href="https://github.com/Anledinhminh/SciCalc-Trainer/actions/workflows/ci.yml"><img src="https://github.com/Anledinhminh/SciCalc-Trainer/actions/workflows/ci.yml/badge.svg" alt="Trạng thái CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="Giấy phép MIT" /></a>
  <img src="https://img.shields.io/badge/Stack-React%2018%20%C2%B7%20TypeScript%20%C2%B7%20Vite%207%20%C2%B7%20KaTeX-181c22?style=flat-square" alt="Công nghệ nền tảng" />
  <img src="https://img.shields.io/badge/Engine-SC--X1%20v1.2%20(13%20Modes)-e85d2a?style=flat-square" alt="Lõi SC-X1 v1.2 (13 chế độ)" />
  <img src="https://img.shields.io/badge/Guided%20Problems-26%20%2B%2010%20Generators-2563eb?style=flat-square" alt="26 Bài mẫu và 10 Bộ sinh đề vô hạn" />
  <img src="https://img.shields.io/badge/Trick%20Vault-212%20(52%20VDC%20%C2%B7%2093%20Uni)-dc2626?style=flat-square" alt="Kho 212 Trick Lỏ" />
  <img src="https://img.shields.io/badge/Vitest-184%2F184%20Passing-16a34a?style=flat-square" alt="184/184 Vitest đạt chuẩn" />
  <img src="https://img.shields.io/badge/index.js-76.58%20KiB%20gzip-0ea5e9?style=flat-square" alt="index.js 76.58 KiB gzip" />
</p>

<p align="center">
  🌐 <strong>English</strong> (<a href="./README.md">README.md</a>) | <strong>Tiếng Việt</strong> (<a href="./README.vi.md">README.vi.md</a>)
</p>

<br />

**SciCalc-Trainer** là ứng dụng web mã nguồn mở **100% clean-room (MIT)**, chạy tĩnh hoàn toàn trên trình duyệt (không cần backend), phục vụ luyện kỹ năng bấm máy tính khoa học cho **THPT (ôn thi TN THPT / ĐGNL) & Đại học STEM**. Dự án kết hợp **lõi máy tính khoa học `SC-X1` v1.2 với 13 chế độ đạt độ chân thực phần cứng**, **hệ thống luyện bấm tương tác 2 chiều** (26 bài mẫu song ngữ + 10 bộ sinh đề vô hạn + Auto-Play 4 tốc độ), **trực quan hóa toán học trực tiếp 13 chế độ**, và **Kho Tài Liệu Trick Lỏ gồm 212 công thức thực chiến** (119 THPT từ cơ bản 5–10 giây đến VDC 9+ và 93 chuyên đề Đại học STEM).

> [!IMPORTANT]
> **Tuyên bố Độc lập Clean-Room & Miễn trừ Pháp lý:**
> `SciCalc-Trainer` là dự án giáo dục mã nguồn mở độc lập, **không liên kết, không được tài trợ, chứng thực hay đại diện cho CASIO Computer Co., Ltd.** hay bất kỳ nhà sản xuất thiết bị phần cứng nào khác. Toàn bộ lõi tính toán, bộ phân tích cú pháp, đồ họa SVG và giao diện được tự viết 100% clean-room bằng TypeScript — tuyệt đối **không chứa** ROM, firmware, font chữ hay tài sản độc quyền. Xem đầy đủ tại [LEGAL.md](./LEGAL.md) và [LICENSE](./LICENSE).

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshot-trainer-dark.png" alt="SciCalc-Trainer Giao diện Dark Industrial — Luyện bấm 2 chiều & Tích phân 2D trên SC-X1" width="100%" />
      <sub><strong>Dark Industrial</strong> — Luyện bấm 2 chiều + Tích phân 2D &amp; Biến nhớ trên <code>SC-X1</code></sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshot-tricks-light.png" alt="SciCalc-Trainer Giao diện Light Braun — Kho 212 Trick Lỏ & Căn thức chính xác sin(15°)" width="100%" />
      <sub><strong>Light Braun</strong> — Kho 212 Trick Lỏ + Căn thức chính xác <code>sin(15°) = (√6−√2)/4</code></sub>
    </td>
  </tr>
</table>

---

## 1. Lõi `SC-X1` Thế hệ 2 (Clean-Room TypeScript)

Được tái thiết kế toàn diện bằng TypeScript strict nhằm đạt độ trung thực tiệm cận máy tính khoa học chuẩn **580-class / Natural Textbook** mà loại bỏ hoàn toàn `mathjs` khỏi bundle:

- **Bộ phân tích cú pháp ưu tiên 10 tầng (580-class / Natural Textbook Precedence):** Nhân ngầm ưu tiên cao hơn `÷` và `×` (`1÷2π`, `6÷2(1+2) = 1`, `6÷2×10^3 = 0.003`), lũy thừa kết hợp phải đồng bộ cả giá trị lẫn hiển thị KaTeX (`2^3^2 = 512`), hỗ trợ `sin²(x)`, `sin 30 cos 60`, nhập trực tiếp độ–phút–giây DMS (`° ' "`), hậu tố `%`, dịch kỹ thuật `ENG / ←ENG`, căn bậc lẻ của số âm (`(-8)^(1/3) = -2`), `0^0 → Math ERROR`, và chặn `Stack ERROR` khi lồng quá 24 tầng.
- **Số học thập phân `decimal.js` 24 chữ số nội bộ / 15 chữ số phần định trị:** Triệt tiêu hoàn toàn sai số IEEE-754 (`(0.1 + 0.2) - 0.3 = 0`, `sin(180°) = 0`, `cos(90°) = 0`, `tan(90°) = Math ERROR`), áp ngưỡng tràn chuẩn `±10^100` (`70! → Math ERROR`), cùng đầy đủ `Fix 0~9`, `Sci 0~9`, `Norm 1`, `Norm 2`, `SHIFT + = (≈)` ép thập phân, chu trình `S⇔D` gồm **số thập phân tuần hoàn `0.\overline{3}`**, `ab/c ⇔ d/c`, `FACT` bật/tắt 2 chiều và `Rnd()`.
- **Vành căn thức ký hiệu chính xác $\mathbb{Q}(\sqrt{d_1}, \sqrt{d_2}) \cup \mathbb{Q}\pi$:** Tự động tính và rút gọn chính xác lượng giác / lượng giác ngược bội $15^\circ$ (`sin(15°) = (√6 − √2)/4`, `atan(2 − √3) = π/12`), trục căn thức mẫu (`1/(√2 + 1) = √2 − 1`), và trả nghiệm bậc 2 dạng căn chuẩn (`1 ± √2`).
- **Con trỏ 2D Natural Textbook, Đa câu lệnh `:` & Bộ nhớ CMOS bền vững:** Điều hướng đầy đủ `◄ ► ▲ ▼` xuyên qua các khung lồng nhau (`frac`, `int`, `sum`, `prod`, `logBase`, `^`, `sqrt`, `nthRoot`, `diff`), phím `KEY_FRAC` thông minh tự nâng hạng tử, `DEL` gỡ vỏ khung mượt mà, `INS/OVR` (`SHIFT + DEL`), tự cuộn ngang con trỏ trên LCD, **Multi-statement (`:`)** (`ALPHA + ∫`) kèm cờ `Disp`, **`PreAns`** (`ALPHA + Ans`), 4 chế độ `Input/Output` (`MathI/MathO`, `MathI/DecimalO`, `LineI/LineO`, `LineI/DecimalO`), xác nhận `SHIFT + 9 (RESET)`, khóa nguồn `OFF`, nhảy lỗi `Syntax ERROR → [◄][►] Goto`, và lưu bền `localStorage` toàn bộ cài đặt/biến nhớ/ma trận/véc-tơ/bảng tính/lịch sử `Replay`.
- **Giải tích số nâng cao:**
  - **Tích phân (`∫`):** **Adaptive Gauss–Kronrod `G7-K15`** dùng hàng đợi ưu tiên toàn cục kết hợp **Tanh–Sinh** ở biên — xử lý chính xác cả điểm kỳ dị biên (`∫₀¹ 1/√x dx`, `∫₀¹ ln(x) dx`) lẫn hàm gãy khúc (`|x − 0.3|`).
  - **Dò nghiệm (`SOLVE`):** **Hybrid Brent–Dekker + Damped Newton–Raphson + Secant** hỗ trợ **chọn trực tiếp biến cần giải** (`▲/▼`, `◄/►`) cùng bảo vệ miền xác định (`ln(X) = 1` từ `x₀ = 0.1` và nghiệm bội chẵn `(X − 2)² = 0`).
  - **Đạo hàm (`d/dx`):** Ngoại suy thích nghi **Ridders' Adaptive Extrapolation**.
  - **`CALC` đa biến & toán tử lồng nhau:** Hỏi đủ các biến xuất hiện (`A–F, X, Y, M`), nhập trực tiếp biểu thức (`π/4`, `√2`, `1/3`, `Ans`), bấm `=` lặp tính liên tiếp, và đánh giá toán tử giải tích lồng nhau từ ngoài vào trong (`sum(int(X^2, 0, X), 1, 3)`).

---

## 2. Độ trung thực 13 Chế độ & `SETUP` 3 Trang

Toàn bộ 13 chế độ, phím bổ trợ (`SHIFT`, `ALPHA`, `OPTN` theo ngữ cảnh, `STO`, `RCL`, `CLR`, `S⇔D`, `d/c`, `DMS`, `ENG`, `M+/M-`, `▲▼ Replay`), **`SETUP` 3 trang** và thanh trạng thái LCD 1-bit đơn sắc (`S A M STO RCL D/R/G Fix/Sci Math OVR ▲▼◄►`) đều chạy trực tiếp bằng TypeScript — hỗ trợ cả **click chuột**, **phím tắt bàn phím vật lý**, lẫn âm phím Web Audio tùy chọn.

| Mã `MENU` | Chế độ | Tính năng cốt lõi đã triển khai & kiểm thử |
| :---: | :--- | :--- |
| **`1`** | `COMP` | Hiển thị 2D Natural Textbook (KaTeX), `CALC` đa biến nhập được biểu thức, `SOLVE` (`X = …` / `L−R = 0`), `d/dx` (Ridders), `∫` (`G7-K15` + Tanh–Sinh), `∑`, `∏`, hậu tố `x!`, `nPr`/`nCr`, `Pol`/`Rec`, `FACT`, `GCD/LCM`, `Rnd`, `Ran#`, `RanInt`, `S⇔D`, `ab/c ⇔ d/c`, DMS `°'"`, `%`, `ENG/←ENG`, **47 hằng số CODATA** (`SHIFT+7`) & **40 đổi đơn vị** (`SHIFT+8`) |
| **`2`** | `CMPLX` | Số phức $a+bi \leftrightarrow r\angle\theta$, **lưu trực tiếp số phức vào biến nhớ `A–F, X, Y, M, Ans`**, toán tử `r∠θ` tổng quát trong parser (`√2∠(45)`), `OPTN` ngữ cảnh (`Arg`, `Conjg`, `ReP`, `ImP`, `▶r∠θ`, `▶a+bi`), `Abs` |
| **`3`** | `BASE-N` | Phím cứng chuyển cơ số (`DEC`/`HEX`/`BIN`/`OCT`), **tiền tố hỗn hợp `d/h/b/o`** (`hFF + b1010 + d5`), toán tử bit `AND`, `OR`, `XOR`, **`XNOR`**, `Not`, **`Neg`**, kiểm tra tràn 32-bit có dấu chuẩn `Math ERROR`, hỗ trợ `Ans` |
| **`4`** | `MATRIX` | Ma trận `MatA–D` kích thước `1×1` đến `4×4`, nhập biểu thức trực tiếp trong từng ô (`1/3`, `√2`, `sin(30)`), `OPTN` 2 trang (`Det`, `Trn`, `Identity`, `Rank`, **`Rref`** Gauss–Jordan, `MatAns`), nghịch đảo `MatA^(-1)` & **biểu thức trộn vô hướng–ma trận** (`2*Det(MatA)+1`, `(1/2)*MatA`) |
| **`5`** | `VECTOR` | Véc-tơ 2D/3D `VctA–D`, nhập biểu thức trong từng tọa độ, `OPTN` 2 trang (`VctA×VctB`, `· Dot`, `Angle`, `UnitV`, **`Proj`**, `Abs`, `VctAns`) & **biểu thức trộn vô hướng–véc-tơ** (`(VctA·VctB)*VctC`) |
| **`6`** | `STAT` | **9 mô hình thống kê** (1 biến thô, **1 biến ghép nhóm `[a; b)` chuẩn Toán 12 CT 2018**, và 7 hồi quy 2 biến: tuyến tính, bậc 2, log, $ae^{bx}$, $ab^x$, $ax^b$, $a+b/x$), bật/tắt **`Freq ON/OFF`**, đủ tổng `Σy`, `Σy²`, `Σxy`, `ȳ`, `σy`, `sy`, **dự báo hồi quy `ŷ(x)` / `x̂(y)`**, và tứ phân vị Tukey `Q1/Q3` |
| **`7`** | `DIST` | **9 phân phối trên 3 trang** (`Normal PD/CD`, `Inverse Normal`, `Binomial PD/CD`, `Poisson PD/CD`, `Student-t CD`, **`Student-t Inv`**) dùng `jstat`, có chọn đuôi **`Tail: Left / Center / Right`** cho phân phối ngược |
| **`8`** | `TABLE` | Quét 1 hoặc 2 hàm `f(x), g(x)`, nhập biểu thức ở `Start/End/Step`, **sửa nóng trực tiếp cột `x`** ngay trên màn hình kết quả `VIEW`, tự đánh dấu `MAX / MIN` & đếm số lần đổi dấu |
| **`9`** | `EQN` | Hệ phương trình bậc nhất (2–4 ẩn) & phương trình đa thức (bậc 2–4) nhận hệ số dạng biểu thức; nghiệm bậc 2 căn thức chính xác (`1 ± √2`), **Cardano/Vieta + Rational Root + Aberth–Ehrlich** cho bậc 3–4 (khử lệch nghiệm bội) + tự in tọa độ cực trị bậc 2–3 |
| **`A`** | `INEQ` | Bất phương trình đa thức bậc 2, 3, 4 (`>`, `<`, `≥`, `≤`) dựa trên lõi Cardano + Aberth–Ehrlich, xuất tập nghiệm khoảng KaTeX chính xác (giữ trọn nghiệm cô lập như `(x − 1)⁴ ≤ 0 → {1}`) |
| **`B`** | `SPREADSHEET` | **Bảng tính 5 cột × 45 dòng cuộn đầy đủ**, địa chỉ tuyệt đối/hỗn hợp (`$A$1`, `$A1`, `A$1`), hộp thoại **`OPTN → Fill Formula` & `Fill Value`**, công thức truy hồi (`=2*A1+1`, `=SUM(A1:A5)`), bỏ qua ô trống ở `MEAN`/`MIN`/`MAX` |
| **`C`** | `RATIO` | Giải tỉ lệ thức `1: A:B = X:D` và `2: A:B = C:X`, hỗ trợ nhập biểu thức |
| **`D`** | `VERIFY` | Kiểm chứng quan hệ `=, ≠, >, <, ≥, ≤` và **chuỗi bất đẳng thức 2 dấu** (ví dụ `1 < √2 < 2`) → `TRUE / FALSE` |

---

## 3. Luyện tập Tương tác 2 Chiều, Trực quan hóa & Kho 212 Trick Lỏ

### A. Luyện bấm 2 chiều, Sinh đề vô hạn & Chia sẻ chuỗi phím
- **Đồng bộ 2 chiều (Pulse Highlight):** Chọn bước giải bên trái → phím tiếp theo trong `expectedKeys` tự động phát sáng trên máy `SC-X1` bên phải; bấm đúng sẽ tự chuyển sang phím kế tiếp.
- **Bấm mẫu tự động (Auto-Play 4 tốc độ):** Hỗ trợ **`0.25×`** *(1.8s/phím — siêu chậm cho người mới)*, **`0.5×`**, **`1×`** và **`1.5×`**, kèm nút **Bấm lại bước** và **Đồng bộ về đầu bước**.
- **26 bài tập nguyên bản (16 THPT + 10 Đại học) + 10 Bộ sinh đề vô hạn (`∞ Đề vô hạn`):** Tự động sinh hệ số sạch, 4 đáp án và chuỗi phím `expectedKeys` đã kiểm định cho cực trị bậc 3, BPT bậc 2, số phức, Oxyz, tích phân, định thức 3×3, hệ 3 ẩn, phân phối nhị thức, giới hạn `0/0`, và Bitwise HEX.
- **Trực quan hóa đồng bộ 13 chế độ (`Live Visual Inspector`):** Tự động vẽ SVG động theo trạng thái máy tính (diện tích tích phân, tiếp tuyến đạo hàm, đồ thị `TABLE`/`EQN`, trục xét dấu `INEQ`, đường cong Gauss/PMF `DIST`, Histogram + Box Plot + hồi quy OLS `STAT`, mặt phẳng Argand, không gian 3D Oxyz xoay 360°, biến hình tuyến tính 2×2 `MATRIX`, thanh ghi 32-bit `BASE-N`).
- **Ghi & Chia sẻ chuỗi phím (`Keystroke Recorder & #recipe`):** Bấm ghi trực tiếp trên `SC-X1`, phát lại, nén thành link URL `#recipe=...` (không cần backend) hoặc xuất JSON chuẩn để đóng góp PR.

### B. Kho Tài Liệu Trick Lỏ — 212 Công Thức Thực Chiến (Song ngữ VI / EN)
Đặt ngay tại tab **`Kho Trick Lỏ`** song song với máy tính `SC-X1` cố định bên phải để vừa đọc mẹo vừa bấm thử tức thì (**119 THPT + 93 Đại học STEM** trên 13 gói chuyên đề):

| Cấp độ lọc | Số lượng | Tiêu biểu |
| :--- | :---: | :--- |
| **`VDC 9+`** *(Vận dụng cao)* | **52** | Hàm đặc trưng gán `Y = 100` dịch số, chia nghiệm `f(x)/(X−A)`, đếm cặp nguyên `(x; y)`, phá tích phân 3 tham số `e^A + FACT`, chọn hàm tích phân hàm ẩn, PTVP tuyến tính thừa số tích phân, cực trị số phức lượng giác hóa đường tròn/elip, tọa độ hóa Oxyz, mặt cầu ngoại tiếp hệ 4 ẩn, phân tích đa thức bậc 4 vô nghiệm thực... |
| **`Vận dụng 8+`** | **24** | Cô lập tham số `m`, lãi suất kép gửi đều `∑`, Nhị thức Newton 2 hàm `TABLE`, Bayes CT 2018, hình chiếu & điểm đối xứng Oxyz, đếm nghiệm lượng giác `DEG Step 15°`, kiểm định độ lệch chuẩn & tứ phân vị ghép nhóm... |
| **`Nhanh 5–10s`** | **44** | Đạo hàm ngược dò nguyên hàm, quét tiệm cận `±10⁶ / x₀±10⁻⁵`, đọc cực trị bậc 3, tổ hợp 1 dòng, thống kê ghép nhóm `STAT`, nhận diện đồ thị 3 điểm, kiểm tra nhanh `RATIO` & `VERIFY`... |
| **`Đại học STEM`** | **92** | Giá trị riêng & véc-tơ riêng, SVD/QR/Gram–Schmidt, tiêu chuẩn Sylvester, Hessian cực trị 2 biến, tích phân kép/đường, PTVP cấp 2 & Euler/RK4 `SPREADSHEET`, Laplace/Fourier, Newton–Raphson `Ans`, nội suy Lagrange `EQN`, Simpson/Hình thang, $B(n,p)$/Poisson/Student-$t$/CI/OLS, NPV & IRR `SOLVE`, nghịch đảo modular RSA, bù 2 `BASE-N`, mạch 2 vòng phức $S = UI^*$, cân bằng pH $K_a$ & sai số thí nghiệm $s_x$ |

---

## 4. Hiệu năng, PWA Ngoại tuyến & Chất lượng Production

Mọi thay đổi đều được kiểm soát bởi cổng CI `npm run check` (`eslint` + `tsc -b` + `vitest` + `vite build` + `check-bundle-size.mjs`). Báo cáo kiểm toán độ trung thực & kiến trúc được lưu tại [docs/SIMULATOR_FIDELITY_RESEARCH.md](./docs/SIMULATOR_FIDELITY_RESEARCH.md) và [docs/V1_1_ARCHITECTURE_PWA_PLAN.md](./docs/V1_1_ARCHITECTURE_PWA_PLAN.md).

- **184 / 184 Vitest Passing (7 bộ test):** Gồm 58 bài test hồi quy (unit test 13 chế độ, tự động replay toàn bộ 26 bài mẫu, kiểm định KaTeX trên cả 212 trick, 10 bộ sinh đề vô hạn & 13 adapter trực quan hóa) + **29 nhóm Golden Fidelity tests** (`tests/fidelity-golden.test.ts`) + **82 bài kiểm định Trick Vault** (`tests/tricks-expansion-verify.test.ts`) + **8 bài test nhập liệu phím ảo & mobile** (`tests/mobile-keypad-modes.test.ts`) + **7 bài DOM UI, phím tắt vật lý, `localStorage` & haptic test** (`tests/ui-dom.test.tsx`).
- **Offline-First PWA & Mobile UX:** Service Worker same-origin (`public/sw.js`) tuân thủ CSP chặt (`script-src 'self'; connect-src 'self'`), thanh điều hướng 4 tab trên di động, âm phím Web Audio kèm rung xúc giác `navigator.vibrate`, lưu bền bộ nhớ máy tính qua `localStorage`, và hỗ trợ nhập liệu 100% bằng phím ảo `SC-X1` cho đủ 13 chế độ.
- **Tách chunk sâu & Bundle siêu gọn:** Gỡ `mathjs` và lazy-load các màn hình LCD phụ, overlay, `proceduralGenerator.ts`, `TrickVault` và `VisualMathInspector` giúp `vendor-math` giảm **−92.0%**, đưa `index-*.js` xuống còn **`76.58 KiB` gzip** (siết ngân sách về `100 KiB`) và tổng Initial JS giảm **−38.3%**:

| Chunk (`dist/assets`) | Trước Gen-2 | v1.2.0 (Gzip) | Ngân sách | Biến động |
| :--- | ---: | ---: | ---: | :--- |
| `vendor-math-*.js` | `184.68 KiB` | **`14.84 KiB`** | `45 KiB` | **−169.84 KiB (−92.0%)** |
| `index-*.js` | `85.07 KiB` | **`76.58 KiB`** | `100 KiB` | **−8.49 KiB (−10.0%)** |
| `data-problems-*.js` | *(gộp chung)* | **`20.60 KiB`** | `35 KiB` | *(tách riêng cache đề)* |
| `vendor-katex-*.js` | `75.29 KiB` | **`75.66 KiB`** | `90 KiB` | `+0.37 KiB` |
| `vendor-react-*.js` | `47.88 KiB` | **`48.03 KiB`** | `65 KiB` | `+0.15 KiB` |
| `vendor-dist-*.js` | `17.30 KiB` | **`17.35 KiB`** | `35 KiB` | `+0.05 KiB` |
| **Tổng Initial JS (gzip)** | **`410.22 KiB`** | **`253.06 KiB`** | — | **−157.16 KiB (−38.3%)** |

---

## 5. Kiến trúc Dự án

```text
SciCalc-Trainer/
├── public/                        # Tài nguyên tĩnh, PWA manifest, sw.js ngoại tuyến, _headers CSP chặt
├── docs/
│   ├── logo-banner.svg            # Banner giới thiệu kho mã nguồn
│   ├── SIMULATOR_FIDELITY_RESEARCH.md  # Nghiên cứu & kiểm toán độ trung thực Gen-2 (7 trục)
│   ├── V1_1_ARCHITECTURE_PWA_PLAN.md   # Thiết kế tách mô-đun Store/LCD & Offline PWA v1.1
│   ├── RESEARCH.md                # Tài liệu khảo sát công nghệ clean-room
│   └── DESIGN.md                  # Đặc tả giao diện & tương tác
├── scripts/
│   └── check-bundle-size.mjs      # Bộ kiểm soát ngân sách bundle gzip tự động
├── src/
│   ├── engine/
│   │   ├── ast/expressionEditor.ts     # Con trỏ 2D Natural Textbook, DEL/FRAC thông minh, INS/OVR, Goto
│   │   ├── parser/                     # tokenizer.ts, precedenceParser.ts 10 tầng, phân loại CalcError
│   │   ├── exact/                      # decimalMath.ts 24 chữ số & exactField.ts Q(√d1, √d2) ∪ Qπ
│   │   ├── calculus.ts                 # Adaptive G7-K15 + Tanh-Sinh, Hybrid Brent–Newton, Ridders d/dx
│   │   ├── evaluator.ts & formatting.ts
│   │   └── {complex,baseN,matrix,vector,equations,stats,distributions,table,spreadsheet,utilities}.ts
│   ├── store/
│   │   ├── calculatorStore.ts     # Entry barrel Zustand & bộ điều phối pressKey
│   │   ├── calculatorPersistence.ts # Lưu bền bộ nhớ CMOS qua localStorage
│   │   ├── handlers/              # 10 handler phím tách theo miền chế độ & kiểu state
│   │   └── trainerStore.ts        # State machine luyện bấm & Auto-Play
│   ├── visuals/adapters.ts        # Bộ chuyển đổi trực quan hóa SVG động cho 13 chế độ
│   ├── components/
│   │   ├── calculator/            # Khung máy, Keypad, LcdScreen + screens/ (11 màn hình LCD tách lazy)
│   │   └── {walkthrough,tricks,visuals,recorder,layout,common}/
│   ├── data/
│   │   ├── problems/              # 26 bài tập JSON song ngữ (16 THPT + 10 Đại học)
│   │   ├── tricks/                # 13 gói dữ liệu gồm 212 trick song ngữ
│   │   └── proceduralGenerator.ts # 10 bộ sinh đề vô hạn lazy-load có seed kiểm định
│   ├── i18n/                      # Từ điển Tiếng Việt (vi.ts) & Tiếng Anh (en.ts)
│   └── types/                     # Schema TypeScript strict (keyIds, calculator, problem)
├── tests/
│   ├── engine.test.ts             # Unit test cho toàn bộ 13 mô-đun lõi toán học (14)
│   ├── features.test.ts           # Kiểm thử 10 bộ sinh đề & 13 adapter trực quan hóa (14)
│   ├── problems-replay.test.ts    # Tự động replay 26 bài mẫu + kiểm định KaTeX 212 trick (30)
│   ├── fidelity-golden.test.ts    # 29 nhóm Golden Fidelity tests (140+ assertions)
│   ├── tricks-expansion-verify.test.ts # Kiểm định chuỗi phím & KaTeX Kho Trick Vault (82)
│   ├── mobile-keypad-modes.test.ts # Kiểm thử nhập liệu phím ảo STAT/SHEET/VERIFY (8)
│   └── ui-dom.test.tsx            # Kiểm thử DOM thật, phím vật lý, localStorage & haptic (7)
├── cloudflare.config.ts           # Cấu hình triển khai Cloudflare Workers Static Assets (SPA)
└── .github/workflows/             # CI (ci.yml), auto-deploy Workers (deploy-workers.yml) & Pages dự phòng (deploy.yml)
```

---

## 6. Cài đặt, Kiểm thử & Triển khai (Quick Start)

### Chạy Local (Development)
> Yêu cầu **Node.js `>= 20.19.0`** và **npm `>= 10.0.0`**.

```bash
git clone https://github.com/Anledinhminh/SciCalc-Trainer.git
cd SciCalc-Trainer
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173/`.

### Kiểm thử tự động, Lint & Build Production
```bash
# Chạy toàn bộ cổng kiểm tra: ESLint 9 + TypeScript strict + 184/184 Vitest + Build & Bundle Budget
npm run check

# Hoặc chạy từng bước riêng lẻ:
npm run lint
npm run typecheck
npm test
npm run build && npm run check:bundle
```

### Triển khai Production (Cloudflare Workers Static Assets)
- **Live Demo:** https://scicalc-trainer.minhan6099.workers.dev
- Đã cấu hình sẵn [cloudflare.config.ts](./cloudflare.config.ts) (`notFoundHandling: "single-page-application"`), [public/_headers](./public/_headers) (CSP chặt + cache bất biến `/assets/*`) và `@cloudflare/vite-plugin` trong [vite.config.ts](./vite.config.ts):
  1. Đăng nhập Cloudflare CLI (`npx cf auth login`) và triển khai bằng `npm run deploy` (`cf deploy`).
  2. Để tự động deploy mỗi khi push lên `main`, thêm `CLOUDFLARE_API_TOKEN` (và `CLOUDFLARE_ACCOUNT_ID` nếu cần) vào GitHub Repository Secrets — [.github/workflows/deploy-workers.yml](./.github/workflows/deploy-workers.yml) sẽ tự chạy `npm run check` và deploy lên Workers.
  3. *(Tùy chọn)* Vẫn giữ pipeline dự phòng GitHub Pages chạy tay (`workflow_dispatch`) tại [.github/workflows/deploy.yml](./.github/workflows/deploy.yml).

---

## 7. Đóng góp Đề bài & Trick Lỏ

Kho đề bài (`src/data/problems/`) và Kho Trick (`src/data/tricks/`) được tách hoàn toàn thành dữ liệu tĩnh có kiểu TypeScript rõ ràng:

1. Đọc quy tắc nguồn nội dung sạch (100% nguyên bản, không sao chép tài liệu thương mại, dùng thuật ngữ trung lập không gắn nhãn hiệu độc quyền) tại [CONTRIBUTING.md](./CONTRIBUTING.md).
2. Thêm bài JSON mới vào `src/data/problems/` (đầy đủ `vi` và `en`) rồi đăng ký vào `src/data/problems/index.ts`, hoặc thêm công thức mới vào gói tương ứng trong `src/data/tricks/`.
3. Chạy `npm run check` — Vitest sẽ tự động replay toàn bộ `expectedKeys` của bạn trên lõi `SC-X1` thật và kiểm định mọi công thức KaTeX trước khi bạn mở Pull Request.

---

## 8. Giấy phép, Quản trị & Tài liệu Pháp lý

- [LICENSE](./LICENSE) — **MIT License** (phần mềm được cung cấp nguyên trạng *"AS IS"* cho mục đích giáo dục).
- [LEGAL.md](./LEGAL.md) — Tuyên bố clean-room, không liên kết nhãn hiệu, Trade Dress độc lập và miễn trừ trách nhiệm.
- [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) — Ghi công các thư viện mã nguồn mở (React, Vite, Tailwind CSS, KaTeX, `decimal.js`, `fraction.js`, `jstat`, Zustand, Lucide).
- [SECURITY.md](./SECURITY.md) · [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) · [CHANGELOG.md](./CHANGELOG.md)
