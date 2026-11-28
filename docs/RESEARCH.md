# Báo cáo Nghiên cứu & Kiến trúc: `SciCalc-Trainer`

> [!IMPORTANT]
> Tài liệu này tổng hợp toàn bộ kết quả nghiên cứu về **tính năng máy tính khoa học hiện đại**, **các thư viện mã nguồn mở đã kiểm chứng có thể tái sử dụng**, **định hướng thiết kế công nghiệp sạch (Industrial Clean UI)**, và **khung pháp lý chặt chẽ** trước khi tiến hành khởi tạo mã nguồn tại `C:\Projects\SciCalc-Trainer`.

---

## 1. Định danh Dự án & Cấu hình Kho mã nguồn

- **Tên dự án (trung lập quốc tế):** `SciCalc-Trainer`
- **Thư mục cục bộ:** `C:\Projects\SciCalc-Trainer`
- **GitHub Repository:** `Anledinhminh/SciCalc-Trainer` (khởi tạo **Private**, dùng GitHub Pro hỗ trợ sẵn GitHub Pages qua `.github/workflows/deploy.yml`).
- **Ngôn ngữ hỗ trợ:** Song ngữ **Tiếng Việt (`vi`)** & **Tiếng Anh (`en`)** chuyển đổi trực tiếp, lưu cấu hình trong `localStorage`.
- **Đối tượng bài tập:** Cả **THPT (High School / National Exam)** và **Đại học (University: Calculus, Linear Algebra, Probability & Statistics)**.

---

## 2. Bản đồ Đầy đủ 12 Chế độ Máy tính Khoa học & Thủ thuật Thực chiến

Qua tổng hợp đầy đủ các dòng máy tính khoa học thế hệ mới (dòng 520–540+ hàm phổ biến tại THPT & Đại học VN) và hệ thống thủ thuật bấm máy trên YouTube, toàn bộ năng lực của máy được quy hoạch thành **12 ứng dụng (Modes)** + **Kho hàm/Hằng số mở rộng**:

