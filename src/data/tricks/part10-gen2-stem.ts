import type { CalculatorTrick } from './types';

export const TRICKS_GEN2_STEM: CalculatorTrick[] = [
  {
    id: 'trick-148-rref-infinite-nullspace',
    code: '148',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Giải hệ vô số nghiệm & tìm cơ sở không gian nghiệm ker(A) bằng Rref(MatA)',
      en: 'Infinite Linear Systems & Nullspace Basis ker(A) via Rref(MatA)',
    },
    trigger: {
      vi: 'Hệ $AX = B$ (hoặc hệ thuần nhất $AX = 0$) có vô số nghiệm, cần đọc nghiệm tổng quát theo ẩn tự do và tìm cơ sở, số chiều $\\dim(\\ker A)$.',
      en: 'Solve underdetermined linear systems $AX=B$ or find a basis and dimension of nullspace $\\ker(A)$.',
    },
    magicNumbers: {
      vi: ['OPTN → ▼ → 6 (Rref)', 'Cột không pivot = ẩn tự do', 'Đổi dấu hệ số cột tự do'],
      en: ['OPTN → ▼ → 6 (Rref)', 'Non-pivot col = free var', 'Negate free-col entries'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_1', 'KEY_3', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_6', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập ma trận mở rộng $[A|B]$ (ví dụ $3\\times 4$: `[1,2,-1,1; 2,4,-1,3; 1,2,1,3]`) vào `MatA`, bấm `Rref(MatA)` (`OPTN → ▼ → 6`). Máy xuất $\\begin{pmatrix}1 & 2 & 0 & 2 \\\\ 0 & 0 & 1 & 1 \\\\ 0 & 0 & 0 & 0\\end{pmatrix}$. Cột 1, 3 có phần tử dẫn `1`, cột 2 tự do ($y=t$) $\\Rightarrow$ nghiệm tổng quát $(2-2t,\\; t,\\; 1)$ và cơ sở $\\ker A$ là $(-2,\\; 1,\\; 0)^T$!',
      en: 'Enter augmented matrix $[A|B]$ into `MatA` and run `Rref(MatA)`. Pivot columns (1, 3) solve in terms of free column 2 ($y=t$), yielding $(2-2t, t, 1)$ and nullspace basis $(-2, 1, 0)^T$.',
    },
    trapWarning: {
      vi: 'Nếu hàng cuối cùng có dạng `(0  0  0 | c)` với $c \\ne 0$ thì hệ **vô nghiệm** — luôn kiểm tra cột cuối trước khi đọc nghiệm tham số!',
      en: 'A bottom row `(0 0 0 | c)` with $c \\ne 0$ means **no solution**; always check the last column first.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-149-matrix-normal-eq-poly',
    code: '149',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Bình phương tối thiểu β̂ = (AᵀA)⁻¹Aᵀb & đa thức ma trận P(A) trong 1 dòng',
      en: 'One-Line Least Squares β̂ = (AᵀA)⁻¹Aᵀb & Matrix Polynomials via Trn & Identity',
    },
    trigger: {
      vi: 'Giải bài toán bình phương tối thiểu cho hệ quá định $Ax \\approx b$ (hồi quy đa biến), hoặc kiểm tra đa thức triệt tiêu Cayley–Hamilton $P(A)=0$.',
      en: 'Solve overdetermined least-squares systems $Ax \\approx b$ or evaluate matrix polynomials $P(A)$ in one expression.',
    },
    magicNumbers: {
      vi: ['OPTN → ▼ → 3 (Trn)', 'OPTN → ▼ → 4 (Identity)', '(Trn(MatA)*MatA)^(-1)*Trn(MatA)*MatB'],
      en: ['OPTN → ▼ → 3 (Trn)', 'OPTN → ▼ → 4 (Identity)', '(Trn(MatA)*MatA)^(-1)*Trn(MatA)*MatB'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_AC', 'KEY_LPAREN', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_MUL', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_SHIFT', 'KEY_POW', 'KEY_MUL', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu ma trận thiết kế `MatA` ($4\\times 2$: cột 1 toàn `1`, cột 2 là `[1,2,3,4]`) và `MatB` ($4\\times 1$: `[2,3,5,6]`). Bấm nguyên 1 dòng `(Trn(MatA)*MatA)^(-1)*Trn(MatA)*MatB` $\\Rightarrow$ ra ngay $\\hat{\\beta} = (\\frac{1}{2};\\; \\frac{7}{5})^T$! Kiểm tra định lý Cayley–Hamilton: bấm `MatA^2 - 5*MatA + 6*Identity(2)` ra ngay ma trận không `0`!',
      en: 'Store design matrix `MatA` ($4\\times 2$) and target `MatB` ($4\\times 1$). Evaluate `(Trn(MatA)*MatA)^(-1)*Trn(MatA)*MatB` to get exact $\\hat{\\beta} = (1/2, 7/5)^T$, or verify Cayley–Hamilton directly with `MatA^2 - 5*MatA + 6*Identity(2)`.',
    },
    trapWarning: {
      vi: 'Phép nhân vô hướng với đơn vị phải viết rõ **`6*Identity(2)`** (không bỏ `Identity(2)` thành cộng số `6` vào ma trận vì sẽ báo `Dimension ERROR`)!',
      en: 'Always multiply constant terms by **`Identity(n)`** (`6*Identity(2)`) — adding a scalar directly to a matrix throws `Dimension ERROR`.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-150-vector-statics-moment-axis',
    code: '150',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Cơ học & Kỹ thuật 3D', en: '3D Mechanics & Engineering' },
    modeFocus: 'VECTOR',
    speedTag: 'uni',
    title: {
      vi: 'Cơ học Kỹ thuật 3D: Phân tích lực theo trục bằng Proj & Mô-men quanh trục (r×F)·UnitV(u)',
      en: '3D Engineering Statics: Axis Force Decomposition via Proj & Axis Moment (r×F)·UnitV(u)',
    },
    trigger: {
      vi: 'Cho lực $\\vec{F}$, véc-tơ vị trí $\\vec{r}$ và trục định hướng $\\vec{u}$, cần tách lực song song/vuông góc trục và tính mô-men quanh trục $M_u$.',
      en: 'Decompose a 3D force along an arbitrary axis $\\vec{u}$ and compute the scalar moment about axis $\\vec{u}$.',
    },
    magicNumbers: {
      vi: ['F_∥ = Proj(VctA, VctB)', 'F_⊥ = VctA − Proj(...)', 'M_u = (VctC × VctA) · UnitV(VctB)'],
      en: ['F_∥ = Proj(VctA, VctB)', 'F_⊥ = VctA − Proj(...)', 'M_u = (VctC × VctA) · UnitV(VctB)'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_AC', 'KEY_LPAREN', 'KEY_OPTN', 'KEY_5', 'KEY_MUL', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_OPTN', 'KEY_DOWN', 'KEY_4', 'KEY_OPTN', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu $\\vec{F}=(10;20;-10)$ vào `VctA`, trục $\\vec{u}=(2;1;-2)$ vào `VctB`, tay đòn $\\vec{r}=(0;2;1)$ vào `VctC`. Bấm `Proj(VctA,VctB)` ra lực dọc trục $(\\frac{40}{3}; \\frac{20}{3}; -\\frac{40}{3})$, lấy `VctA - Proj(VctA,VctB)` ra lực cắt vuông góc $(-\\frac{10}{3}; \\frac{40}{3}; \\frac{10}{3})$, và bấm `(VctC×VctA)·UnitV(VctB)` ra mô-men quanh trục **`-10`**!',
      en: 'Store force $\\vec{F}$ in `VctA`, axis $\\vec{u}$ in `VctB`, and moment arm $\\vec{r}$ in `VctC`. Evaluate `Proj(VctA,VctB)` for parallel force, `VctA-Proj(VctA,VctB)` for normal force, and `(VctC×VctA)·UnitV(VctB)` for scalar axis moment `-10`.',
    },
    trapWarning: {
      vi: 'Nhớ chiều tay đòn $\\vec{r}$ phải hướng **từ điểm trên trục đến điểm đặt lực**, và thứ tự tích có hướng bắt buộc là **`r × F`** (đảo thành `F × r` sẽ sai dấu mô-men)!',
      en: 'Vector $\\vec{r}$ must point from the axis to the force application point, and cross product order must be **`r × F`**.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-151-sheet-markov-stationary',
    code: '151',
    level: 'university',
    categoryKey: 'probability',
    category: { vi: 'Xác suất Thống kê ĐH', en: 'University Probability & Stats' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'uni',
    title: {
      vi: 'Chuỗi Markov 2–3 trạng thái: Tìm phân phối dừng π = πP sau 30 bước bằng Fill Formula',
      en: '2–3 State Markov Chains: Converge to Stationary Distribution π = πP in SPREADSHEET',
    },
    trigger: {
      vi: 'Cho ma trận chuyển trạng thái $P$ và phân phối đầu $\\pi^{(0)}$, tính xác suất trạng thái ở bước $n$ và phân phối dừng $\\pi = \\pi P$.',
      en: 'Iterate state probability distributions $\\pi^{(n+1)} = \\pi^{(n)}P$ to find step-$n$ and steady-state probabilities.',
    },
    magicNumbers: {
      vi: ['A1=1, B1=0', 'A2:A30 = 0.8*A1+0.3*B1', 'B2:B30 = 0.2*A1+0.7*B1'],
      en: ['A1=1, B1=0', 'A2:A30 = 0.8*A1+0.3*B1', 'B2:B30 = 0.2*A1+0.7*B1'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Với ma trận chuyển $P=\\begin{pmatrix}0.8 & 0.2 \\\\ 0.3 & 0.7\\end{pmatrix}$, nhập trạng thái đầu `A1=1, B1=0`. Dùng `OPTN → 1 (Fill Formula)` cho `A2:A30` là `=0.8*A1+0.3*B1` (nhân cột 1 của $P$) và `B2:B30` là `=0.2*A1+0.7*B1`. Dòng 10 đã chạm `0.60078`, tới dòng 30 hội tụ chuẩn **`(0.6; 0.4)`**!',
      en: 'Enter initial state `A1=1, B1=0`, then fill `A2:A30` with `=0.8*A1+0.3*B1` and `B2:B30` with `=0.2*A1+0.7*B1` via `OPTN → 1`. Row 30 converges cleanly to stationary distribution `(0.6, 0.4)`.',
    },
    trapWarning: {
      vi: 'Lỗi rất hay gặp: nhập nhầm **hàng** của $P$ thay vì **cột** của $P$ vào công thức cập nhật ($\\pi_{n+1} = \\pi_n P$ lấy tích vô hướng với từng **cột**)!',
      en: 'Each next-state formula uses a **column** of transition matrix $P$ (for row-vector $\\pi_{n+1} = \\pi_n P$).',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-152-sheet-rk2-heun-ode',
    code: '152',
    level: 'university',
    categoryKey: 'numerical_methods',
    category: { vi: 'Phương pháp tính (ĐH)', en: 'Numerical Analysis' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'uni',
    title: {
      vi: 'Giải số PTVP chính xác bậc O(h²) bằng RK2 (Heun) dùng neo bước $E$1 & 4 cột',
      en: '2nd-Order RK2 (Heun) ODE Solver Using Step Anchor $E$1 & 4 Columns',
    },
    trigger: {
      vi: 'Giải bài toán giá trị đầu $y\'=f(x,y),\\; y(x_0)=y_0$ bằng phương pháp Runge–Kutta bậc 2 (Heun) với sai số nhỏ hơn hẳn Euler.',
      en: 'Solve ODE initial-value problems with $O(h^2)$ accuracy using Heun\'s predictor-corrector method.',
    },
    magicNumbers: {
      vi: ['E1 = h (neo $E$1)', 'C: k₁ = f(A, B)', 'D: k₂ = f(A+$E$1, B+$E$1*C)', 'B₂ = B₁+0.5*$E$1*(C₁+D₁)'],
      en: ['E1 = h (anchor $E$1)', 'C: k₁ = f(A, B)', 'D: k₂ = f(A+$E$1, B+$E$1*C)', 'B₂ = B₁+0.5*$E$1*(C₁+D₁)'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Giải $y\'=x+y, y(0)=1$ với $h=0.1$ (`E1=0.1`): nhập `A1=0, B1=1`, `C1==A1+B1`, `D1==(A1+$E$1)+(B1+$E$1*C1)`. Dùng `Fill Formula` cho hàng 2–6: `A2==A1+$E$1`, `B2==B1+0.5*$E$1*(C1+D1)`, kèm `C2:C6`, `D2:D6`. Tại $x_5=0.5$, `B6 = 1.79489` (nghiệm đúng $1.79744$, chính xác gấp ~30 lần Euler)!',
      en: 'Store `h=0.1` in `E1`, `x0=0` in `A1`, `y0=1` in `B1`, slope `k1` in `C1`, and predictor slope `k2` in `D1`. Fill rows 2–6 with `$E$1` step locks: at $x_5=0.5$, `B6 = 1.79489` vs exact `1.79744`.',
    },
    trapWarning: {
      vi: 'Trong bảng 4 cột, phải cập nhật `B2` từ `C1, D1` trước khi tính `C2, D2` dựa trên `A2, B2` mới — và luôn kiểm tra giá trị `E1` đã khóa `$E$1`!',
      en: 'Ensure `C2, D2` reference row 2 (`A2, B2`) while `B2` averages `C1` and `D1` from row 1.',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-153-sheet-secant-2step',
    code: '153',
    level: 'university',
    categoryKey: 'numerical_methods',
    category: { vi: 'Phương pháp tính (ĐH)', en: 'Numerical Analysis' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'uni',
    title: {
      vi: 'Lặp Dây cung (Secant) giải f(x)=0 không cần đạo hàm bằng công thức 2 bước Fill Formula',
      en: 'Derivative-Free Secant Root-Finder via 2-Step Fill Formula in SPREADSHEET',
    },
    trigger: {
      vi: 'Môn Phương pháp tính yêu cầu lập bảng lặp Dây cung $x_{n+1} = x_n - f(x_n)\\frac{x_n - x_{n-1}}{f(x_n)-f(x_{n-1})}$ khi $f\'(x)$ phức tạp.',
      en: 'Generate Secant root-finding iterates $x_2, x_3, \\dots$ cleanly without differentiating $f(x)$.',
    },
    magicNumbers: {
      vi: ['A1=x₀, A2=x₁', 'B1:B9 = f(A1)', 'A3:A9 = A2−B2*(A2−A1)/(B2−B1)'],
      en: ['A1=x₀, A2=x₁', 'B1:B9 = f(A1)', 'A3:A9 = A2−B2*(A2−A1)/(B2−B1)'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Giải $x^3-x-2=0$: nhập `A1=1, A2=2`, điền `B1:B2` bằng `=A1^3-A1-2`. Vào `OPTN → 1 (Fill Formula)` điền `A3:A9` bằng `=A2-B2*(A2-A1)/(B2-B1)` và `B3:B9` bằng `=A3^3-A3-2`. Đến dòng 8 (`x_7`), cột `A8` đạt **`1.5213797`** với sai số `B8 = 7×10⁻⁹`!',
      en: 'Enter `x0=1` in `A1`, `x1=2` in `A2`, and `=A1^3-A1-2` in `B1:B2`. Fill `A3:A9` with `=A2-B2*(A2-A1)/(B2-B1)` and `B3:B9` with `=A3^3-A3-2`: row 8 hits `1.5213797` ($|f|<10^{-8}$).',
    },
    trapWarning: {
      vi: 'Dừng lại ngay khi $|f(x_n)|$ chạm ngưỡng $10^{-9}$ — nếu kéo thêm quá nhiều dòng khi `B2 ≈ B1`, phép chia gần `0/0` có thể gây nhiễu số!',
      en: 'Stop once $|f(x_n)|$ converges (~$10^{-9}$), since dividing near `0/0` in subsequent rows can lose precision.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-154-dist-student-t-inv-tail',
    code: '154',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Phân phối ĐH', en: 'University Stats & Distributions' },
    modeFocus: 'DIST',
    speedTag: 'uni',
    title: {
      vi: 'Tra phân vị t_(α/2, df) mẫu nhỏ (n < 30) trực tiếp bằng Trang 3 Student-t Inv + Tail',
      en: 'Direct Small-Sample Quantile t_(α/2, df) via Page 3 Student-t Inv + Tail',
    },
    trigger: {
      vi: 'Ước lượng khoảng tin cậy mẫu nhỏ ($n < 30$, chưa biết $\\sigma$) hoặc tìm giá trị tới hạn kiểm định Student-$t$ hai phía/một phía không cần bảng giấy.',
      en: 'Find exact Student-$t$ critical quantiles for small-sample confidence intervals and hypothesis tests.',
    },
    magicNumbers: {
      vi: ['MENU → 7 → ▼ → ▼ → 1 (Student-t Inv)', 'Tail: CENTER (2 phía)', 'Tail: RIGHT (1 phía)'],
      en: ['MENU → 7 → ▼ → ▼ → 1 (Student-t Inv)', 'Tail: CENTER (2-tailed)', 'Tail: RIGHT (1-tailed)'],
    },
    keySequence: ['KEY_MODE', 'KEY_7', 'KEY_DOWN', 'KEY_DOWN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 7 (DIST)`, nhấn `▼` hai lần sang Trang 3 chọn `1: Student-t Inv`. Với KTC $95\\%$ ($df = 15$), chọn **`Tail: CENTER`**, `Area = 0.95`, `df = 15` $\\Rightarrow$ máy trả cặp đối xứng **`[-2.13145; +2.13145]`** ($t_{0.025, 15} = 2.13145$). Với kiểm định 1 phía phải $\\alpha = 0.05$, chọn **`Tail: RIGHT`**, `Area = 0.05` $\\Rightarrow$ **`1.75305`**!',
      en: 'Press `MENU → 7` then `▼` twice to page 3 and select `1: Student-t Inv`. For a 95% CI with `df=15`, set `Tail: CENTER, Area=0.95` $\\Rightarrow$ `[-2.13145; 2.13145]`. For one-sided $\\alpha=0.05$, use `Tail: RIGHT, Area=0.05` $\\Rightarrow$ `1.75305`.',
    },
    trapWarning: {
      vi: 'Bậc tự do là **`df = n − 1`** cho mẫu đơn (và `n₁ + n₂ − 2` cho 2 mẫu độc lập phương sai bằng nhau), tuyệt đối không nhập nhầm `n`!',
      en: 'Degrees of freedom for a single sample is **`df = n − 1`**, not `n`!',
    },
    linkedProblemId: 'uni-04-dist-normal',
  },
  {
    id: 'trick-155-stat-nonlinear-model-select',
    code: '155',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Kinh tế lượng', en: 'Stats & Econometrics' },
    modeFocus: 'STAT',
    speedTag: 'uni',
    title: {
      vi: 'Chọn mô hình hồi quy phi tuyến tối ưu (a+bx vs abˣ vs axᵇ vs a+b/x) theo |r|',
      en: 'Select Best Nonlinear Regression (a+bx, abˣ, axᵇ, a+b/x) by |r| & R² in STAT',
    },
    trigger: {
      vi: 'Cho bảng số liệu thực nghiệm Vật lý/Sinh học/Kinh tế và hỏi dữ liệu tuân theo quy luật tuyến tính, hàm mũ hay lũy thừa tốt nhất.',
      en: 'Compare linear, exponential ($ab^x$), power ($ax^b$), and inverse ($a+b/x$) fits on the same dataset.',
    },
    magicNumbers: {
      vi: ['STAT 7: abˣ, 8: axᵇ, 9: a+b/x', 'OPTN → 1 đổi mô hình GIỮ NGUYÊN DATA', 'So sánh |r| & r²'],
      en: ['STAT 7: abˣ, 8: axᵇ, 9: a+b/x', 'OPTN → 1 switch model KEEP DATA', 'Compare |r| & r²'],
    },
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_8', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Nhập bảng `(1, 2), (2, 8.1), (3, 17.9), (4, 32.2)` một lần duy nhất trong `STAT → 2 (a+bx)`: `OPTN → 2` cho `r = 0.9837`. Bấm **`OPTN → 1`** chuyển sang `7: y=a·b^x` (`r = 0.9799`) rồi **`8: y=a·x^b`** (dữ liệu tự giữ nguyên!) $\\Rightarrow$ `a = 2.0055, b = 2.0007, r = 0.99998`, chốt ngay quy luật bình phương $y \\approx 2x^2$!',
      en: 'Enter `(1,2)..(4,32.2)` once under `STAT → 2` (`r = 0.9837`), then switch model via `OPTN → 1` (data stays intact!) to `7: ab^x` (`r = 0.9799`) and `8: ax^b` (`a=2.0055, b=2.0007, r=0.99998`) to identify the true power law.',
    },
    trapWarning: {
      vi: 'Các mô hình `4: log` và `8: ax^b` đòi hỏi $x > 0$, còn `5: ae^(bx)`, `7: ab^x`, `8: ax^b` đòi hỏi $y > 0$ — nếu có số $0$ hoặc âm máy sẽ báo `Math ERROR`!',
      en: 'Log/power models require strictly positive $x > 0$; exponential/power models require $y > 0$.',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-156-cmplx-nth-roots-polar',
    code: '156',
    level: 'university',
    categoryKey: 'complex',
    category: { vi: 'Số phức & Giải tích Phức ĐH', en: 'Complex Analysis (Uni)' },
    modeFocus: 'CMPLX',
    speedTag: 'uni',
    title: {
      vi: 'Tìm đủ n căn bậc n của số phức (zⁿ = w) bằng r∠θ tổng quát & xoay dây chuyền Ans',
      en: 'All n Complex n-th Roots (zⁿ = w) via Polar r∠θ & Chained Ans*(1∠(360/n))',
    },
    trigger: {
      vi: 'Giải phương trình $z^n = w$ ($n = 3, 4, 5, 6$) tìm đủ $n$ căn phức trên đường tròn bán kính $\\sqrt[n]{r}$ dưới dạng đại số chính xác.',
      en: 'Compute all $n$ distinct complex $n$-th roots of $w$ in exact algebraic form without tedious trig conversions.',
    },
    magicNumbers: {
      vi: ['w → OPTN → 5 (r∠θ)', 'z₀ = r^(1/n) ∠ (θ/n)', 'Ans * (1 ∠ (360/n)) lặp ='],
      en: ['w → OPTN → 5 (r∠θ)', 'z₀ = r^(1/n) ∠ (θ/n)', 'Ans * (1 ∠ (360/n)) repeat ='],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_2', 'KEY_SHIFT', 'KEY_I', 'KEY_3', 'KEY_0', 'KEY_EXE', 'KEY_ANS', 'KEY_MUL', 'KEY_LPAREN', 'KEY_1', 'KEY_SHIFT', 'KEY_I', 'KEY_1', 'KEY_2', 'KEY_0', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Bật `DEG` trong `CMPLX`. Giải $z^3 = 8i$: đổi $8i = 8\\angle 90^\\circ$, nhập căn đầu `2∠30 =` (`SHIFT + ENG` gõ `∠`) ra ngay **$z_0 = \\sqrt{3} + i$**. Sau đó gõ `Ans*(1∠120) =` (vì $360^\\circ/3 = 120^\\circ$) rồi nhấn `=` tiếp lần nữa thu trọn **$z_1 = -\\sqrt{3} + i$** và **$z_2 = -2i$**! Kiểm tra `Ans^3 = 8i`.',
      en: 'In `CMPLX` (`DEG`), solve $z^3=8i=8\\angle 90^\\circ$: enter `2∠30 =` for $z_0 = \\sqrt{3}+i$, then evaluate `Ans*(1∠120) =` twice to generate $z_1 = -\\sqrt{3}+i$ and $z_2 = -2i$ automatically.',
    },
    trapWarning: {
      vi: 'Nhớ đảm bảo đang để đơn vị góc **`DEG`** khi xoay theo bước `360/n` (nếu đang ở `RAD`, phải dùng góc `2*pi/n`)!',
      en: 'Ensure angle mode matches your rotation increment (`DEG` for `360/n`, `RAD` for `2*pi/n`).',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-157-cmplx-parallel-impedance-pf',
    code: '157',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý & Kỹ thuật điện', en: 'Physics & Electrical Engineering' },
    modeFocus: 'CMPLX',
    speedTag: 'uni',
    title: {
      vi: 'Tổng trở nối tiếp–song song & hệ số công suất cos φ mạch AC 3 nhánh bằng STO A,B,C',
      en: 'Series-Parallel AC Impedance & Power Factor cos φ via Complex Registers A, B, C',
    },
    trigger: {
      vi: 'Tính tổng trở tương đương $Z_{\\text{eq}} = (Z_1 \\parallel Z_2) + Z_3$ và hệ số công suất $\\cos\\varphi$ của mạch điện xoay chiều nhiều nhánh phức.',
      en: 'Compute equivalent impedance $Z_{\\text{eq}}$ of series-parallel AC branches and overall power factor $\\cos\\varphi$.',
    },
    magicNumbers: {
      vi: ['STO A, B, C (lưu số phức)', '(A⁻¹ + B⁻¹)⁻¹ + C', 'cos(arg(Ans))'],
      en: ['STO A, B, C (complex regs)', '(A⁻¹ + B⁻¹)⁻¹ + C', 'cos(arg(Ans))'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_LPAREN', 'KEY_ALPHA', 'KEY_NEG', 'KEY_SHIFT', 'KEY_POW', 'KEY_ADD', 'KEY_ALPHA', 'KEY_ABS', 'KEY_SHIFT', 'KEY_POW', 'KEY_RPAREN', 'KEY_SHIFT', 'KEY_POW', 'KEY_ADD', 'KEY_ALPHA', 'KEY_LOG', 'KEY_EXE'],
    procedure: {
      vi: 'Trong `CMPLX` (`DEG`), lưu `6+8i → STO A`, `10-10i → STO B`, `4 → STO C`. Bấm `(A^(-1)+B^(-1))^(-1)+C =` ra ngay $Z_{\\text{eq}} = 12.4615 + 2.3077i$ (bấm `OPTN → 5` đọc **`12.6734 ∠ 10.4915°`**). Tiếp tục bấm `cos(arg(Ans)) =` (`OPTN → 1` gọi `arg`) đọc ngay hệ số công suất **`cos φ = 0.9833`**!',
      en: 'In `CMPLX` (`DEG`), store `Z1=6+8i → A`, `Z2=10-10i → B`, `Z3=4 → C`. Evaluate `(A^(-1)+B^(-1))^(-1)+C` for `12.4615+2.3077i` (`12.6734∠10.4915°`), then run `cos(arg(Ans))` for power factor `0.9833`.',
    },
    trapWarning: {
      vi: 'Kiểm tra `ImP(Z_eq)` dương hay âm để kết luận tính chất mạch: **dương** là cảm kháng (trễ pha), **âm** là dung kháng (sớm pha)!',
      en: 'Check the sign of `ImP(Z_eq)` to identify inductive (`> 0`, lagging) vs capacitive (`< 0`, leading) behavior.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
  {
    id: 'trick-158-basen-ipv4-subnet-mixed',
    code: '158',
    level: 'university',
    categoryKey: 'cs_basen',
    category: { vi: 'Toán rời rạc & Tin học', en: 'Discrete Math & CS' },
    modeFocus: 'BASE_N',
    speedTag: 'uni',
    title: {
      vi: 'Tính nhanh Network ID, Broadcast & Wildcard Mask IPv4 bằng tiền tố hỗn hợp d/h/b',
      en: 'Rapid IPv4 Network ID, Broadcast & Wildcard Mask via Mixed d/h/b Prefixes',
    },
    trigger: {
      vi: 'Cho địa chỉ IPv4 dạng thập phân và Subnet Mask dạng nhị phân/CIDR `/27`, cần tìm nhanh octet Network ID, Broadcast ID và Wildcard không cần đổi hệ qua lại.',
      en: 'Compute IPv4 Network ID and Broadcast octets directly by mixing decimal, binary, and hex literals in one expression.',
    },
    magicNumbers: {
      vi: ['OPTN → ▼ → 1..4 (d/h/b/o)', 'Net = d195 AND b11100000', 'Bcast = d195 OR (NOT b11100000 AND hFF)'],
      en: ['OPTN → ▼ → 1..4 (d/h/b/o)', 'Net = d195 AND b11100000', 'Bcast = d195 OR (NOT b11100000 AND hFF)'],
    },
    keySequence: ['KEY_MODE', 'KEY_3', 'KEY_SQR', 'KEY_OPTN', 'KEY_DOWN', 'KEY_1', 'KEY_1', 'KEY_9', 'KEY_5', 'KEY_OPTN', 'KEY_1', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_1', 'KEY_1', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_0', 'KEY_0', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Trong `BASE-N` (`DEC`), muốn tìm Network ID cho octet `195` dưới mặt nạ `/27` (`11100000`): mở `OPTN → ▼` chọn tiền tố `d` và `b`, gõ thẳng `d195 AND b11100000 =` $\\Rightarrow$ **`192`**. Tìm Broadcast: gõ `d195 OR (NOT b11100000 AND hFF) =` $\\Rightarrow$ **`223`**!',
      en: 'In `BASE-N` (`DEC`), insert `d` and `b` prefixes via `OPTN → ▼`: evaluate `d195 AND b11100000` for Network octet **`192`**, and `d195 OR (NOT b11100000 AND hFF)` for Broadcast **`223`**.',
    },
    trapWarning: {
      vi: 'Toán tử **`NOT`** trong `BASE-N` đảo toàn bộ 32 bit — bắt buộc phải **`AND hFF`** khi tính Wildcard / Broadcast của từng octet 8-bit!',
      en: '`NOT` flips all 32 bits, so always mask with **`AND hFF`** when computing 8-bit IPv4 octets!',
    },
    linkedProblemId: 'uni-08-base-n-hex-bit',
  },
  {
    id: 'trick-159-basen-bitmask-xnor-neg',
    code: '159',
    level: 'university',
    categoryKey: 'cs_basen',
    category: { vi: 'Toán rời rạc & Tin học', en: 'Discrete Math & CS' },
    modeFocus: 'BASE_N',
    speedTag: 'uni',
    title: {
      vi: 'Cờ Bitmask nhúng, so khớp bit XNOR & trích bit 1 thấp nhất x AND NEG x',
      en: 'Embedded Bitmask Flags, Bit-Match via XNOR & Lowest-Set-Bit x AND NEG x',
    },
    trigger: {
      vi: 'Kiểm tra bit giống nhau giữa hai thanh ghi (`XNOR`), hoặc tìm giá trị bit `1` thấp nhất (`lowbit`) của số nguyên trong thuật toán BIT / lập trình nhúng.',
      en: 'Compare register bit-equality with `XNOR` or extract the lowest set bit (`lowbit`) using two\'s complement `NEG`.',
    },
    magicNumbers: {
      vi: ['OPTN → 5 (XNOR)', 'OPTN → 6 (NEG)', 'x AND NEG x (lowbit)'],
      en: ['OPTN → 5 (XNOR)', 'OPTN → 6 (NEG)', 'x AND NEG x (lowbit)'],
    },
    keySequence: ['KEY_MODE', 'KEY_3', 'KEY_LOG', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_1', 'KEY_0', 'KEY_1', 'KEY_1', 'KEY_0', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_OPTN', 'KEY_1', 'KEY_OPTN', 'KEY_6', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_1', 'KEY_0', 'KEY_1', 'KEY_1', 'KEY_0', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Trong `BASE-N` (`BIN`): tìm bit `1` thấp nhất của `10110100` bằng công thức **`b10110100 AND NEG b10110100`** (`OPTN → 6` gọi `NEG`) $\\Rightarrow$ kết quả **`100`** (`DEC = 4`). Kiểm tra 2 byte có khớp 100% từng bit không: **`(hA5 XNOR hA5) AND hFF`** (`OPTN → 5` gọi `XNOR`) $\\Rightarrow$ **`FF`** (tất cả 8 bit đều khớp `1`)!',
      en: 'In `BASE-N`, compute `b10110100 AND NEG b10110100` (`OPTN → 6`) to isolate lowest set bit `100` (`4`), and evaluate `(hA5 XNOR hA5) AND hFF` (`OPTN → 5`) to confirm an all-ones `FF` byte match.',
    },
    trapWarning: {
      vi: 'Thứ tự ưu tiên: **`AND` chạy trước `OR / XOR / XNOR`** — luôn bọc ngoặc quanh `(A XNOR B)` trước khi `AND hFF`!',
      en: '`AND` binds tighter than `XNOR`/`OR`/`XOR` — wrap `(A XNOR B)` in parentheses before masking with `AND hFF`.',
    },
    linkedProblemId: 'uni-08-base-n-hex-bit',
  },
  {
    id: 'trick-160-uni-singular-tanh-sinh',
    code: '160',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Tích phân suy rộng loại 2 kỳ dị biên (1/√x, ln x, 1/√(1−x²)): Bấm thẳng cận bằng Tanh-Sinh',
      en: 'Endpoint-Singular Improper Integrals: Direct Exact Bounds via G7-K15 + Tanh-Sinh',
    },
    trigger: {
      vi: 'Tích phân suy rộng loại 2 có hàm tiến ra vô cực ngay tại cận như $\\int_0^1 \\frac{dx}{\\sqrt{x}}$, $\\int_0^1 \\ln x\\,dx$, $\\int_0^1 \\frac{dx}{\\sqrt{1-x^2}}$.',
      en: 'Evaluate convergent Type-2 improper integrals with integrable endpoint singularities at exact bounds.',
    },
    magicNumbers: {
      vi: ['Nhập thẳng cận kỳ dị (0 hoặc 1)', 'Lõi tự chuyển Tanh-Sinh', 'Độ chính xác ~10⁻⁸'],
      en: ['Enter singular bound (0 or 1)', 'Auto Tanh-Sinh quadrature', 'Accuracy ~10⁻⁸'],
    },
    keySequence: ['KEY_INT', 'KEY_1', 'KEY_DIV', 'KEY_SQRT', 'KEY_X', 'KEY_RPAREN', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Không cần dịch cận thủ công `a + 10⁻⁶` (vốn làm $1/\\sqrt{x}$ sai thành `1.998`!). Nhờ lõi cầu phương **Double-Exponential Tanh-Sinh** tích hợp sẵn trong `SC-X1`, hãy nhập **thẳng cận kỳ dị** `int(1/sqrt(X), 0, 1)` $\\Rightarrow$ **`2`**, `int(ln(X), 0, 1)` $\\Rightarrow$ **`-1`**, `int(1/sqrt(1-X^2), 0, 1)` $\\Rightarrow$ **`1.57079632`** ($\\frac{\\pi}{2}$)!',
      en: 'Do not manually shift bounds (which skews $1/\\sqrt{x}$ to `1.998`). `SC-X1` automatically engages Double-Exponential Tanh-Sinh quadrature: enter exact bounds directly to get `int(1/sqrt(X),0,1) = 2`, `int(ln(X),0,1) = -1`, and `int(1/sqrt(1-X^2),0,1) = 1.57079632` ($\\pi/2$).',
    },
    trapWarning: {
      vi: 'Nếu điểm kỳ dị nằm **chính giữa** đoạn tích phân (như $\\int_{-1}^1 x^{-2/3}dx$), hãy tách đôi tại `0` thành 2 tích phân cộng lại để Tanh-Sinh xử lý đúng tại biên!',
      en: 'If the singularity sits **inside** $(a, b)$, split the integral at the singular point so it becomes an endpoint.',
    },
    linkedProblemId: 'uni-07-improper-int',
  },
  {
    id: 'trick-161-uni-microecon-elasticity-mrmc',
    code: '161',
    level: 'university',
    categoryKey: 'econ_finance',
    category: { vi: 'Kinh tế học & Tài chính ĐH', en: 'Economics & Finance (Uni)' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Kinh tế vi mô: Độ co giãn cầu Ed = (p/Q)·dQ/dp & tối ưu lợi nhuận (MR = MC) bằng d/dx + SOLVE',
      en: 'Microeconomics: Price Elasticity Ed = (p/Q)·dQ/dp & Profit Max (MR = MC) via d/dx + SOLVE',
    },
    trigger: {
      vi: 'Tính độ co giãn cầu theo giá $E_d$ tại mức giá $p_0$, hoặc tìm sản lượng tối đa hóa lợi nhuận $\\pi(q) = R(q) - C(q)$ mà không cần đạo hàm tay biểu thức phức tạp.',
      en: 'Compute point price elasticity of demand or profit-maximizing output $q^*$ directly with numerical derivatives.',
    },
    magicNumbers: {
      vi: ['Ed = (p₀/Q(p₀))·diff(Q(X), p₀)', 'SOLVE diff(R(X)−C(X), X) = 0'],
      en: ['Ed = (p₀/Q(p₀))·diff(Q(X), p₀)', 'SOLVE diff(R(X)−C(X), X) = 0'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_LPAREN', 'KEY_8', 'KEY_0', 'KEY_SUB', 'KEY_0', 'KEY_DOT', 'KEY_5', 'KEY_X', 'KEY_RPAREN', 'KEY_X', 'KEY_SUB', 'KEY_LPAREN', 'KEY_2', 'KEY_0', 'KEY_0', 'KEY_ADD', 'KEY_2', 'KEY_0', 'KEY_X', 'KEY_RPAREN', 'KEY_RIGHT', 'KEY_X', 'KEY_ALPHA', 'KEY_CALC', 'KEY_0', 'KEY_SHIFT', 'KEY_CALC', 'KEY_1', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Với hàm cầu $Q(p) = 100 - 2p^2$ tại $p=5$, bấm `(5/(100-2*5^2))*diff(100-2*X^2, 5)` = **`-2`** (cầu co giãn mạnh). Tìm sản lượng tối ưu khi $\\pi(q) = (80-0.5q)q - (200+20q+0.1q^2)$: gõ thẳng `diff(R(X)-C(X), X) = 0` và chạy `SHIFT + CALC (SOLVE)` từ `X = 10` $\\Rightarrow$ **`q* = 50`**!',
      en: 'For $Q(p)=100-2p^2$ at $p=5$, `(5/(100-2*5^2))*diff(100-2*X^2, 5) = -2`. To maximize $\\pi(q)$, run `SOLVE` directly on `diff((80-0.5*X)*X - (200+20*X+0.1*X^2), X) = 0` to get `q* = 50`.',
    },
    trapWarning: {
      vi: 'Phải kiểm tra điều kiện bậc hai $\\pi\'\'(q^*) < 0$ (lợi nhuận thực sự đạt cực đại chứ không phải cực tiểu chi phí) bằng cách thử `CALC` quanh $q^* \\pm 1$!',
      en: 'Verify $\\pi(q^*)$ is indeed a maximum (not a minimum) by comparing $\\pi(q^* \\pm 1)$.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-162-uni-eng-codata-conv',
    code: '162',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý, Hóa & Kỹ thuật', en: 'Physics, Chem & Engineering' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Đọc thẳng đơn vị kỹ thuật nm / μm / kHz / kPa bằng ENG (SHIFT+ENG) + CODATA & CONV',
      en: 'Direct SI Engineering Prefixes (nm, μm, kHz, kPa) via ENG / ←ENG + CODATA & CONV',
    },
    trigger: {
      vi: 'Tính toán Vật lý, Điện tử hoặc Hóa lý ra số quá nhỏ/lớn (`4.959×10⁻⁷ m`, `253312.5 Pa`) và cần đọc ngay theo tiền tố kỹ thuật `nm, μm, MHz, kPa`.',
      en: 'Shift scientific results across powers of $10^{\\pm 3k}$ to read `nm, μm, MHz, kPa` instantly without counting decimal places.',
    },
    magicNumbers: {
      vi: ['SHIFT + 7 (CODATA)', 'SHIFT + 8 (CONV)', 'ENG / SHIFT+ENG (10^3k)'],
      en: ['SHIFT + 7 (CODATA)', 'SHIFT + 8 (CONV)', 'ENG / SHIFT+ENG (10^3k)'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_7', 'KEY_EXE', 'KEY_I', 'KEY_SHIFT', 'KEY_I'],
    procedure: {
      vi: 'Tính bước sóng photon $2.5\\text{ eV}$ bằng hằng số CODATA (`SHIFT + 7`): `h * c0 / (2.5 * eV) = 4.9594×10⁻⁷ m`. Nhấn phím **`ENG`** để dịch chuẩn sang **`495.94 × 10⁻⁹`** (**`495.94 nm`**), nhấn **`SHIFT + ENG`** để lùi thành **`0.4959 × 10⁻⁶`** (**`0.496 μm`**). Tương tự, đổi `2.5 atm` sang Pa qua `SHIFT + 8 (CONV)` được `253312.5`, nhấn `ENG` đọc ngay **`253.31 × 10³ Pa`** (`253.31 kPa`)!',
      en: 'Compute photon wavelength $hc_0/(2.5\\,\\text{eV})$ using `SHIFT + 7` (`4.9594×10⁻⁷ m`), press **`ENG`** to read `495.94 × 10⁻⁹` (`495.94 nm`) or **`SHIFT + ENG`** for `0.4959 × 10⁻⁶` (`μm`). Convert `2.5 atm` via `SHIFT + 8` and press `ENG` for `253.31 × 10³ Pa` (`253.31 kPa`).',
    },
    trapWarning: {
      vi: 'Phím `ENG` chỉ dịch bậc mũ khi vừa bấm `=` xong ở chế độ `COMP` (nếu bấm trước khi ra kết quả trong `CMPLX` nó sẽ gõ chữ `i`)!',
      en: '`ENG` shifts engineering exponents on an evaluated numeric result in `COMP` mode.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
];
