import type { CalculatorTrick } from './types';

export const TRICKS_CT2018_TOOLKIT: CalculatorTrick[] = [
  {
    id: 'trick-163-hs-hyperbolic-catenary',
    code: '163',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số VDC 9+', en: 'Advanced Functions (9+)' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Hàm Hyperbolic sinh/cosh/tanh & Độ dài dây cáp Catenary (ĐGNL / TSA)',
      en: 'Hyperbolic Functions sinh/cosh/tanh & Catenary Cable Arc Length',
    },
    trigger: {
      vi: 'Bài toán thực tế đường cong dây cáp treo, mái vòm parabol–catenary $y = a\\cosh(x/a)$ trong đề ĐGNL / TSA hỏi độ cao hoặc độ dài dây.',
      en: 'Evaluate catenary arch heights or cable arc lengths $y = a\\cosh(x/a)$ directly.',
    },
    magicNumbers: {
      vi: ['OPTN → Hàm mở rộng: sinh/cosh', 'int(sqrt(1+sinh(X/a)²), −b, b)'],
      en: ['OPTN → Extra Func: sinh/cosh', 'int(sqrt(1+sinh(X/a)²), −b, b)'],
    },
    keySequence: ['KEY_INT', 'KEY_SQRT', 'KEY_1', 'KEY_ADD', 'KEY_OPTN'],
    procedure: {
      vi: 'Mở `OPTN → Hàm mở rộng` để gọi `sinh, cosh, tanh` (và `asinh, acosh, atanh`). Với mái vòm $y = 10\\cosh(x/10)$ trên $[-10; 10]$: tính độ cao mép `10*cosh(1) = 15.4308`, và độ dài cung dây bấm `int(sqrt(1 + sinh(X/10)^2), -10, 10)` = **`23.5040`** (khớp chính xác $20\\sinh 1$)!',
      en: 'Insert `sinh`, `cosh`, `tanh` from `OPTN → Extra Functions`. For $y=10\\cosh(x/10)$ on $[-10, 10]$: `10*cosh(1) = 15.4308` and arc length `int(sqrt(1+sinh(X/10)^2), -10, 10) = 23.5040` ($= 20\\sinh 1$).',
    },
    trapWarning: {
      vi: 'Chú ý đồng nhất thức Hyperbolic là **`cosh²(x) − sinh²(x) = 1`** (dấu trừ, ngược dấu `+` của lượng giác $\\cos^2+\\sin^2=1$)!',
      en: 'Hyperbolic identity uses a **minus** sign: $\\cosh^2(x) - \\sinh^2(x) = 1$, so $1 + \\sinh^2 = \\cosh^2$.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-164-hs-ineq-domain-poly34',
    code: '164',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Đại số & Bất phương trình', en: 'Algebra & Inequalities' },
    modeFocus: 'INEQ',
    speedTag: 'fast',
    title: {
      vi: 'Tìm tập xác định hàm căn √P(x) & logarit ln(P(x)) bậc 3–4 bằng INEQ',
      en: 'Domain of Degree 3–4 Radical & Log Functions via INEQ (MENU → A)',
    },
    trigger: {
      vi: 'Tìm tập xác định của $y = \\ln(P(x))$ ($P(x) > 0$) hoặc $y = \\sqrt{P(x)}$ ($P(x) \\ge 0$) khi $P(x)$ là đa thức bậc 3 hoặc bậc 4.',
      en: 'Read exact interval domains of $\\ln(P(x))$ or $\\sqrt{P(x)}$ for cubic/quartic polynomials without sign charts.',
    },
    magicNumbers: {
      vi: ['MENU → A (phím (-))', 'Chọn bậc 3 / 4', '1: > 0 (log), 3: ≥ 0 (căn)'],
      en: ['MENU → A ((-) key)', 'Select degree 3 / 4', '1: > 0 (log), 3: ≥ 0 (sqrt)'],
    },
    keySequence: ['KEY_MODE', 'KEY_NEG', 'KEY_3', 'KEY_1', 'KEY_1', 'KEY_EXE', 'KEY_NEG', 'KEY_6', 'KEY_EXE', 'KEY_1', 'KEY_1', 'KEY_EXE', 'KEY_NEG', 'KEY_6', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → A (INEQ)`: với $y = \\ln(x^3 - 6x^2 + 11x - 6)$, chọn bậc `3` và dấu `1 (>)`, nhập `(1, -6, 11, -6)` $\\Rightarrow$ máy xuất ngay **`(1; 2) ∪ (3; +∞)`**. Với $y = \\sqrt{-x^4 + 5x^2 - 4}$, chọn bậc `4` và dấu `3 (≥)`, nhập `(-1, 0, 5, 0, -4)` $\\Rightarrow$ **`[-2; -1] ∪ [1; 2]`**!',
      en: 'Open `INEQ (MENU → A)`: enter degree-3 `>` for $\\ln(x^3-6x^2+11x-6)$ to get `(1; 2) ∪ (3; +∞)`, and degree-4 `≥` for $\\sqrt{-x^4+5x^2-4}$ (`-1, 0, 5, 0, -4`) to get `[-2; -1] ∪ [1; 2]`.',
    },
    trapWarning: {
      vi: 'Nếu căn nằm **dưới mẫu số** ($\\frac{1}{\\sqrt{P(x)}}$), bắt buộc chọn dấu **`1 (> 0)`** thay vì `3 (≥ 0)` để loại các điểm biên làm mẫu bằng `0`!',
      en: 'When the radical is in a **denominator** ($1/\\sqrt{P(x)}$), choose strict **`>`** (`1`) instead of `≥` (`3`).',
    },
    linkedProblemId: 'hs-13-ineq-poly',
  },
  {
    id: 'trick-165-hs-ineq-param-m',
    code: '165',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Đại số & Bất phương trình', en: 'Algebra & Inequalities' },
    modeFocus: 'INEQ',
    speedTag: 'clutch',
    title: {
      vi: 'Giải điều kiện tham số m (Δ ≤ 0, đơn điệu trên ℝ) trực tiếp bằng INEQ theo ẩn m',
      en: 'Solve Parameter m Conditions (Δ ≤ 0, Global Monotonicity) Directly in INEQ',
    },
    trigger: {
      vi: 'Tìm tham số $m$ để hàm bậc 3 đồng biến/nghịch biến trên $\\mathbb{R}$ (dẫn tới $\\Delta\'(m) \\le 0$) hoặc bất đẳng thức bậc 2–4 theo biến $m$.',
      en: 'Solve discriminant or polynomial inequalities in parameter $m$ cleanly without factoring errors.',
    },
    magicNumbers: {
      vi: ['Δ\' = b\'² − ac ≤ 0', 'MENU → A → 2 → 4 (≤ 0)', 'Kiểm tra thêm a = 0'],
      en: ['Δ\' = b\'² − ac ≤ 0', 'MENU → A → 2 → 4 (≤ 0)', 'Also check a = 0 case'],
    },
    keySequence: ['KEY_MODE', 'KEY_NEG', 'KEY_2', 'KEY_4', 'KEY_1', 'KEY_EXE', 'KEY_NEG', 'KEY_3', 'KEY_EXE', 'KEY_NEG', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Lập biệt thức $\\Delta\'(m) \\le 0$ (ví dụ $m^2 - 3m - 4 \\le 0$). Vào `MENU → A → 2` (bậc 2), chọn dấu `4 (≤ 0)`, nhập `(1, -3, -4)` $\\Rightarrow$ máy trả thẳng đoạn **`[-1; 4]`**! Sau đó đếm nhanh số nguyên $m \\in [-1; 4]$ là `6` giá trị.',
      en: 'Form $\\Delta\'(m) \\le 0$ (e.g. $m^2 - 3m - 4 \\le 0$), open `INEQ → 2 → 4 (≤ 0)`, and enter `(1, -3, -4)` to get `[-1; 4]` immediately.',
    },
    trapWarning: {
      vi: 'Nếu hệ số cao nhất $a$ của hàm ban đầu có chứa $m$ (như $mx^3 + \\dots$), nhớ xét riêng trường hợp **$a = 0$** ngoài kết quả `INEQ`!',
      en: 'Always test the degenerate case where the leading coefficient containing $m$ equals `0` separately.',
    },
    linkedProblemId: 'hs-13-ineq-poly',
  },
  {
    id: 'trick-166-hs-conic-ellipse-hyperbola',
    code: '166',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxy & Oxyz', en: '2D & 3D Analytic Geometry' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Hình học giải tích Oxy (CT 2018): Tâm sai e, tiêu cự & bán kính qua tiêu Elip/Hypebol',
      en: '2D Conic Sections (Ellipse & Hyperbola): Eccentricity e & Focal Radii',
    },
    trigger: {
      vi: 'Cho Elip $\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1$ hoặc Hypebol $\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=1$, tính tâm sai $e = c/a$, tiêu cự $2c$ và bán kính qua tiêu $MF_1, MF_2$.',
      en: 'Compute eccentricity $e = c/a$, focal length $2c$, and focal radii $MF_1, MF_2$ of ellipses and hyperbolas.',
    },
    magicNumbers: {
      vi: ['Elip: c=√(a²−b²), MF₁,₂ = a ± e·x_M', 'Hypebol: c=√(a²+b²), MF = |a ± e·x_M|'],
      en: ['Ellipse: c=√(a²−b²), MF₁,₂ = a ± e·x_M', 'Hyperbola: c=√(a²+b²), MF = |a ± e·x_M|'],
    },
    keySequence: ['KEY_FRAC', 'KEY_SQRT', 'KEY_2', 'KEY_5', 'KEY_SUB', 'KEY_9', 'KEY_RIGHT', 'KEY_RIGHT', 'KEY_5', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Với Elip $\\frac{x^2}{25}+\\frac{y^2}{9}=1$: bấm `sqrt(25 - 9) / 5` = **`4/5`** lưu `STO A` (chính là tâm sai $e$). Khi biết điểm $M$ có hoành độ $x_M = 2.5$, bấm ngay `5 + A * 2.5 = 7` ($MF_1$) và `5 - A * 2.5 = 3` ($MF_2$) không cần tìm $y_M$!',
      en: 'For $\\frac{x^2}{25}+\\frac{y^2}{9}=1$, compute $e = \\sqrt{25-9}/5 = 4/5$ (`STO A`). Given $x_M = 2.5$, evaluate `5 + A*2.5 = 7` ($MF_1$) and `5 - A*2.5 = 3` ($MF_2$) without solving for $y_M$.',
    },
    trapWarning: {
      vi: 'Phân biệt dấu trong $c$: Elip dùng **$c = \\sqrt{a^2 - b^2}$** ($e < 1$), còn Hypebol dùng **$c = \\sqrt{a^2 + b^2}$** ($e > 1$)!',
      en: 'Use $c = \\sqrt{a^2 - b^2}$ ($e<1$) for ellipses and $c = \\sqrt{a^2 + b^2}$ ($e>1$) for hyperbolas.',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-167-hs-triangle-heron-r',
    code: '167',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxy & Oxyz', en: '2D & 3D Analytic Geometry' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Giải tam giác trọn bộ (Heron S, bán kính R, r, góc Cosin) bằng STO A, B',
      en: 'Complete Triangle Solver (Heron S, Circumradius R, Inradius r & Angles) via STO A, B',
    },
    trigger: {
      vi: 'Biết độ dài 3 cạnh tam giác $(a, b, c)$, tính diện tích $S$, bán kính đường tròn ngoại tiếp $R$, nội tiếp $r$ và số đo góc $\\widehat{A}$ (Toán 10 CT 2018 / TSA).',
      en: 'Solve area $S$, $R$, $r$, and interior angles from 3 triangle side lengths cleanly.',
    },
    magicNumbers: {
      vi: ['p = (a+b+c)/2 → STO A', 'S = √(A(A−a)(A−b)(A−c)) → STO B', 'R = abc/(4B), r = B/A'],
      en: ['p = (a+b+c)/2 → STO A', 'S = √(A(A−a)(A−b)(A−c)) → STO B', 'R = abc/(4B), r = B/A'],
    },
    keySequence: ['KEY_SQRT', 'KEY_ALPHA', 'KEY_NEG', 'KEY_LPAREN', 'KEY_ALPHA', 'KEY_NEG', 'KEY_SUB', 'KEY_5', 'KEY_RPAREN', 'KEY_LPAREN', 'KEY_ALPHA', 'KEY_NEG', 'KEY_SUB', 'KEY_6', 'KEY_RPAREN', 'KEY_LPAREN', 'KEY_ALPHA', 'KEY_NEG', 'KEY_SUB', 'KEY_7', 'KEY_RPAREN', 'KEY_EXE', 'KEY_STO', 'KEY_ABS'],
    procedure: {
      vi: 'Với tam giác $(5, 6, 7)$: bấm `(5+6+7)/2 = 9 → STO A`. Bấm công thức Heron `sqrt(A*(A-5)*(A-6)*(A-7))` = **`6√6`** (`STO B`). Từ đó bấm 1 dòng: `5*6*7/(4*B) = 3.5722` ($R$), `B/A = 1.6330` ($r$), và ở chế độ `DEG` bấm `acos((6^2+7^2-5^2)/(2*6*7)) = 44.42°` ($\\widehat{A}$)!',
      en: 'For sides `(5, 6, 7)`: store half-perimeter `9 → A`, compute Heron `sqrt(A*(A-5)*(A-6)*(A-7)) = 6√6 → B`. Read `R = 5*6*7/(4*B) = 3.5722`, `r = B/A = 1.6330`, and `acos((6^2+7^2-5^2)/(2*6*7)) = 44.42°` (`DEG`).',
    },
    trapWarning: {
      vi: 'Kiểm tra bất đẳng thức tam giác ($a+b>c$) trước khi tính để tránh `Math ERROR` trong căn bậc hai!',
      en: 'Check the triangle inequality ($a+b>c$) first to prevent a negative radicand inside Heron\'s formula.',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-168-hs-vector-2d-oxy',
    code: '168',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxy & Oxyz', en: '2D & 3D Analytic Geometry' },
    modeFocus: 'VECTOR',
    speedTag: 'clutch',
    title: {
      vi: 'Hình học phẳng Oxy bằng VECTOR 2D (Dim = 2): Góc 2 đường thẳng & hình chiếu Proj',
      en: '2D Analytic Geometry via VECTOR (Dim = 2): Line Angles & Proj',
    },
    trigger: {
      vi: 'Tính nhanh góc giữa hai đường thẳng $\\Delta_1, \\Delta_2$, góc giữa 2 véc-tơ hoặc hình chiếu véc-tơ trong mặt phẳng **Oxy** (Toán 10 CT 2018).',
      en: 'Compute 2D vector projections, angles between lines, and perpendicular projections in `VECTOR` 2D mode.',
    },
    magicNumbers: {
      vi: ['MENU → 5 → 1 → 2 (Dim 2)', 'Angle(VctA, VctB)', 'Proj(VctA, VctB)'],
      en: ['MENU → 5 → 1 → 2 (Dim 2)', 'Angle(VctA, VctB)', 'Proj(VctA, VctB)'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_1', 'KEY_2', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_OPTN', 'KEY_3', 'KEY_SHIFT', 'KEY_RPAREN', 'KEY_OPTN', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 5 (VECTOR)`, chọn **`2`** (`2 chiều`) thay vì `3`: lưu `VctA = (3; 4)` và `VctB = (1; -2)`. Bật `DEG`: bấm `Angle(VctA,VctB)` = **`116.565°`** (với hai đường thẳng, lấy góc nhọn $180^\\circ - 116.565^\\circ = 63.435^\\circ$); bấm `Proj(VctA,VctB)` = **`(-1; 2)`**!',
      en: 'In `VECTOR`, pick dimension **`2`** for `VctA=(3,4)` and `VctB=(1,-2)`. Evaluate `Angle(VctA,VctB) = 116.565°` (acute line angle $180^\\circ - 116.565^\\circ = 63.435^\\circ$) and `Proj(VctA,VctB) = (-1; 2)`.',
    },
    trapWarning: {
      vi: 'Chế độ 2D không có tích có hướng `VctA × VctB` (vì tích có hướng chỉ định nghĩa trong 3D) — nếu muốn tính định thức $ad-bc$ hãy thêm tọa độ $z=0$ hoặc dùng `MATRIX` $2\\times 2$!',
      en: '2D vectors do not support cross products (`×`); use 2×2 `Det` in `MATRIX` for 2D signed areas.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-169-hs-ap-gp-sum-solve',
    code: '169',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Đại số – Dãy số & BPT', en: 'Algebra, Sequences & Ineq' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Cấp số cộng & Cấp số nhân (CT 2018): Tìm công bội q, số hạng n từ Sn bằng SOLVE + ∑',
      en: 'Arithmetic & Geometric Progressions: Solve Ratio q or Term Count n via SOLVE + ∑',
    },
    trigger: {
      vi: 'Cho $u_1, n, S_n$ của cấp số nhân ($n = 4, 5, 6$), tìm công bội $q$ giải phương trình bậc cao hoặc tìm số số hạng $n$ cần thiết.',
      en: 'Solve geometric ratio $q$ or term count $n$ from sum formulas $S_n$ and verify via `∑`.',
    },
    magicNumbers: {
      vi: ['SOLVE u₁·(Xⁿ−1)/(X−1) = Sₙ', 'Kiểm chéo ∑_{X=1}^n u₁·q^(X−1)'],
      en: ['SOLVE u₁·(Xⁿ−1)/(X−1) = Sₙ', 'Cross-check ∑_{X=1}^n u₁·q^(X−1)'],
    },
    keySequence: ['KEY_3', 'KEY_MUL', 'KEY_FRAC', 'KEY_X', 'KEY_POW', 'KEY_5', 'KEY_RIGHT', 'KEY_SUB', 'KEY_1', 'KEY_RIGHT', 'KEY_X', 'KEY_SUB', 'KEY_1', 'KEY_ALPHA', 'KEY_CALC', 'KEY_9', 'KEY_3', 'KEY_SHIFT', 'KEY_CALC', 'KEY_1', 'KEY_DOT', 'KEY_5', 'KEY_EXE'],
    procedure: {
      vi: 'Với CSN có $u_1 = 3, n = 5, S_5 = 93$: nhập `3*(X^5 - 1)/(X - 1) = 93`, chạy `SHIFT + CALC (SOLVE)` từ `X = 1.5` (tránh `X = 1` chia `0`) $\\Rightarrow$ **`q = 2`**. Kiểm chứng lại trong 3 giây bằng `sum(3*2^(X-1), 1, 5) = 93`!',
      en: 'For GP $u_1=3, n=5, S_5=93$, run `SOLVE` on `3*(X^5-1)/(X-1)=93` starting at `X=1.5` (avoiding `X=1`) to get `q = 2`, then confirm `sum(3*2^(X-1), 1, 5) = 93`.',
    },
    trapWarning: {
      vi: 'Với $n$ lẻ hoặc khi có thể có nghiệm âm $q < 0$, thử thêm đoán `X = -2` để kiểm tra xem có công bội âm thỏa mãn hay không!',
      en: 'Always probe a negative guess like `X = -2` too in case a negative ratio $q < 0$ is also valid.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-170-hs-newton-cooling-db',
    code: '170',
    level: 'high_school',
    categoryKey: 'ct2018_realworld',
    category: { vi: 'Toán Thực tế CT 2018', en: 'Real-World Math (2018)' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Ứng dụng Logarit CT 2018: Định luật nguội Newton, Cường độ âm dB & Độ Richter bằng SOLVE',
      en: 'Real-World Logs: Newton\'s Law of Cooling, Decibels & Richter Scale via SOLVE',
    },
    trigger: {
      vi: 'Bài toán thực tế làm nguội vật thể $T(t) = T_{\\text{mt}} + (T_0 - T_{\\text{mt}})e^{-kt}$, hoặc so sánh mức cường độ âm $L(\\text{dB})$ và năng lượng động đất Richter.',
      en: 'Solve Newton cooling schedules $T(t)=T_{\\text{env}}+(T_0-T_{\\text{env}})e^{-kt}$ or log-scale decibel/Richter ratios.',
    },
    magicNumbers: {
      vi: ['SOLVE tìm k → STO A', 'SOLVE T_mt + ΔT·e^(−A·X) = T_cần'],
      en: ['SOLVE for k → STO A', 'SOLVE T_env + ΔT·e^(−A·X) = T_target'],
    },
    keySequence: ['KEY_2', 'KEY_5', 'KEY_ADD', 'KEY_6', 'KEY_5', 'KEY_SHIFT', 'KEY_LN', 'KEY_NEG', 'KEY_X', 'KEY_MUL', 'KEY_1', 'KEY_0', 'KEY_ALPHA', 'KEY_CALC', 'KEY_6', 'KEY_0', 'KEY_SHIFT', 'KEY_CALC', 'KEY_0', 'KEY_DOT', 'KEY_0', 'KEY_5', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Nước $90^\\circ\\text{C}$ trong phòng $25^\\circ\\text{C}$ ($\\Delta T = 65$), sau $10$ phút còn $60^\\circ\\text{C}$: giải `25 + 65*e^(-X*10) = 60` bằng `SOLVE` $\\Rightarrow k = 0.061904$ (`STO A`). Để tìm lúc nguội còn $40^\\circ\\text{C}$, gõ `25 + 65*e^(-A*X) = 40`, bấm `SHIFT + CALC` rồi nhấn `=` giữ nguyên `A`, nhập đoán `X = 20` $\\Rightarrow$ **`23.69` phút**!',
      en: 'Cooling from $90^\\circ\\text{C}$ in a $25^\\circ\\text{C}$ room to $60^\\circ\\text{C}$ at $t=10$: `SOLVE` `25+65*e^(-X*10)=60` (`k=0.061904 → A`), then `SOLVE` `25+65*e^(-A*X)=40` (press `=` to keep `A`, guess `X=20`) $\\Rightarrow$ `23.69` minutes.',
    },
    trapWarning: {
      vi: 'Giữ nguyên toàn bộ chữ số của $k$ trong thanh ghi **`A`** — nếu làm tròn sớm $k \\approx 0.06$ sẽ làm lệch thời gian tới hơn 0.7 phút!',
      en: 'Keep full precision of $k$ in register `A` — rounding $k$ early shifts predicted cooling times significantly.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-171-hs-hypergeom-sum-ncr',
    code: '171',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Tổ hợp – Xác suất', en: 'Combinatorics & Probability' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Xác suất Siêu bội (rút không hoàn lại) "ít nhất k" trong 1 dòng bằng ∑ kết hợp nCr',
      en: 'Hypergeometric Probability (Without Replacement) "At Least k" in 1 Line via ∑ + nCr',
    },
    trigger: {
      vi: 'Rút không hoàn lại $m$ vật từ hộp có nhiều loại và hỏi xác suất rút được **ít nhất $k$** vật loại A (hoặc từ $a$ đến $b$ vật loại A).',
      en: 'Compute multi-term "at least $k$" without-replacement probabilities in one exact fraction line.',
    },
    magicNumbers: {
      vi: ['∑_{X=k}^{m} (aCX)·(bC(m−X)) / (NCm)', 'SHIFT + logₐ (∑)', 'SHIFT + ÷ (C)'],
      en: ['∑_{X=k}^{m} (aCX)·(bC(m−X)) / (NCm)', 'SHIFT + logₐ (∑)', 'SHIFT + ÷ (C)'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_LOGBASE', 'KEY_LPAREN', 'KEY_5', 'KEY_SHIFT', 'KEY_DIV', 'KEY_X', 'KEY_RPAREN', 'KEY_LPAREN', 'KEY_7', 'KEY_SHIFT', 'KEY_DIV', 'KEY_LPAREN', 'KEY_4', 'KEY_SUB', 'KEY_X', 'KEY_RPAREN', 'KEY_RPAREN', 'KEY_RIGHT', 'KEY_2', 'KEY_RIGHT', 'KEY_4', 'KEY_RIGHT', 'KEY_DIV', 'KEY_LPAREN', 'KEY_1', 'KEY_2', 'KEY_SHIFT', 'KEY_DIV', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Hộp có 5 bi đỏ và 7 bi xanh, rút ngẫu nhiên 4 bi, tính xác suất có **ít nhất 2 bi đỏ**: bấm nguyên 1 phân số `sum((5CX)*(7C(4-X)), 2, 4) / (12C4)` $\\Rightarrow$ máy rút gọn ra ngay **`19/33`** không cần cộng tay 3 trường hợp!',
      en: 'Drawing 4 balls from 5 red and 7 blue, compute $P(\\ge 2\\text{ red})$ in one fraction: `sum((5CX)*(7C(4-X)), 2, 4) / (12C4)` $\\Rightarrow$ exact reduced fraction **`19/33`**.',
    },
    trapWarning: {
      vi: 'Đảm bảo ở mọi giá trị `X` trong đoạn tổng, cả `X ≤ a` lẫn `m - X ≤ b` đều hợp lệ (không để `n < k` bên trong `nCr` kẻo báo `Math ERROR`)!',
      en: 'Ensure summation bounds satisfy `X <= a` and `m - X <= b` so `nCr` never receives `k > n`.',
    },
    linkedProblemId: 'hs-12-comb-prob-ncr',
  },
  {
    id: 'trick-172-hs-dms-navigation-time',
    code: '172',
    level: 'high_school',
    categoryKey: 'ct2018_realworld',
    category: { vi: 'Toán Thực tế CT 2018', en: 'Real-World Math (2018)' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Nhập & cộng trừ góc Độ–Phút–Giây (SHIFT + S⇔D) cho Trắc địa, Hàng hải & Đổi giờ',
      en: 'Degrees–Minutes–Seconds (SHIFT + S⇔D) Arithmetic for Navigation & Time',
    },
    trigger: {
      vi: 'Bài toán thực tế đo đạc góc phương vị, vĩ độ/kinh độ ($35^\\circ 24\' 18\'\'$), tính $\\sin/\\cos$ góc DMS, hoặc cộng trừ giờ–phút–giây dạng cơ số 60.',
      en: 'Compute trig functions of DMS angles or add/subtract sexagesimal degrees/hours-minutes-seconds directly.',
    },
    magicNumbers: {
      vi: ['SHIFT + S⇔D (nhập °, \', ")', 'SHIFT + S⇔D sau = (đổi sang DMS)', 'Bật DEG'],
      en: ['SHIFT + S⇔D (enter °, \', ")', 'SHIFT + S⇔D after = (to DMS)', 'Set DEG'],
    },
    keySequence: ['KEY_3', 'KEY_5', 'KEY_SHIFT', 'KEY_SD', 'KEY_2', 'KEY_4', 'KEY_SHIFT', 'KEY_SD', 'KEY_1', 'KEY_8', 'KEY_SHIFT', 'KEY_SD', 'KEY_ADD', 'KEY_1', 'KEY_8', 'KEY_SHIFT', 'KEY_SD', 'KEY_4', 'KEY_7', 'KEY_SHIFT', 'KEY_SD', 'KEY_5', 'KEY_2', 'KEY_SHIFT', 'KEY_SD', 'KEY_EXE', 'KEY_SHIFT', 'KEY_SD'],
    procedure: {
      vi: 'Bật `DEG`. Mỗi lần bấm `SHIFT + S⇔D` khi đang gõ biểu thức sẽ tự chèn tuần tự `°`, `\'`, `"` (`nextDmsSymbol`). Gõ `35°24\'18" + 18°47\'52" =` ra `54.20278°`, bấm `SHIFT + S⇔D` lần nữa để đọc chuẩn **`54° 12\' 10\'\'`**! Bấm `sin(35°24\'18") = 0.57935` trực tiếp.',
      en: 'In `DEG`, press `SHIFT + S⇔D` after each component to insert `°`, `\'`, `"` sequentially (`35°24\'18" + 18°47\'52" = 54.20278°`), then press `SHIFT + S⇔D` on the result to display **`54° 12\' 10\'\'`**.',
    },
    trapWarning: {
      vi: 'Bắt buộc máy ở chế độ **`DEG`** — nếu đang để `RAD` thì `35°` vẫn hiểu là 35 độ nhưng cần nhất quán đơn vị với đề bài!',
      en: 'Keep **`DEG`** mode active when working with degree-minute-second angles.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
  {
    id: 'trick-173-hs-table-piecewise-cont',
    code: '173',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'TABLE',
    speedTag: 'fast',
    title: {
      vi: 'Xét tính liên tục & giới hạn 1 bên hàm phân mảnh tại x₀ bằng sửa nóng TABLE 2 hàm',
      en: 'Test Piecewise Continuity & One-Sided Limits at x₀ via Dual TABLE Live-Edit',
    },
    trigger: {
      vi: 'Hàm cho bởi 2 công thức $f(x)$ khi $x < x_0$ và $g(x)$ khi $x \\ge x_0$, cần kiểm tra tính liên tục hoặc tìm tham số $m$ nối liền tại $x_0$.',
      en: 'Check left/right limit matching of piecewise-defined functions at transition point $x_0$ in one view.',
    },
    magicNumbers: {
      vi: ['TABLE f(x) & g(x) song song', 'Sửa nóng x = x₀ − 10⁻⁴', 'Sửa nóng x = x₀ + 10⁻⁴'],
      en: ['TABLE f(x) & g(x) side-by-side', 'Live-edit x = x₀ − 10⁻⁴', 'Live-edit x = x₀ + 10⁻⁴'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_FRAC', 'KEY_X', 'KEY_SQR', 'KEY_SUB', 'KEY_4', 'KEY_RIGHT', 'KEY_X', 'KEY_SUB', 'KEY_2', 'KEY_EXE', 'KEY_3', 'KEY_X', 'KEY_SUB', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập nhánh 1 `f(X) = (X^2-4)/(X-2)` và nhánh 2 `g(X) = 3X-2` vào `TABLE`, chạy đại đoạn `[1; 3]`. Trong màn hình `VIEW`, sửa nóng 2 dòng thành **`1.9999`** (đọc `3.9999` vs `3.9997`) và **`2.0001`** (đọc `4.0001` vs `4.0003`) $\\Rightarrow$ giới hạn trái–phải khớp ngay bằng **`4`**, hàm liên tục tại $x_0=2$!',
      en: 'Enter branch 1 in `f(X)` and branch 2 in `g(X)` inside `TABLE`. In `VIEW`, live-edit two rows to `1.9999` (`3.9999` vs `3.9997`) and `2.0001` (`4.0001` vs `4.0003`) to confirm both one-sided limits converge to `4`.',
    },
    trapWarning: {
      vi: 'Hàm liên tục tại $x_0$ đòi hỏi cả 3 giá trị: **giới hạn trái $=$ giới hạn phải $= f(x_0)$** — nhớ kiểm luôn giá trị tại chính $x_0$!',
      en: 'Continuity requires $\\lim_{x\\to x_0^-} = \\lim_{x\\to x_0^+} = f(x_0)$ — verify the exact value at $x_0$ too.',
    },
    linkedProblemId: 'hs-14-table-dual-fg',
  },
  {
    id: 'trick-174-hs-ratio-chained-scale',
    code: '174',
    level: 'high_school',
    categoryKey: 'ct2018_realworld',
    category: { vi: 'Toán Thực tế CT 2018', en: 'Real-World Math (2018)' },
    modeFocus: 'RATIO',
    speedTag: 'fast',
    title: {
      vi: 'Pha chế dung dịch, tỉ lệ bản đồ & quy đổi dây chuyền nhiều bước bằng RATIO + Ans',
      en: 'Multi-Step Dilution, Map Scaling & Unit Proportion Chaining via RATIO + Ans',
    },
    trigger: {
      vi: 'Tính lượng chất tan khi nâng/hạ thể tích dung dịch, quy đổi diện tích/chiều dài theo tỉ lệ bản đồ hoặc nhân chia tam suất nhiều tầng.',
      en: 'Solve multi-step dilution, scaling, and cross-proportion chains without cross-multiplication errors.',
    },
    magicNumbers: {
      vi: ['MENU → C → 2 (A:B = C:X)', 'Hỗ trợ nhập √, phân số', 'Tự lưu kết quả vào Ans'],
      en: ['MENU → C → 2 (A:B = C:X)', 'Supports √ and fractions', 'Auto-stores result to Ans'],
    },
    keySequence: ['KEY_MODE', 'KEY_LOG', 'KEY_2', 'KEY_2', 'KEY_5', 'KEY_0', 'KEY_EXE', 'KEY_1', 'KEY_5', 'KEY_EXE', 'KEY_6', 'KEY_0', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → C (RATIO)` chọn `2: A:B = C:X`. Ví dụ cần pha `600 ml` theo tỉ lệ gốc `250 ml` chứa `15 g`: nhập `250 =`, `15 =`, `600 =` $\\Rightarrow$ máy xuất **`X = 36`** (và tự lưu vào `Ans`!). Ở bước kế tiếp có thể gõ thẳng `Ans` hoặc biểu thức `sqrt(...)` ngay trong ô nhập `RATIO`!',
      en: 'Open `RATIO (MENU → C)` and choose `2: A:B = C:X`. Enter `250 =`, `15 =`, `600 =` to get `X = 36` (automatically stored in `Ans` for the next step; `RATIO` inputs also accept expressions like `Ans` or `sqrt(...)`).',
    },
    trapWarning: {
      vi: 'Khi đổi **diện tích** theo tỉ lệ bản đồ $1 : k$, tỉ số diện tích là **$1 : k^2$** (nhớ gõ `k^2`, đừng nhập nhầm `k`)!',
      en: 'For **area** scaling on a $1:k$ map, enter $k^2$ (not $k$) as the proportion factor!',
    },
    linkedProblemId: 'uni-10-ratio-verify',
  },
];