| # | Mode ID | Tên chế độ (VI / EN) | Chức năng cốt lõi | Ứng dụng thực chiến THPT & Đại học (YouTube Tricks) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `COMP` | **Tính toán** *(Calculate)* | Biểu thức chuẩn Natural Display, `S⇔D` (phân số/căn/$\pi$), biến nhớ `A–F, X, Y, M, Ans`, `CALC`, `SOLVE`, $\frac{d}{dx}$, $\int_a^b$, $\sum$, $\prod$, `FACT` (thừa số nguyên tố), `GCD/LCM`, `nPr/nCr`, `Pol/Rec`, `Rnd`, **47 hằng số vật lý** & **40 đổi đơn vị**. | • `CALC` rút gọn Mũ–Logarit, kiểm tra nguyên hàm, tính giới hạn ($\lim$ với $x_0 \pm 10^{-6}$ hoặc $10^9$).<br>• `SOLVE` + `STO A` giải PT siêu việt, dò nghiệm lặp bằng cách chia $(x - A)$.<br>• $\int_a^b$ + `STO` tìm tham số $a, b$ hoặc tích phân suy rộng.<br>• $\sum$ kiểm tra chuỗi số (Giải tích ĐH). |
| 2 | `CMPLX` | **Số phức** *(Complex)* | Cộng/trừ/nhân/chia với $i$, mô-đun `Abs`, acgumen `Arg`, liên hợp `Conjg`, phần thực/ảo `ReP/ImP`, chuyển đổi đại số $\leftrightarrow$ lượng giác ($a+bi \leftrightarrow r\angle\theta$). | • Tính nhanh mô-đun, quỹ tích điểm phức, rút gọn biểu thức số phức mũ cao (THPT & Toán cao cấp). |
| 3 | `BASE_N` | **Hệ cơ số** *(Base-N)* | Chuyển đổi & tính toán nhị phân (`BIN`), bát phân (`OCT`), thập phân (`DEC`), thập lục phân (`HEX`); phép toán bit: `AND`, `OR`, `XOR`, `XNOR`, `NOT`, `NEG`. | • Tin học đại cương, Kiến trúc máy tính, Mạch số (Đại học). |
| 4 | `MATRIX` | **Ma trận** *(Matrix)* | Lưu 4 ma trận `MatA–MatD` kích thước tới **4×4**; cộng, trừ, nhân, lũy thừa, định thức `Det`, nghịch đảo `Mat⁻¹`, chuyển vị `Trn`, ma trận đơn vị `Identity`, hạng `Rank` (bổ sung nâng cao rất cần cho ĐH). | • Đại số tuyến tính (ĐH): tìm định thức cấp 3–4, ma trận nghịch đảo, tìm hạng, kiểm tra độc lập tuyến tính. |
| 5 | `VECTOR` | **Véc-tơ** *(Vector)* | Lưu 4 véc-tơ `VctA–VctD` (2D & 3D); cộng/trừ, nhân vô hướng, **tích vô hướng (Dot)**, **tích có hướng (Cross)**, độ dài (`Abs`), góc giữa 2 véc-tơ (`Angle`), véc-tơ đơn vị (`UnitV`). | • Hình học không gian **Oxyz** (lớp 12): tìm véc-tơ pháp tuyến mặt phẳng, khoảng cách, góc, thể tích tứ diện. |
| 6 | `STAT` | **Thống kê** *(Statistics)* | Thống kê 1 biến (kể cả **mẫu số liệu ghép nhóm** theo SGK mới: $\bar{x}, \sum x, \sigma^2, s^2, \sigma, s$, Min, Q1, Med, Q3, Max) và 2 biến (hồi quy tuyến tính $y=a+bx$, bậc 2, log, mũ, lũy thừa, nghịch đảo + hệ số tương quan $r$). | • Thống kê lớp 12 (mẫu ghép nhóm), Xác suất thống kê & Kinh tế lượng (ĐH). |
| 7 | `DIST` | **Phân phối** *(Distribution)* | **Normal PD**, **Normal CD**, **Inverse Normal**; **Binomial PD/CD**; **Poisson PD/CD** (mở rộng thêm Student-$t$ cho ĐH). | • Xác suất thống kê (ĐH): tính nhanh $P(a < X < b)$, tra giá trị tới hạn không cần bảng giấy. |
| 8 | `SPREADSHEET` | **Bảng tính** *(Spreadsheet)* | Lưới tính 5 cột (`A–E`) × 45 dòng, hỗ trợ công thức tham chiếu ô (`=A1*2+1`), Fill Formula, `SUM`, `MEAN`, `MIN`, `MAX`. | • Dãy số truy hồi $u_{n+1} = f(u_n)$, cấp số cộng/nhân, giới hạn dãy số (THPT & Giải tích 1). |
| 9 | `TABLE` | **Bảng giá trị** *(Table)* | Lập bảng giá trị 1 hoặc 2 hàm $f(x)$ và $g(x)$ trên $[Start; End]$ với bước $Step$ (tới 45 dòng, hỗ trợ cuộn và lọc Max/Min nhanh). | • Tìm GTLN/GTNN, khoảng đồng biến/nghịch biến, tiệm cận, dò số nghiệm PT, tách tham số $m$ (THPT). |
| 10 | `EQN` | **Phương trình** *(Equation)* | Hệ PT tuyến tính **2, 3, 4 ẩn**; PT đa thức **bậc 2, bậc 3, bậc 4** (trả về cả nghiệm thực, nghiệm phức, và tọa độ cực trị của hàm bậc 2/3). | • Giải nhanh hệ 3–4 ẩn, phương trình đặc trưng tìm trị riêng (ĐSTT), tìm cực trị đa thức (THPT). |
| 11 | `INEQ` | **Bất phương trình** *(Inequality)* | Giải BPT đa thức **bậc 2, bậc 3, bậc 4** cho 4 dấu ($>0, <0, \ge 0, \le 0$), hiển thị khoảng nghiệm chuẩn toán học. | • Xét dấu đạo hàm $f'(x)$, tìm tập xác định logarit/căn thức, bất phương trình bậc cao (THPT). |
| 12 | `RATIO` & `VERIFY` | **Tỉ lệ & Kiểm chứng** *(Ratio / Verify)* | • `RATIO`: giải tỉ lệ thức $A:B = X:D$ hoặc $A:B = C:X$.<br>• `VERIFY`: nhập đẳng thức/bất đẳng thức ($=, \neq, >, <, \ge, \le$) trả về `TRUE` / `FALSE`. | • Kiểm tra nhanh bất đẳng thức, tỉ lệ hóa học/vật lý, đối chiếu đáp án đúng/sai. |

---

## 3. Tận dụng Mã nguồn mở Đã kiểm chứng (Reuse vs. Build)

