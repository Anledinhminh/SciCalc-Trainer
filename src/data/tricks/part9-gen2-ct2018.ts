import type { CalculatorTrick } from './types';

export const TRICKS_GEN2_CT2018: CalculatorTrick[] = [
  {
    id: 'trick-133-rref-oxyz-plane-intersection',
    code: '133',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'MATRIX',
    speedTag: 'clutch',
    title: {
      vi: 'Tìm PT tham số giao tuyến 2 mặt phẳng Oxyz trong 15s bằng Rref (2×4)',
      en: 'Parametric Intersection Line of Two 3D Planes in 15s via 2×4 Rref',
    },
    trigger: {
      vi: 'Cho hai mặt phẳng cắt nhau $(P): a_1x+b_1y+c_1z=d_1$ và $(Q): a_2x+b_2y+c_2z=d_2$, tìm ngay điểm đi qua và VTCP đường thẳng giao tuyến $\\Delta$.',
      en: 'Given two intersecting planes $(P)$ and $(Q)$ in 3D, extract a point and direction vector of their intersection line.',
    },
    magicNumbers: {
      vi: ['MatA 2×4', 'OPTN → ▼ → 6 (Rref)', 'z = t (cột 3 đổi dấu)'],
      en: ['MatA 2×4', 'OPTN → ▼ → 6 (Rref)', 'z = t (negate col 3)'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_1', 'KEY_2', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_6', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 4 (MATRIX)`, tạo `MatA` cỡ `2×4` chứa hệ số hai mặt phẳng (cột 4 là vế phải $d_i$). Ví dụ $(P): x+y+z=3$ và $(Q): x-y+2z=2$: bấm `Rref(MatA)` (`OPTN → ▼ → 6`) ra $\\begin{pmatrix}1 & 0 & 3/2 & 5/2 \\\\ 0 & 1 & -1/2 & 1/2\\end{pmatrix}$. Cho $z = 2t$, đọc ngay điểm đi qua $(\\frac{5}{2}; \\frac{1}{2}; 0)$ và VTCP $\\vec{u} = (-3; 1; 2)$!',
      en: 'Define a `2×4` `MatA` with RHS in column 4 and run `Rref(MatA)` (`OPTN → ▼ → 6`). For $x+y+z=3$ and $x-y+2z=2$, `Rref` yields $\\begin{pmatrix}1 & 0 & 3/2 & 5/2 \\\\ 0 & 1 & -1/2 & 1/2\\end{pmatrix}$: setting $z=2t$ immediately gives point $(\\frac{5}{2}, \\frac{1}{2}, 0)$ and direction $(-3, 1, 2)$.',
    },
    trapWarning: {
      vi: 'Nhớ chuyển hằng số tự do $D$ sang **vế phải** ($ax+by+cz = -D$) trước khi nhập vào cột 4, và luôn **đổi dấu** hệ số cột $z$ khi rút $x, y$ theo $z = t$!',
      en: 'Move constant terms to the **RHS** ($ax+by+cz=-D$) in column 4, and remember to **negate** column 3 entries when solving $x, y$ in terms of $z = t$.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-134-rref-chem-balancing',
    code: '134',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Tỉ lệ thức – Lý / Hóa', en: 'Ratios – Physics & Chem' },
    modeFocus: 'MATRIX',
    speedTag: 'clutch',
    title: {
      vi: 'Cân bằng PT phản ứng Hóa học phức tạp (4 chất) bằng Rref (3×4)',
      en: 'Balance Complex 4-Species Chemical Reactions via 3×4 Rref',
    },
    trigger: {
      vi: 'Cân bằng phản ứng oxi hóa–khử nhiều chất dạng $a\\,\\text{FeS}_2 + b\\,\\text{O}_2 \\to c\\,\\text{Fe}_2\\text{O}_3 + d\\,\\text{SO}_2$ bằng bảo toàn nguyên tố.',
      en: 'Balance multi-species redox equations via element conservation without trial-and-error.',
    },
    magicNumbers: {
      vi: ['MatA 3×4 (bảo toàn 3 nguyên tố)', 'Rref(MatA)', 'Quy đồng mẫu cột 4'],
      en: ['MatA 3×4 (3 element rows)', 'Rref(MatA)', 'Clear denominators in col 4'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_1', 'KEY_3', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_6', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Lập 3 phương trình bảo toàn Fe, S, O với chất tham gia mang dấu `+`, sản phẩm mang dấu `-`: hàng 1 `[1, 0, -2, 0]`, hàng 2 `[2, 0, 0, -1]`, hàng 3 `[0, 2, -3, -2]`. Bấm `Rref(MatA)`: cột 4 ra ngay $(-\\frac{1}{2}, -\\frac{11}{8}, -\\frac{1}{4})^T$. Chọn hệ số chất cuối $d = 8$ (mẫu chung), đổi dấu cột 4 đọc bộ nguyên `4 : 11 : 2 : 8`!',
      en: 'Enter element conservation rows (`+` reactants, `-` products) into `3×4` `MatA` and run `Rref(MatA)`. Column 4 returns $(-1/2, -11/8, -1/4)^T$; clearing denominator `8` yields exact integer coefficients `4 : 11 : 2 : 8`.',
    },
    trapWarning: {
      vi: 'Nếu phản ứng có $k$ chất, ma trận bảo toàn cần có **hạng bằng $k - 1$** (với 4 chất thì `Rank = 3`); nếu thiếu hàng độc lập hãy bổ sung bảo toàn điện tích!',
      en: 'For $k$ species, the conservation matrix needs rank $k-1$ (add charge balance for ionic equations if needed).',
    },
    linkedProblemId: 'uni-02-matrix-det',
  },
  {
    id: 'trick-135-vector-proj-decomp-oxyz',
    code: '135',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'VECTOR',
    speedTag: 'fast',
    title: {
      vi: 'Chiếu trực giao tức thì bằng Proj(VctA,VctB) & tách $v_\\perp = v - \\text{Proj}$ trong 1 dòng',
      en: 'Instant Orthogonal Projection Proj(VctA,VctB) & Perpendicular Component in 1 Line',
    },
    trigger: {
      vi: 'Tìm hình chiếu $H$ của điểm $M$ lên đường thẳng $d(A, \\vec{u})$ trong Oxyz hoặc tách véc-tơ thành thành phần song song & vuông góc.',
      en: 'Find orthogonal projection $H$ of point $M$ onto line $d(A, \\vec{u})$ or decompose vectors in one line.',
    },
    magicNumbers: {
      vi: ['OPTN → ▼ → 5 (Proj)', 'H = VctC + Proj(VctA,VctB)', 'v_⊥ = VctA − Proj(...)'],
      en: ['OPTN → ▼ → 5 (Proj)', 'H = VctC + Proj(VctA,VctB)', 'v_⊥ = VctA − Proj(...)'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_5', 'KEY_OPTN', 'KEY_3', 'KEY_SHIFT', 'KEY_RPAREN', 'KEY_OPTN', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu `VctA` = $\\vec{AM}=(3;4;5)$, `VctB` = $\\vec{u}=(1;2;2)$, `VctC` = $\\vec{OA}=(1;0;-1)$. Trong màn hình tính `VECTOR`, gọi `Proj(VctA,VctB)` (`OPTN → ▼ → 5`) ra $(\\frac{7}{3};\\frac{14}{3};\\frac{14}{3})$. Bấm `VctC+Proj(VctA,VctB)` đọc thẳng tọa độ $H(\\frac{10}{3};\\frac{14}{3};\\frac{11}{3})$, còn `VctA-Proj(VctA,VctB)` ra ngay $v_\\perp = (\\frac{2}{3};-\\frac{2}{3};\\frac{1}{3})$!',
      en: 'Store $\\vec{AM}=(3,4,5)$ in `VctA`, $\\vec{u}=(1,2,2)$ in `VctB`, and $\\vec{OA}=(1,0,-1)$ in `VctC`. Evaluate `VctC+Proj(VctA,VctB)` (`OPTN → ▼ → 5`) directly for $H(\\frac{10}{3}; \\frac{14}{3}; \\frac{11}{3})$ and `VctA-Proj(VctA,VctB)` for the perpendicular component.',
    },
    trapWarning: {
      vi: 'Thứ tự đối số chuẩn là `Proj(véc-tơ cần chiếu, véc-tơ phương)` — đảo ngược hai véc-tơ sẽ chiếu nhầm phương!',
      en: 'Keep exact argument order: `Proj(sourceVector, ontoDirectionVector)`.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-136-vector-angle-bisector-oxyz',
    code: '136',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'VECTOR',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm VTCP đường phân giác trong/ngoài Oxyz bằng UnitV(VctA) ± UnitV(VctB)',
      en: '9+ Trick: 3D Angle Bisector Direction Vectors via UnitV(VctA) ± UnitV(VctB)',
    },
    trigger: {
      vi: 'Cho $\\triangle ABC$ hoặc hai đường thẳng cắt nhau $d_1, d_2$ trong Oxyz, tìm véc-tơ chỉ phương đường phân giác trong (hoặc ngoài) góc tạo bởi $\\vec{u}, \\vec{v}$.',
      en: 'Find internal/external angle bisector direction vectors of two 3D rays or triangle sides.',
    },
    magicNumbers: {
      vi: ['OPTN → ▼ → 4 (UnitV)', 'Trong: UnitV(A) + UnitV(B)', 'Ngoài: UnitV(A) − UnitV(B)'],
      en: ['OPTN → ▼ → 4 (UnitV)', 'Internal: UnitV(A) + UnitV(B)', 'External: UnitV(A) − UnitV(B)'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_4', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_ADD', 'KEY_OPTN', 'KEY_DOWN', 'KEY_4', 'KEY_OPTN', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu $\\vec{AB}=(3;4;0)$ vào `VctA` và $\\vec{AC}=(0;0;5)$ vào `VctB`. Bấm `UnitV(VctA)+UnitV(VctB)` (`OPTN → ▼ → 4`) ra ngay véc-tơ phân giác trong $(\\frac{3}{5}; \\frac{4}{5}; 1)$ (nhân `5` cho bộ nguyên $(3;4;5)$). Kiểm chứng lại bằng `Angle(VctA, VctAns) = 45°` (chia đôi đúng góc $90^\\circ$)!',
      en: 'Store $\\vec{AB}=(3,4,0)$ and $\\vec{AC}=(0,0,5)$ in `VctA, VctB`. Compute `UnitV(VctA)+UnitV(VctB)` for the internal bisector $(\\frac{3}{5}; \\frac{4}{5}; 1)$ (or subtract for external), and confirm with `Angle(VctA, VctAns) = 45°`.',
    },
    trapWarning: {
      vi: 'Để tìm đúng **phân giác trong** của $\\widehat{BAC}$, hai véc-tơ đầu vào bắt buộc phải **cùng xuất phát từ đỉnh $A$** ($\\vec{AB}$ và $\\vec{AC}$)!',
      en: 'Both vectors must originate at vertex $A$ ($\\vec{AB}$ and $\\vec{AC}$) for `+` to yield the internal bisector.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-137-sheet-declining-loan-absref',
    code: '137',
    level: 'high_school',
    categoryKey: 'ct2018_realworld',
    category: { vi: 'Toán Thực tế CT 2018', en: 'Real-World Math (2018)' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'clutch',
    title: {
      vi: 'Lập lịch trả góp dư nợ giảm dần (12–36 kỳ) & tổng lãi bằng $E$1 + Fill Formula',
      en: 'Declining-Balance Loan Amortization (12–36 Periods) via $E$1 + Fill Formula',
    },
    trigger: {
      vi: 'Vay vốn $P$ triệu trả gốc đều mỗi tháng trong $n$ tháng theo **dư nợ giảm dần** với lãi suất $r\\%/$tháng, cần biết lãi tháng thứ $k$ và tổng tiền phải trả.',
      en: 'Compute monthly interest and cumulative payments for declining-balance amortized loans.',
    },
    magicNumbers: {
      vi: ['OPTN → 4 (khóa ô tuyệt đối)', 'OPTN → 1 (Fill Formula)', 'SUM(B1:B12)'],
      en: ['OPTN → 4 (lock abs cell)', 'OPTN → 1 (Fill Formula)', 'SUM(B1:B12)'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → B (SPREADSHEET)`: đặt lãi suất `0.01` vào `E1`, gốc trả đều `10` vào `E2`. Dòng 1: `A1=120` (dư nợ), `B1==A1*$E$1` (`1.2`), `C1==$E$2+B1`. Dùng `OPTN → 1 (Fill Formula)` kéo `A2:A12` (`=A1-$E$2`), `B2:B12` (`=A2*$E$1`), `C2:C12` (`=$E$2+B2`). Tại dòng 13 dùng `=SUM(B1:B12)` đọc ngay **tổng lãi `7.8`** và **tổng trả `127.8`**!',
      en: 'Store rate `0.01` in `E1` and fixed principal `10` in `E2`. Set `A1=120`, `B1==A1*$E$1`, `C1==$E$2+B1`, then use `OPTN → 1 (Fill Formula)` down to row 12 with `$E$1, $E$2` locks. `SUM(B1:B12)=7.8` and `SUM(C1:C12)=127.8`.',
    },
    trapWarning: {
      vi: 'Thiếu dấu khóa dòng trước số hàng (gõ nhầm `E1` thay vì `$E$1`) sẽ làm công thức bị trượt xuống `E2, E3` trống bằng `0` khi kéo `Fill Formula`!',
      en: 'Always lock both column and row (`$E$1`) before using `Fill Formula`, or references shift to empty cells.',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-138-sheet-bayes-multibranch',
    code: '138',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Xác suất CT 2018', en: 'Probability (2018 Curriculum)' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'clutch',
    title: {
      vi: 'Xác suất toàn phần & Bayes đa nhánh (3–5 giả thiết) tự chuẩn hóa bằng SUM + $C$4',
      en: 'Multi-Branch Total Probability & Bayes Table (3–5 Hypotheses) via SUM + $C$4',
    },
    trigger: {
      vi: 'Bài toán CT 2018 có 3–5 phân xưởng/hộp sản phẩm với xác suất tiên nghiệm $P(H_i)$ và tỉ lệ phế phẩm $P(E|H_i)$, hỏi $P(E)$ và toàn bộ hậu nghiệm $P(H_i|E)$.',
      en: 'Compute total probability $P(E)$ and all posterior probabilities $P(H_i|E)$ for 3–5 branches cleanly.',
    },
    magicNumbers: {
      vi: ['C1:C3 = A1*B1', 'C4 = SUM(C1:C3)', 'D1:D3 = C1/$C$4'],
      en: ['C1:C3 = A1*B1', 'C4 = SUM(C1:C3)', 'D1:D3 = C1/$C$4'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập $P(H_i)$ vào cột `A1:A3` (`0.3, 0.5, 0.2`), $P(E|H_i)$ vào `B1:B3` (`0.02, 0.03, 0.05`). Dùng `Fill Formula` điền `C1:C3` bằng `=A1*B1`. Gõ `C4 = =SUM(C1:C3)` đọc ngay xác suất toàn phần **`0.031`**. Điền `D1:D3` bằng `=C1/$C$4` thu trọn bộ hậu nghiệm: **`0.1935; 0.4839; 0.3226`**!',
      en: 'Enter priors `(0.3, 0.5, 0.2)` in `A1:A3` and likelihoods `(0.02, 0.03, 0.05)` in `B1:B3`. Fill `C1:C3` with `=A1*B1`, set `C4==SUM(C1:C3)` (`0.031`), and fill `D1:D3` with `=C1/$C$4` to obtain all posteriors (`0.1935, 0.4839, 0.3226`) at once.',
    },
    trapWarning: {
      vi: 'Kiểm tra cột `A` có tổng đúng bằng `1` (`=SUM(A1:A3)`), và nhớ khóa **`$C$4`** ở mẫu số cột `D`!',
      en: 'Verify priors in column `A` sum to `1` and keep `$C$4` locked in column `D`.',
    },
    linkedProblemId: 'hs-12-comb-prob-ncr',
  },
  {
    id: 'trick-139-dist-inv-normal-tail-bounds',
    code: '139',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Xác suất CT 2018', en: 'Probability (2018 Curriculum)' },
    modeFocus: 'DIST',
    speedTag: 'clutch',
    title: {
      vi: 'Tìm ngưỡng điểm chuẩn Top p% & miền đối xứng bằng Inv Normal (Tail: RIGHT / CENTER)',
      en: 'Top-p% Cutoffs & Symmetric Spec Limits via Inv Normal (Tail: RIGHT / CENTER)',
    },
    trigger: {
      vi: 'Cho biến chuẩn $X \\sim N(\\mu, \\sigma^2)$, tìm ngưỡng lọt Top $10\\%$ cao nhất (`RIGHT`) hoặc khoảng đối xứng chứa $90\\%$ sản phẩm đạt chuẩn (`CENTER`).',
      en: 'Find upper tail cutoffs or symmetric central intervals directly on $N(\\mu, \\sigma^2)$ without converting to $Z$.',
    },
    magicNumbers: {
      vi: ['MENU → 7 → 3 (Inv Normal)', 'Tail: RIGHT (Top p%)', 'Tail: CENTER (cặp [lower, upper])'],
      en: ['MENU → 7 → 3 (Inv Normal)', 'Tail: RIGHT (Top p%)', 'Tail: CENTER ([lower, upper])'],
    },
    keySequence: ['KEY_MODE', 'KEY_7', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 7 → 3 (Inverse Normal)`: với điểm thi ĐGNL $N(700, 80^2)$, chọn **`Tail: RIGHT`**, nhập `Area = 0.1`, `σ = 80`, `μ = 700` $\\Rightarrow$ ngưỡng Top 10% là **`802.52`**. Chọn **`Tail: CENTER`**, `Area = 0.9` $\\Rightarrow$ máy trả trực tiếp cả cặp biên **`[568.41; 831.59]`**!',
      en: 'Open `DIST → 3 (Inv Normal)`. For $N(700, 80^2)$: pick `Tail: RIGHT`, `Area = 0.1` $\\Rightarrow$ Top 10% cutoff `802.52`. Pick `Tail: CENTER`, `Area = 0.9` $\\Rightarrow$ exact symmetric bounds `[568.41; 831.59]`.',
    },
    trapWarning: {
      vi: 'Đề hay cho dạng $N(700, 80^2)$ hoặc ghi phương sai $\\sigma^2 = 6400$ — luôn nhập **độ lệch chuẩn $\\sigma = 80$** và kiểm đúng `Tail` đang bật!',
      en: 'Always enter standard deviation $\\sigma$ (not variance $\\sigma^2$) and double-check the active `Tail` selector.',
    },
    linkedProblemId: 'uni-04-dist-normal',
  },
  {
    id: 'trick-140-stat-predict-yhat-xhat',
    code: '140',
    level: 'high_school',
    categoryKey: 'stat_prob',
    category: { vi: 'Thống kê ghép nhóm (CT 2018)', en: 'Grouped Statistics (Grade 12)' },
    modeFocus: 'STAT',
    speedTag: 'fast',
    title: {
      vi: 'Dự báo xuôi ŷ(x) & nội suy ngược x̂(y) toàn độ chính xác ngay trong STAT',
      en: 'Full-Precision Forward ŷ(x) & Inverse x̂(y) Forecast Inside STAT Results',
    },
    trigger: {
      vi: 'Sau khi khớp mô hình hồi quy trong `STAT` (tuyến tính, mũ $ab^x$, logarit...), cần dự báo giá trị $y$ tại $x_0$ hoặc tìm $x$ để đạt ngưỡng $y_0$ mà không làm tròn $a, b$.',
      en: 'Interpolate/extrapolate $\\hat{y}(x_0)$ or solve inverse $\\hat{x}(y_0)$ directly from fitted `STAT` regressions without rounding $a, b$.',
    },
    magicNumbers: {
      vi: ['OPTN → 2 (Kết quả)', 'ŷ(x) dự báo xuôi', 'x̂(y) nội suy ngược → Ans'],
      en: ['OPTN → 2 (Stat Results)', 'ŷ(x) forward prediction', 'x̂(y) inverse lookup → Ans'],
    },
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_7', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Chọn mô hình `7: y = a·b^x` trong `STAT`, nhập `(0,100), (1,120), (2,144), (3,172.8)`, bấm `OPTN → 2` thu được $a=100, b=1.2$. Ngay tại màn hình kết quả, dùng công cụ dự báo nhập **`ŷ(5) = 248.832`** và nhập ngược **`x̂(300) = 6.0257`** (tự lưu vào `Ans`)!',
      en: 'Fit `7: y = a·b^x` to `(0,100)..(3,172.8)` ($a=100, b=1.2$). On the `STAT` results screen, evaluate **`ŷ(5) = 248.832`** and inverse **`x̂(300) = 6.0257`** with full internal precision.',
    },
    trapWarning: {
      vi: 'Mô hình bậc 2 (`STAT → 3`) chỉ có dự báo xuôi `ŷ(x)` (vì parabol không đơn ánh nên không có `x̂(y)` duy nhất — hãy dùng `EQN` bậc 2 nếu cần tìm $x$).',
      en: 'Quadratic regression (`STAT → 3`) supports `ŷ(x)` only; solve `a + bx + cx² = y` in `EQN` for inverse values.',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-141-stat-tukey-outlier-freq',
    code: '141',
    level: 'high_school',
    categoryKey: 'stat_prob',
    category: { vi: 'Thống kê & Phân tích dữ liệu (CT 2018)', en: 'Statistics & Data Analysis (2018)' },
    modeFocus: 'STAT',
    speedTag: 'fast',
    title: {
      vi: 'Phát hiện Giá trị ngoại lệ (Outlier) chuẩn CT 2018 bằng Tukey Q1, Q3 & bật/tắt Freq',
      en: 'Detect Raw-Sample Outliers (1.5·IQR) via Tukey Q1, Q3 & Freq ON/OFF Toggle',
    },
    trigger: {
      vi: 'Mẫu số liệu rời rạc Toán 10/12 CT 2018 hỏi $Q_1, M_e, Q_3$, khoảng tứ phân vị $\\Delta_Q$ và kiểm tra số nào là giá trị bất thường (outlier).',
      en: 'Find quartiles $Q_1, M_e, Q_3$, IQR, and outlier fences $Q_1 - 1.5\\Delta_Q$, $Q_3 + 1.5\\Delta_Q$ for raw samples.',
    },
    magicNumbers: {
      vi: ['STAT → 1 (1-Var)', 'OPTN → 4 (Freq ON/OFF)', 'Outlier > Q3 + 1.5·IQR'],
      en: ['STAT → 1 (1-Var)', 'OPTN → 4 (Freq ON/OFF)', 'Outlier > Q3 + 1.5·IQR'],
    },
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_1', 'KEY_OPTN', 'KEY_4', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Vào `MENU → 6 → 1 (1-Var)`. Nếu dữ liệu không có tần số lặp, bấm `OPTN → 4` tắt cột `Freq` để nhập siêu nhanh dãy `[12, 14, 15, 16, 17, 18, 20, 35]`. Bấm `OPTN → 2` đọc ngay chuẩn Tukey: `Q1 = 14.5`, `Med = 16.5`, `Q3 = 19` $\\Rightarrow \\Delta_Q = 4.5$. Ngưỡng trên $19 + 1.5\\times 4.5 = 25.75 \\Rightarrow$ **`35` là giá trị ngoại lệ**!',
      en: 'In `STAT → 1 (1-Var)`, toggle `Freq OFF` via `OPTN → 4` for quick raw entry `[12,14,15,16,17,18,20,35]`, then `OPTN → 2` gives Tukey hinges `Q1=14.5, Med=16.5, Q3=19` (`IQR=4.5`). Since $35 > 19 + 1.5(4.5) = 25.75$, `35` is an outlier.',
    },
    trapWarning: {
      vi: 'Phân biệt rạch ròi: **mẫu rời rạc (`1-Var`)** dùng trung vị hai nửa (Tukey), còn **bảng ghép nhóm (`1-Var Grouped`)** dùng nội suy tuyến tính trên lớp chứa!',
      en: 'Raw `1-Var` uses Tukey hinges whereas `1-Var Grouped` interpolates within class intervals.',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-142-cmplx-rotation-homothety-sto',
    code: '142',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Phép quay góc α & vị tự tỷ số k tâm I(z₀) bất kỳ bằng STO A + k∠α',
      en: '9+ Trick: Rotate by α & Scale by k Around Any Center I(z₀) via Complex STO A',
    },
    trigger: {
      vi: 'Tìm đỉnh còn lại của hình vuông / tam giác đều khi biết 2 đỉnh trong mặt phẳng phức, hoặc ảnh của $B(z_B)$ qua phép quay tâm $I(z_0)$ góc $\\alpha$ và vị tự tỷ số $k$.',
      en: 'Find rotated/scaled vertices of squares or equilateral triangles around an arbitrary complex center $I(z_0)$.',
    },
    magicNumbers: {
      vi: ['STO A (tâm I), STO B (điểm B)', 'A + (B − A)*(k∠α)', 'SHIFT + ENG (∠)'],
      en: ['STO A (center I), STO B (pt B)', 'A + (B − A)*(k∠α)', 'SHIFT + ENG (∠)'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_ALPHA', 'KEY_NEG', 'KEY_ADD', 'KEY_LPAREN', 'KEY_ALPHA', 'KEY_ABS', 'KEY_SUB', 'KEY_ALPHA', 'KEY_NEG', 'KEY_RPAREN', 'KEY_MUL', 'KEY_2', 'KEY_SHIFT', 'KEY_I', 'KEY_9', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Bật `DEG` trong `CMPLX`. Lưu tâm $I(1+i)$ bằng `1+i = STO A`, lưu điểm $B(3+2i)$ bằng `3+2i = STO B`. Muốn quay $B$ quanh $I$ góc $90^\\circ$ và vị tự $k=2$, bấm nguyên 1 dòng `A+(B-A)*(2∠90)` (dùng `SHIFT + ENG` gõ `∠`) $\\Rightarrow$ ra ngay **`-1 + 5i`**!',
      en: 'In `CMPLX` (`DEG`), store center $I=1+i$ in `A` (`STO A`) and point $B=3+2i$ in `B` (`STO B`). Evaluate `A+(B-A)*(2∠90)` (`SHIFT + ENG` for `∠`) to get `-1 + 5i` in one line.',
    },
    trapWarning: {
      vi: 'Chú ý chiều quay: góc **dương** ($+90^\\circ, +60^\\circ$) quay **ngược chiều kim đồng hồ**, góc **âm** quay cùng chiều kim đồng hồ!',
      en: 'Positive angles rotate **counterclockwise**; use negative angles for clockwise rotation.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-143-verify-chained-tf-2025',
    code: '143',
    level: 'high_school',
    categoryKey: 'algebra',
    category: { vi: 'Kiểm chứng Đúng/Sai', en: 'True/False Verification' },
    modeFocus: 'VERIFY',
    speedTag: 'fast',
    title: {
      vi: 'Kiểm chứng câu Đúng/Sai (4 ý) & chặn khoảng a < f(x) < b TN THPT 2025+ bằng VERIFY 2 dấu',
      en: 'Double-Bound Verification a < f(x) < b for True/False Exam Items via Chained VERIFY',
    },
    trigger: {
      vi: 'Cần xác nhận mệnh đề kẹp 2 đầu dạng $a < \\text{biểu thức} < b$ (hoặc so sánh thứ tự 3 giá trị $A \\le B \\le C$) trong đề trắc nghiệm Đúng/Sai.',
      en: 'Verify double-sided inequalities $a < \\text{expr} < b$ or 3-term ordering in True/False exam questions.',
    },
    magicNumbers: {
      vi: ['MENU → D (VERIFY)', 'OPTN → 7 (thêm dấu thứ 2)', 'Hỗ trợ biến A..F, Ans'],
      en: ['MENU → D (VERIFY)', 'OPTN → 7 (add 2nd operator)', 'Supports A..F, Ans'],
    },
    keySequence: ['KEY_MODE', 'KEY_SIN', 'KEY_1', 'KEY_DOT', 'KEY_5', 'KEY_OPTN', 'KEY_4', 'KEY_LN', 'KEY_5', 'KEY_RPAREN', 'KEY_OPTN', 'KEY_7', 'KEY_1', 'KEY_DOT', 'KEY_7', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → D (VERIFY)`, nhập vế trái `1.5`, bấm `OPTN → 4` chọn `<`, nhập `ln(5)` (hoặc biến `A` vừa tính tích phân), bấm tiếp **`OPTN → 7`** để mở chuỗi dấu thứ hai `< 1.7`, nhấn `=` $\\Rightarrow$ máy báo ngay **`TRUE`** kèm `1.5 < 1.6094 < 1.7`!',
      en: 'Open `VERIFY (MENU → D)`, enter `1.5 < ln(5)`, press `OPTN → 7` to append a second comparison `< 1.7`, and press `=` for an instant `TRUE` verdict with both evaluated bounds.',
    },
    trapWarning: {
      vi: 'Kiểm tra đơn vị góc `RAD` vs `DEG` trước khi bấm `VERIFY` nếu trong biểu thức kẹp có `sin`, `cos`, `tan`!',
      en: 'Ensure `RAD` vs `DEG` matches the problem before checking trigonometric inequalities in `VERIFY`.',
    },
    linkedProblemId: 'uni-10-ratio-verify',
  },
  {
    id: 'trick-144-table-live-edit-x',
    code: '144',
    level: 'high_school',
    categoryKey: 'functions',
    category: { vi: 'Hàm số', en: 'Functions' },
    modeFocus: 'TABLE',
    speedTag: 'clutch',
    title: {
      vi: 'Sửa nóng cột x ngay trong TABLE VIEW để tinh chỉnh nghiệm & thăm dò điểm lẻ',
      en: 'Live-Edit x Inside TABLE View to Zoom Roots & Probe Arbitrary Points',
    },
    trigger: {
      vi: 'Đã chạy bảng `TABLE` và phát hiện khoảng đổi dấu hoặc cực trị thô, muốn thử nhanh các điểm lẻ (`2.09455`, `pi/6`, `sqrt(2)`) mà không chạy lại `Start/End/Step`.',
      en: 'Refine a root bracket or probe exact non-grid values directly inside the active `TABLE` results.',
    },
    magicNumbers: {
      vi: ['Di chuyển ▲/▼ tới dòng', 'Gõ thẳng x mới + =', 'Tự cập nhật f(x), MIN, MAX'],
      en: ['Move ▲/▼ to any row', 'Type new x + =', 'Auto-updates f(x), MIN, MAX'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_X', 'KEY_SHIFT', 'KEY_SQR', 'KEY_SUB', 'KEY_2', 'KEY_X', 'KEY_SUB', 'KEY_5', 'KEY_EXE', 'KEY_EXE', 'KEY_2', 'KEY_EXE', 'KEY_3', 'KEY_EXE', 'KEY_0', 'KEY_DOT', 'KEY_2', 'KEY_5', 'KEY_EXE'],
    procedure: {
      vi: 'Quét $f(x)=x^3-2x-5$ trên `[2; 3]` (`Step=0.25`) thấy đổi dấu giữa `2` và `2.25`. Đứng ngay tại dòng trong bảng `VIEW`, gõ trực tiếp `2.09455 =` $\\Rightarrow$ dòng đó lập tức tính lại **`f(2.09455) = -1.65×10⁻⁵`** và cập nhật đồng thời `g(x)`, `MIN`, `MAX`, chỉ báo đổi dấu!',
      en: 'After scanning $x^3-2x-5$ on `[2; 3]` (`Step=0.25`), highlight a row near the sign flip and type `2.09455 =` directly inside `VIEW`: `f(x)` updates immediately to `-1.65×10⁻⁵` without re-running `Start/End/Step`.',
    },
    trapWarning: {
      vi: 'Sửa nóng hỗ trợ cả biểu thức (`pi/4`, `sqrt(2)`), nhưng nếu muốn đổi lại hoàn toàn miền `Start/End` hãy bấm `=` trên dòng trống đệm (không gõ số).',
      en: 'Live-edit accepts full expressions (`pi/4`, `sqrt(2)`); press `=` with an empty edit buffer to return to `f(x)` setup.',
    },
    linkedProblemId: 'hs-03-table-roots',
  },
  {
    id: 'trick-145-ct2018-linear-programming',
    code: '145',
    level: 'high_school',
    categoryKey: 'ct2018_realworld',
    category: { vi: 'Toán Thực tế CT 2018', en: 'Real-World Math (2018)' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Quy hoạch tuyến tính (CT 2018 / ĐGNL / TSA): Tối ưu F(x,y)=ax+by bằng EQN + CALC 2 biến',
      en: 'Linear Programming (2018 Curriculum): Optimize F(x,y)=ax+by via EQN + 2-Var CALC',
    },
    trigger: {
      vi: 'Bài toán tối ưu lợi nhuận / chi phí Toán 10 CT 2018 với hệ bất phương trình bậc nhất hai ẩn và hàm mục tiêu $F(x,y) = ax + by$.',
      en: 'Optimize linear objective $F(x, y) = ax + by$ over a convex polygonal feasible region.',
    },
    magicNumbers: {
      vi: ['EQN 2 ẩn tìm đỉnh biên', 'COMP: 3X + 5Y → CALC', 'Bấm = lặp qua các đỉnh'],
      en: ['EQN 2-var for corner vertices', 'COMP: 3X + 5Y → CALC', 'Press = to cycle vertices'],
    },
    keySequence: ['KEY_3', 'KEY_X', 'KEY_ADD', 'KEY_5', 'KEY_Y', 'KEY_CALC', 'KEY_2', 'KEY_EXE', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Bước 1: Dùng `EQN` hệ 2 ẩn giải giao điểm các đường biên hợp lệ của miền đa giác nghiệm, thu các đỉnh `(0,4)`, `(2,3)`, `(4,0)`. Bước 2: Sang `COMP` nhập `3X + 5Y`, bấm `CALC` nhập lần lượt `(0,4) → 20`, nhấn `=` lặp `CALC` nhập `(2,3) → 21`, `(4,0) → 12` $\\Rightarrow$ chốt **`Max F = 21`** tại `(2; 3)`!',
      en: 'Solve boundary intersections via 2×2 `EQN` to list feasible vertices `(0,4), (2,3), (4,0)`. In `COMP`, enter `3X+5Y`, run `CALC` and press `=` to repeat across vertices (`20, 21, 12`) $\\Rightarrow$ `Max = 21`.',
    },
    trapWarning: {
      vi: 'Luôn kiểm tra mỗi giao điểm có thỏa mãn **toàn bộ** các bất phương trình còn lại không trước khi đưa vào `CALC` (kẻo chọn nhầm giao điểm nằm ngoài miền nghiệm)!',
      en: 'Verify every vertex satisfies all remaining inequalities before comparing objective values.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-146-ct2018-logistic-growth',
    code: '146',
    level: 'high_school',
    categoryKey: 'ct2018_realworld',
    category: { vi: 'Toán Thực tế CT 2018', en: 'Real-World Math (2018)' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Tăng trưởng Logistic P(t) = K/(1 + Ae^(−rt)) (CT 2018): Điểm uốn & ngưỡng bằng d/dx + SOLVE',
      en: 'Logistic Growth P(t) = K/(1 + Ae^(−rt)): Peak Rate & Threshold Time via d/dx + SOLVE',
    },
    trigger: {
      vi: 'Bài toán thực tế mô hình dịch bệnh / quần thể sinh học / lan truyền tin $P(t) = \\frac{K}{1+Ae^{-rt}}$ hỏi lúc đạt ngưỡng $P_0$ hoặc tốc độ tăng trưởng lớn nhất.',
      en: 'Find threshold time $P(t)=P_0$ or maximum growth rate for logistic models $P(t) = \\frac{K}{1+Ae^{-rt}}$.',
    },
    magicNumbers: {
      vi: ['SOLVE P(X) = P₀', 'Điểm uốn t* = ln(A)/r (P = K/2)', 'Tốc độ cực đại: diff(P(X), t*)'],
      en: ['SOLVE P(X) = P₀', 'Inflection t* = ln(A)/r (P = K/2)', 'Peak rate: diff(P(X), t*)'],
    },
    keySequence: ['KEY_FRAC', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_0', 'KEY_RIGHT', 'KEY_1', 'KEY_ADD', 'KEY_9', 'KEY_SHIFT', 'KEY_LN', 'KEY_NEG', 'KEY_0', 'KEY_DOT', 'KEY_5', 'KEY_X', 'KEY_RIGHT', 'KEY_ALPHA', 'KEY_CALC', 'KEY_8', 'KEY_0', 'KEY_0', 'KEY_SHIFT', 'KEY_CALC', 'KEY_5', 'KEY_EXE'],
    procedure: {
      vi: 'Với $P(t) = \\frac{1000}{1+9e^{-0.5t}}$: bấm `SHIFT + CALC (SOLVE)` giải $P(X) = 800$ với đoán `X = 5` $\\Rightarrow$ **`t ≈ 7.167`**. Tốc độ tăng trưởng đạt cực đại tại điểm uốn $t^* = \\frac{\\ln A}{r} = \\frac{\\ln 9}{0.5} \\approx 4.3944$ (lúc $P = K/2 = 500$): bấm `diff(P(X), ln(9)/0.5)` đọc ngay tốc độ cực đại **`125`**!',
      en: 'For $P(t) = \\frac{1000}{1+9e^{-0.5t}}$, `SOLVE` $P(X)=800$ gives `t ≈ 7.167`. Maximum growth rate occurs at inflection $t^* = \\ln(9)/0.5$: evaluate `diff(P(X), ln(9)/0.5)` to get exact peak rate `125`.',
    },
    trapWarning: {
      vi: 'Đừng nhầm: tốc độ tăng trưởng $P\'(t)$ cực đại khi **$P(t) = K/2$** (tại điểm uốn), không phải ở $t = 0$ hay $t \\to +\\infty$!',
      en: 'Peak growth rate occurs at the inflection point where **$P(t) = K/2$**, not at $t = 0$.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-147-prod-telescoping-birthday',
    code: '147',
    level: 'high_school',
    categoryKey: 'probability',
    category: { vi: 'Tổ hợp – Xác suất', en: 'Combinatorics & Probability' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'Tích hữu hạn ∏ (SHIFT + ∑): Phá tích rút gọn, Nghịch lý Ngày sinh & độ tin cậy hệ thống',
      en: 'Finite Product ∏ (SHIFT + ∑): Telescoping Products, Birthday Paradox & Reliability',
    },
    trigger: {
      vi: 'Tính tích dãy số $\\prod_{k=2}^n (1 - \\frac{1}{k^2})$, xác suất trong $n$ người có ít nhất 2 người trùng sinh nhật, hoặc độ tin cậy hệ thống ghép nối.',
      en: 'Evaluate telescoping finite products or multi-factor probability products without manual expansion.',
    },
    magicNumbers: {
      vi: ['SHIFT + ∑ → prod(', 'prod(1−1/X², 2, 10) = 11/20', '1 − prod(1−X/365, 0, 22)'],
      en: ['SHIFT + ∑ → prod(', 'prod(1−1/X², 2, 10) = 11/20', '1 − prod(1−X/365, 0, 22)'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_SIGMA', 'KEY_1', 'KEY_SUB', 'KEY_1', 'KEY_DIV', 'KEY_X', 'KEY_SQR', 'KEY_RIGHT', 'KEY_2', 'KEY_RIGHT', 'KEY_1', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Bấm `SHIFT + ∑` để chèn toán tử tích **`prod(`**. Kiểm công thức tích rút gọn tại $n = 10$: `prod(1-1/X^2, 2, 10)` = **`11/20`** (khớp ngay $\\frac{n+1}{2n}$). Tính Nghịch lý Ngày sinh cho 23 người: `1 - prod(1 - X/365, 0, 22)` = **`0.5073`** ($50.73\\%$)!',
      en: 'Press `SHIFT + ∑` to insert **`prod(`**. Test telescoping formula `prod(1-1/X^2, 2, 10) = 11/20` (matches $\\frac{n+1}{2n}$), or compute the 23-person Birthday Paradox: `1 - prod(1-X/365, 0, 22) = 0.5073` (`50.73%`).',
    },
    trapWarning: {
      vi: 'Cận của Nghịch lý Ngày sinh cho 23 người chạy từ `0` đến **`22`** (`n - 1`), không chạy tới `23`!',
      en: 'For $n$ people, the birthday product runs from `0` to **`n - 1`** (`0..22` for 23 people).',
    },
    linkedProblemId: 'hs-12-comb-prob-ncr',
  },
];