Nguyên tắc: **Không viết lại bánh xe** đối với các thuật toán toán học, thống kê, hiển thị công thức đã được cộng đồng kiểm chứng — nhưng **chỉ dùng thư viện có giấy phép rộng mở (MIT / Apache-2.0 / ISC)** để đảm bảo an toàn pháp lý tuyệt đối.

### A. Danh sách Trắng — Thư viện tái sử dụng (Verified Permissive Open-Source)

| Thành phần | Thư viện | Giấy phép | Lý do chọn & Vai trò |
| :--- | :--- | :---: | :--- |
| **Lõi tính toán nền** | `mathjs` | **Apache-2.0** | Đã kiểm chứng rộng rãi; xử lý biểu thức, số phức, ma trận, véc-tơ, đơn vị đo, đạo hàm ký hiệu cơ bản. |
| **Độ chính xác cao** | `decimal.js` | **MIT** | Tránh sai số dấu phẩy động IEEE-754 (như `0.1 + 0.2`), đạt độ chính xác nội bộ 20–28 chữ số như máy thật. |
| **Phân số chính xác (`S⇔D`)** | `fraction.js` | **MIT** | Chuyển đổi chính xác thập phân $\leftrightarrow$ phân số rút gọn bằng liên phân số. |
| **Thống kê & Phân phối** | `jstat` | **MIT** | Sẵn toàn bộ `normal.pdf/cdf/inv`, `binomial`, `poisson`, `studentt`, thống kê mô tả & hồi quy. |
| **Render Toán (LCD & Đề)** | `katex` | **MIT** | Nhanh nhất, sạch nhất, render đẹp cả công thức đề bài lẫn màn hình Natural Display. |
| **Quản lý trạng thái** | `zustand` | **MIT** | Gọn nhẹ, dễ tách state machine cho 12 mode, lịch sử, biến nhớ và đồng bộ bước học. |
| **Icon hệ thống** | `lucide-react` | **ISC** | Bộ icon vector tối giản, đồng bộ phong cách công nghiệp, 100% không dính bản quyền hãng máy tính. |
| **Giao diện & Styling** | `tailwindcss` | **MIT** | Xây hệ thống Design Token công nghiệp nhất quán (Dark/Light). |
| **Kiểm thử tự động** | `vitest` | **MIT** | Chạy unit test cho toàn bộ 12 chế độ + **auto-replay toàn bộ chuỗi phím JSON** của kho bài tập. |

> [!TIP]
> **Phần tự viết gọn bằng TypeScript sạch (~15% tổng lõi toán):** Các thuật toán đặc thù của máy tính cầm tay mà thư viện chung không đóng gói đúng hành vi máy thật:
> 1. `SOLVE` (Newton-Raphson kết hợp Brent/Secant fallback để chống phân kỳ).
> 2. Tích phân số $\int_a^b$ (Gauss-Legendre 31 điểm + Adaptive Simpson xử lý chính xác cả hàm dao động).
> 3. Đạo hàm số $\frac{d}{dx}$ (5-point central stencil chính xác cao).
> 4. Giải phương trình đa thức bậc 2, 3, 4 (công thức Cardano/Ferrari + Durand-Kerner fallback) & bộ giải Bất phương trình `INEQ` theo khoảng nghiệm.
> 5. Bộ nhận diện dạng chính xác `S⇔D` mở rộng (nhận diện phân số, bội $\pi$, và $\frac{a\sqrt{b}}{c}$ cơ bản).
> 6. Bộ trình thông dịch bảng tính mini `SPREADSHEET` (đánh giá công thức ô an toàn, không dùng `eval()`).

### B. Danh sách Đen — Tuyệt đối KHÔNG sử dụng

| Nguồn | Lý do loại bỏ |
| :--- | :--- |
| **NumWorks Epsilon** | Đã chuyển sang giấy phép độc quyền *"All Rights Reserved"* — cấm sao chép/phân phối lại. |
| **CasioEmu / ROM / Firmware dumps** | Vi phạm bản quyền phần mềm hệ thống của hãng sản xuất (nguy cơ DMCA/kiện tụng trực tiếp). |
| **Thư viện GPL / AGPL** | Có tính lây lan giấy phép (copyleft), xung đột với mục tiêu MIT sạch. |
| **Ảnh vỏ máy thật, font hãng, icon chụp lại** | Vi phạm bản quyền hình ảnh và quyền kiểu dáng công nghiệp / **Trade Dress**. |

---

## 4. Định hướng Thiết kế UI/UX: "Industrial Precision" (Sạch & Công nghiệp)

Lấy cảm hứng từ tinh thần thiết kế công nghiệp kinh điển của **Dieter Rams (Braun ET66)** và **Teenage Engineering (OP-1 / TP-7)** (tham chiếu tư duy token của các dự án mở như `rams-braun-ui` và `andeus-design`), kết hợp chuẩn giao diện web hiện đại tối giản:

1. **Khung máy (Chassis) trung lập & độc lập Trade Dress:**
   - Thiết kế khối hình học sắc sảo, viền mảnh 1px, bề mặt lì (matte anodized charcoal `#141517` ở Dark Mode / matte warm aluminum `#F4F3EF` ở Light Mode), ốc/lưới trang trí tối giản kiểu thiết bị đo đạc phòng lab — **hoàn toàn không bắt chước vỏ máy nhựa cong hay phối màu thương hiệu của hãng nào**.
2. **Kỷ luật màu sắc (Restricted Chroma Budget):**
   - Nền & phím số trung tính độ tương phản cao.
   - Chỉ sử dụng tối đa **2–3 màu nhấn chức năng có chủ đích**:
     - **Cam công nghiệp (`#F97316` / `#FF5722`)**: Phím hành động chính (`EXE`, `AC`) và viền highlight hướng dẫn bước bấm.
     - **Vàng hổ phách (`#EAB308`)**: Chức năng phụ `SHIFT` (nhãn phía trên phím).
     - **Đỏ san hô / Xanh cyan (`#EF4444` / `#38BDF8`)**: Chức năng biến `ALPHA` và trạng thái đang hoạt động.
3. **Màn hình LCD "Dot-Matrix Instrument":**
   - Viền lõm nhẹ tạo chiều sâu vật lý, nền hiển thị tương phản cao (tone xanh xám dịu kiểu LCD công nghiệp hoặc OLED tối sắc nét), thanh trạng thái rõ ràng (`SHIFT`, `ALPHA`, `DEG/RAD`, `MODE`, `S⇔D`, `STO`), công thức hiển thị qua **KaTeX**.
   - Thanh **Memory Inspector** gọn gàng ngay dưới LCD cho thấy trực tiếp biến nhớ `A–F, X, Ans` đang giữ giá trị gì.
4. **Phím bấm cơ học phẳng (Tactile Flat Keycaps):**
   - Mỗi phím có `keyId` chuẩn hóa, nhãn phụ `SHIFT`/`ALPHA` căn lưới thẳng tắp bằng font `Inter` + `JetBrains Mono`.
   - Hiệu ứng nhấn xuống thực tế (`translateY(1px)` + thay đổi bóng viền) khi click chuột, gõ bàn phím vật lý, hoặc khi chạy **Auto-Play**.
   - Hiệu ứng **Pulse Ring Highlight** phát sáng rõ ràng ở phím cần bấm kế tiếp trong chế độ hướng dẫn 2 chiều.
5. **Bố cục Split-Screen Sạch sẽ:**
   - **Trái (55–60%):** Thanh lọc gọn (Cấp học: THPT / Đại học, Chủ đề, Chế độ, Tìm kiếm) → Thẻ đề bài KaTeX → 4 đáp án tương tác → Hộp "Mẹo nhận diện" → Danh sách bước bấm có trạng thái tiến độ + nút **"Xem máy tự bấm" (Auto-Play 0.5x / 1x / 1.5x)** + nút **"Đồng bộ về đầu bước"**.
   - **Phải (40–45%, Sticky):** Thiết bị `SciCalc-Trainer` cố định theo tầm mắt, có nút chuyển nhanh chế độ **Guided (Học theo bước)** ↔ **Free Sandbox (Bấm tự do)**.

---

## 5. Khung Pháp lý Chặt chẽ & Miễn trừ Trách nhiệm

Để bảo vệ tối đa cho bạn (chủ dự án) trước mọi rủi ro về nhãn hiệu, kiểu dáng công nghiệp, bản quyền nội dung và trách nhiệm pháp lý:

1. **`LICENSE` (MIT chuẩn quốc tế):** Chứa đầy đủ điều khoản *"THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND... IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY..."*.
2. **`LEGAL.md` (Tuyên bố Pháp lý & Miễn trừ Toàn diện — Song ngữ VI/EN):**
   - **Miễn trừ liên kết nhãn hiệu (Non-Affiliation):** Khẳng định dự án là công cụ giáo dục mã nguồn mở độc lập 100%, không liên kết, không được tài trợ, chứng thực hay đại diện cho bất kỳ nhà sản xuất máy tính vật lý nào (bao gồm CASIO Computer Co., Ltd., Texas Instruments, Sharp, Canon, v.v.).
   - **Miễn trừ Trade Dress & UI:** Tuyên bố giao diện được thiết kế độc lập từ đầu (clean-room); các thuật ngữ toán học phổ quát (`SHIFT`, `ALPHA`, `CALC`, `SOLVE`, `TABLE`, `MATRIX`, `STAT`) mang tính mô tả chức năng toán học thông dụng, không mang tính độc quyền nhãn hiệu.
   - **Miễn trừ sai số toán học & mục đích thi cử:** Công cụ chỉ phục vụ luyện tập và tham khảo giáo dục; tác giả không chịu trách nhiệm đối với sai số làm tròn số học, kết quả thi cử, quyết định kỹ thuật hay thiệt hại phát sinh từ việc sử dụng phần mềm.
   - **Miễn trừ nội dung cộng đồng (User-Generated Content / DMCA):** Nếu mở nhận PR bài tập sau này, người đóng góp chịu trách nhiệm về tính nguyên bản của đề bài họ gửi lên; có quy trình gỡ bỏ ngay khi nhận phản ánh bản quyền.
3. **`THIRD_PARTY_NOTICES.md`:** Liệt kê đầy đủ tên, phiên bản và giấy phép của mọi thư viện mã nguồn mở sử dụng (`mathjs`, `katex`, `jstat`, `decimal.js`, `fraction.js`, `zustand`, `lucide-react`, `tailwindcss`).
4. **`CONTRIBUTING.md`:** Quy định bắt buộc khi đóng góp bài tập JSON: chỉ dùng câu hỏi tự biên soạn hoặc đã biến đổi số liệu/ngữ cảnh hoàn toàn, **cấm sao chép nguyên văn từ sách tham khảo hoặc khóa học thương mại**.
5. **Footer trên Website:** Hiển thị cố định dòng miễn trừ ngắn gọn (song ngữ) kèm link mở modal `LEGAL.md` / `MIT License`.

---

## 6. Kiến trúc Dự án & Lộ trình Triển khai Đề xuất

```text
C:\Projects\SciCalc-Trainer\
├── .github/workflows/deploy.yml      # Tự động test + build + deploy GitHub Pages
├── docs/RESEARCH.md                  # Lưu bản nghiên cứu này vào repo
├── LICENSE                           # MIT License
├── LEGAL.md                          # Tuyên bố pháp lý & miễn trừ trách nhiệm
├── THIRD_PARTY_NOTICES.md            # Bản quyền thư viện mã nguồn mở
├── CONTRIBUTING.md                   # Hướng dẫn đóng góp bài tập JSON sạch
├── README.md                         # Tài liệu song ngữ VI/EN
├── src/
│   ├── engine/                       # Lõi toán học thuần TypeScript (không phụ thuộc React)
│   │   ├── evaluator.ts              # COMP (mathjs + decimal.js + fraction.js + S⇔D)
│   │   ├── calculus.ts               # SOLVE, d/dx, ∫, ∑, ∏
│   │   ├── complex.ts                # CMPLX (a+bi, r∠θ, Abs, Arg, Conjg)
│   │   ├── baseN.ts                  # BASE-N (BIN/OCT/DEC/HEX + bitwise)
│   │   ├── matrix.ts                 # MATRIX 2×2..4×4 (det, inv, trn, rank, mul)
│   │   ├── vector.ts                 # VECTOR 2D/3D (dot, cross, angle, unit, abs)
│   │   ├── stats.ts                  # STAT (1-var, grouped, 2-var regressions)
│   │   ├── distributions.ts          # DIST (Normal, Binomial, Poisson, Student-t via jstat)
│   │   ├── spreadsheet.ts            # SPREADSHEET 5×45 + formula parser an toàn
│   │   ├── table.ts                  # TABLE f(x), g(x)
│   │   ├── equations.ts              # EQN (hệ 2–4 ẩn, đa thức bậc 2–4) & INEQ (bậc 2–4)
│   │   ├── utilities.ts              # RATIO, VERIFY, FACT, GCD/LCM, Pol/Rec, 47 hằng số, 40 đổi đơn vị
│   │   └── index.ts
│   ├── store/
│   │   ├── calculatorStore.ts        # State machine cho 12 modes, keypad, LCD, biến nhớ
│   │   └── trainerStore.ts           # Walkthrough state, Auto-Play, i18n, tiến độ localStorage
│   ├── components/
│   │   ├── calculator/               # Chassis, LCD (KaTeX), Mode Views, Industrial Keypad, MemoryBar
│   │   ├── walkthrough/              # ProblemFilter, ProblemCard, StepGuide, AutoPlayControls
│   │   └── layout/                   # Header (VI/EN, Theme, Sandbox), LegalFooter, LegalModal
│   ├── data/
│   │   └── problems/                 # Kho bài tập JSON song ngữ (THPT + Đại học)
│   ├── i18n/                         # Từ điển giao diện vi.ts & en.ts
│   └── types/                        # keyIds.ts, calculator.ts, problem.ts
└── tests/
    ├── engine.test.ts                # Unit test toàn bộ 12 chế độ toán học
    └── problems-replay.test.ts       # Tự động bấm lại 100% expectedKeys của mọi bài JSON
```

### Đề xuất Chặng Triển khai (để đảm bảo chất lượng & kiểm chứng 100%)

- **Chặng 1 — Nền tảng, Pháp lý & Full 12-Mode Calculator Engine:**
  - Khởi tạo `C:\Projects\SciCalc-Trainer`, tạo Private Repo `Anledinhminh/SciCalc-Trainer`, cấu hình `deploy.yml`, toàn bộ file pháp lý (`LICENSE`, `LEGAL.md`, `THIRD_PARTY_NOTICES.md`, `CONTRIBUTING.md`).
  - Xây hoàn chỉnh toàn bộ lõi toán học cho **đủ 12 chế độ** (`COMP`, `CMPLX`, `BASE-N`, `MATRIX`, `VECTOR`, `STAT`, `DIST`, `SPREADSHEET`, `TABLE`, `EQN`, `INEQ`, `RATIO`/`VERIFY` + hằng số & đổi đơn vị) và viết bộ test Vitest kiểm chứng từng chế độ.
- **Chặng 2 — Giao diện Industrial Precision UI & Hệ thống Luyện tập 2 chiều:**
  - Xây dựng giao diện máy tính phong cách công nghiệp sạch (Dark & Light Mode), bàn phím có `keyId` đầy đủ, hỗ trợ gõ bàn phím vật lý, màn hình LCD KaTeX + giao diện chuyên biệt cho từng mode (lưới Matrix, bảng Table, bảng Spreadsheet, đồ thị/khoảng nghiệm Ineq, bảng dữ liệu Stat).
  - Xây dựng giao diện Split-Screen Walkthrough song ngữ `VI / EN` với **Interactive Pulse Highlight**, **Auto-Play (0.5x/1x/1.5x)**, **Đồng bộ về đầu bước**, và **Free Sandbox**.
- **Chặng 3 — Kho Đề mẫu Toàn diện (12 bài THPT + Đại học) & Kiểm định End-to-End:**
  - Tạo sẵn **12 bài toán trắc nghiệm song ngữ VI/EN sạch** phủ cả **THPT (6–7 bài)** và **Đại học (5–6 bài)** trải dài qua các chế độ chính (`CALC`, `SOLVE`, `TABLE`, `∫`, `CMPLX`, `VECTOR Oxyz`, `MATRIX`, `EQN`, `INEQ`, `STAT`, `DIST`, `SPREADSHEET`/`∑`).
  - Chạy `vitest` kiểm tra 100% chuỗi `expectedKeys` tự bấm ra đúng kết quả + `npm run build` sạch 0 lỗi TypeScript + commit & push lên private repo.

---

### Câu hỏi nhỏ cần bạn chốt trước khi bắt đầu code:

1. **Theme mặc định:** Bạn thích giao diện mở lên mặc định là **Dark Industrial (Than lì + Cam công nghiệp kiểu Teenage Engineering / Lab)** hay **Light Braun (Nhôm ấm + Vàng/Cam kiểu Dieter Rams)** — và có nút chuyển đổi qua lại cả 2? *(Khuyến nghị: Mặc định Dark Industrial, có nút chuyển sang Light Braun).*
2. **Triển khai liền mạch 1 lượt hay chia theo mốc nghiệm thu:** Bạn muốn mình chạy liền mạch hoàn thiện cả 3 chặng (full 12 chế độ + 12 bài THPT/ĐH + full test + build + push private repo) hay dừng lại ở cuối Chặng 1 để bạn xem trước rồi mới làm UI?
