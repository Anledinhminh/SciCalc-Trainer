import type { CalculatorTrick } from './types';

export const TRICKS_UNI_LINALG_CALC: CalculatorTrick[] = [
  {
    id: 'trick-175-uni-matrix-orthogonal',
    code: '175',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Kiểm tra Ma trận trực giao (AᵀA = I), đối xứng (A − Aᵀ = 0) & lũy đẳng (A² = A) trong 1 dòng',
      en: 'One-Line Check for Orthogonal (AᵀA = I), Symmetric & Idempotent Matrices',
    },
    trigger: {
      vi: 'Xác định ma trận nào là ma trận trực giao, ma trận đối xứng/phản đối xứng hoặc ma trận phép chiếu lũy đẳng ($A^2 = A$) trong đề trắc nghiệm ĐSTT.',
      en: 'Classify candidate matrices as orthogonal, symmetric, skew-symmetric, or idempotent in one step.',
    },
    magicNumbers: {
      vi: ['Trn(MatA)*MatA (= I)', 'MatA − Trn(MatA) (= 0)', 'MatA^2 − MatA (= 0)'],
      en: ['Trn(MatA)*MatA (= I)', 'MatA − Trn(MatA) (= 0)', 'MatA^2 − MatA (= 0)'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_MUL', 'KEY_OPTN', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu ma trận vào `MatA` (ô nhập chấp nhận trực tiếp biểu thức như `sqrt(3)/2`!). Bấm `Trn(MatA)*MatA` (`OPTN → ▼ → 3`): với ma trận quay $60^\\circ$ `[[0.5, -sqrt(3)/2], [sqrt(3)/2, 0.5]]`, kết quả ra chính xác ma trận đơn vị $\\begin{pmatrix}1 & 0 \\\\ 0 & 1\\end{pmatrix}$!',
      en: 'Enter `MatA` (cell inputs accept expressions like `sqrt(3)/2`) and evaluate `Trn(MatA)*MatA` (`OPTN → ▼ → 3`): a $60^\\circ$ rotation matrix yields exact $\\begin{pmatrix}1 & 0 \\\\ 0 & 1\\end{pmatrix}$. Similarly check `MatA-Trn(MatA)` or `MatA^2-MatA`.',
    },
    trapWarning: {
      vi: 'Đừng quên kiểm tra định thức: ma trận trực giao có $\\det(A) = +1$ (phép quay) hoặc $-1$ (phép phản xạ), không chỉ mỗi $\\det = 1$!',
      en: 'Orthogonal matrices satisfy $\\det(A) = \\pm 1$ (`+1` rotation, `-1` reflection) — $\\det(A)=1$ alone does not prove orthogonality.',
    },
    linkedProblemId: 'uni-02-matrix-det',
  },
  {
    id: 'trick-176-uni-matrix-diagonalize',
    code: '176',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Kiểm chứng Chéo hóa A = PDP⁻¹ & tính nhanh Aⁿ = PDⁿP⁻¹ trong MATRIX',
      en: 'Verify Diagonalization A = PDP⁻¹ & Compute High Powers Aⁿ = PDⁿP⁻¹',
    },
    trigger: {
      vi: 'Sau khi tìm được ma trận làm chéo $P$ và ma trận đường chéo $D$, cần kiểm chứng chéo hóa đúng và tính nhanh $A^5, A^{10}$ không sai số.',
      en: 'Verify a diagonalization $A = PDP^{-1}$ and compute high matrix powers $A^n = PD^nP^{-1}$ cleanly.',
    },
    magicNumbers: {
      vi: ['P → MatA, D → MatB, Dⁿ → MatC', 'MatA * MatB * MatA^(-1)'],
      en: ['P → MatA, D → MatB, Dⁿ → MatC', 'MatA * MatB * MatA^(-1)'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_MUL', 'KEY_OPTN', 'KEY_3', 'KEY_SHIFT', 'KEY_POW', 'KEY_EXE'],
    procedure: {
      vi: 'Xếp các véc-tơ riêng làm **cột** của `MatA` ($P=\\begin{pmatrix}1&1\\\\1&-1\\end{pmatrix}$), đặt trị riêng tương ứng trên đường chéo `MatB` ($D=\\text{diag}(3,1)$). Bấm `MatA * MatB * MatA^(-1)` ra $\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$ khớp $A$. Muốn tính $A^5$, đổi `MatC` = `diag(3^5, 1^5) = diag(243, 1)` rồi bấm `MatA * MatC * MatA^(-1)` = **`[[122, 121], [121, 122]]`**!',
      en: 'Place eigenvectors as **columns** of `MatA` ($P$) and matching eigenvalues on diagonal `MatB` ($D$). Verify `MatA*MatB*MatA^(-1) = A`, then set `MatC = diag(243, 1)` to get $A^5 = \\begin{pmatrix}122 & 121 \\\\ 121 & 122\\end{pmatrix}$.',
    },
    trapWarning: {
      vi: 'Thứ tự cột của $P$ **bắt buộc khớp đúng thứ tự** trị riêng trên đường chéo $D$, và công thức là **`P * D * P⁻¹`** (nếu đảo thành $P^{-1}DP$ sẽ sai)!',
      en: 'Column order in $P$ must match diagonal order in $D$, and the reconstruction order is **`P * D * P⁻¹`**, not $P^{-1}DP$.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-177-uni-matrix-adjugate',
    code: '177',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Tính Ma trận phụ hợp adj(A) = det(A)·A⁻¹ trong 1 dòng không cần tính 9–16 phần bù',
      en: 'One-Line Adjugate Matrix adj(A) = det(A)·A⁻¹ Without Computing Cofactors',
    },
    trigger: {
      vi: 'Cần tìm ma trận phụ hợp $\\text{adj}(A)$ (hoặc kiểm tra phần tử $A_{ij}$ của ma trận phần bù đại số) cho ma trận $3\\times 3, 4\\times 4$ khả nghịch.',
      en: 'Compute the classical adjugate matrix $\\text{adj}(A)$ for $3\\times 3$ or $4\\times 4$ invertible matrices error-free.',
    },
    magicNumbers: {
      vi: ['Det(MatA) * MatA^(-1)', 'Hàng i của adj(A) ↔ phần bù cột i'],
      en: ['Det(MatA) * MatA^(-1)', 'Row i of adj(A) ↔ col i cofactors'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_MUL', 'KEY_OPTN', 'KEY_3', 'KEY_SHIFT', 'KEY_POW', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập ma trận khả nghịch vào `MatA` (ví dụ `[[1,2,0],[0,1,3],[2,0,1]]`), bấm nguyên 1 dòng **`Det(MatA) * MatA^(-1)`** $\\Rightarrow$ máy trả nguyên ma trận phụ hợp $\\begin{pmatrix}1 & -2 & 6 \\\\ 6 & 1 & -3 \\\\ -2 & 4 & 1\\end{pmatrix}$ (khử sạch lỗi sai dấu $(-1)^{i+j}$ và quên chuyển vị)!',
      en: 'Store `MatA` and evaluate **`Det(MatA) * MatA^(-1)`**: for `[[1,2,0],[0,1,3],[2,0,1]]` it immediately returns exact integer adjugate `[[1,-2,6],[6,1,-3],[-2,4,1]]` with zero cofactor-sign mistakes.',
    },
    trapWarning: {
      vi: 'Chỉ dùng được khi $\\det(A) \\ne 0$ (nếu $\\det(A) = 0$ thì `MatA^(-1)` không tồn tại và máy báo `Math ERROR`).',
      en: 'Requires an invertible matrix ($\\det(A) \\ne 0$); singular matrices have no $A^{-1}$.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-178-uni-matrix-proj-subspace',
    code: '178',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Ma trận chiếu trực giao lên không gian cột P = A(AᵀA)⁻¹Aᵀ trong 1 dòng MATRIX',
      en: 'Orthogonal Projection Matrix onto Col(A): P = A(AᵀA)⁻¹Aᵀ in One Line',
    },
    trigger: {
      vi: 'Tìm ma trận phép chiếu trực giao $P$ lên không gian con $W = \\text{span}\\{v_1, v_2\\} \\subset \\mathbb{R}^3$ (hoặc $\\mathbb{R}^4$), và hình chiếu $Pb$.',
      en: 'Construct the exact orthogonal projection matrix $P$ onto a subspace $W = \\text{Col}(A)$ in $\\mathbb{R}^3$ or $\\mathbb{R}^4$.',
    },
    magicNumbers: {
      vi: ['Xếp cơ sở theo CỘT MatA', 'MatA*(Trn(MatA)*MatA)^(-1)*Trn(MatA)'],
      en: ['Enter basis as COLS of MatA', 'MatA*(Trn(MatA)*MatA)^(-1)*Trn(MatA)'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_MUL', 'KEY_LPAREN', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_MUL', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_SHIFT', 'KEY_POW', 'KEY_MUL', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Xếp 2 véc-tơ cơ sở $(1,1,0)^T, (0,1,1)^T$ làm **2 cột** của `MatA` ($3\\times 2$). Bấm `MatA*(Trn(MatA)*MatA)^(-1)*Trn(MatA)` $\\Rightarrow$ máy xuất phân số chuẩn $\\begin{pmatrix}2/3 & 1/3 & -1/3 \\\\ 1/3 & 2/3 & 1/3 \\\\ -1/3 & 1/3 & 2/3\\end{pmatrix}$! Nhân thêm `* MatB` để chiếu thẳng véc-tơ $b$.',
      en: 'Enter basis vectors as **columns** of `3×2` `MatA` and compute `MatA*(Trn(MatA)*MatA)^(-1)*Trn(MatA)` to obtain exact fractions $\\frac{1}{3}\\begin{pmatrix}2&1&-1\\\\1&2&1\\\\-1&1&2\\end{pmatrix}$.',
    },
    trapWarning: {
      vi: 'Các cột của `MatA` phải **độc lập tuyến tính** (nếu không `Trn(MatA)*MatA` sẽ suy biến và không nghịch đảo được); luôn kiểm tra tính chất $P^2 = P$ và $P^T = P$!',
      en: 'Columns of `MatA` must be linearly independent so $A^TA$ is invertible.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-179-uni-matrix-absorbing-markov',
    code: '179',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Chuỗi Markov hấp thụ: Ma trận cơ bản N = (I − Q)⁻¹ & Xác suất hấp thụ B = NR',
      en: 'Absorbing Markov Chains: Fundamental Matrix N = (I − Q)⁻¹ & Absorption B = NR',
    },
    trigger: {
      vi: 'Cho chuỗi Markov dạng chuẩn $\\begin{pmatrix}Q & R \\\\ 0 & I\\end{pmatrix}$, tính kỳ vọng số bước trước khi bị hấp thụ ($N$) và ma trận xác suất hấp thụ vào từng trạng thái ($B$).',
      en: 'Compute expected steps to absorption $N = (I-Q)^{-1}$ and absorption probabilities $B = NR$.',
    },
    magicNumbers: {
      vi: ['MatA = Q, MatB = R', '(Identity(n) − MatA)^(-1)', 'MatAns * MatB'],
      en: ['MatA = Q, MatB = R', '(Identity(n) − MatA)^(-1)', 'MatAns * MatB'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_AC', 'KEY_LPAREN', 'KEY_OPTN', 'KEY_DOWN', 'KEY_4', 'KEY_2', 'KEY_RPAREN', 'KEY_SUB', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_SHIFT', 'KEY_POW', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu khối chuyển tiếp tạm thời $Q=\\begin{pmatrix}0.5&0.25\\\\0.25&0.5\\end{pmatrix}$ vào `MatA`, khối hấp thụ $R=\\text{diag}(0.25,0.25)$ vào `MatB`. Bấm `(Identity(2)-MatA)^(-1)` $\\Rightarrow$ ra ngay ma trận cơ bản $N = \\begin{pmatrix}8/3 & 4/3 \\\\ 4/3 & 8/3\\end{pmatrix}$ (lưu vào `MatAns`). Bấm tiếp `MatAns * MatB` $\\Rightarrow B = \\begin{pmatrix}2/3 & 1/3 \\\\ 1/3 & 2/3\\end{pmatrix}$!',
      en: 'Store transient block $Q$ in `MatA` and absorbing block $R$ in `MatB`. Run `(Identity(2)-MatA)^(-1)` for fundamental matrix $N = \\begin{pmatrix}8/3 & 4/3 \\\\ 4/3 & 8/3\\end{pmatrix}$, then `MatAns * MatB` for absorption matrix $B = \\begin{pmatrix}2/3 & 1/3 \\\\ 1/3 & 2/3\\end{pmatrix}$.',
    },
    trapWarning: {
      vi: 'Kiểm tra tổng hàng của $B = NR$ luôn bằng **`1`**, và tổng hàng của $N$ chính là **kỳ vọng tổng số bước** trước khi rơi vào trạng thái hấp thụ!',
      en: 'Each row of $B$ must sum to `1`, and row sums of $N$ equal the expected number of steps before absorption.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-180-uni-matrix-leontief',
    code: '180',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Mô hình Đầu vào – Đầu ra Leontief (Toán Kinh tế): Tổng cầu X = (I − A)⁻¹D trong 1 dòng',
      en: 'Leontief Input–Output Economic Model: Output Vector X = (I − A)⁻¹D in One Line',
    },
    trigger: {
      vi: 'Cho ma trận hệ số kỹ thuật $A$ ($3\\times 3$ hoặc $4\\times 4$) và véc-tơ cầu cuối cùng $D$, tìm tổng sản lượng cần thiết $X$ của mỗi ngành kinh tế.',
      en: 'Solve Leontief open/closed production models $X = (I - A)^{-1}D$ directly in `MATRIX`.',
    },
    magicNumbers: {
      vi: ['MatA = A (3×3), MatB = D (3×1)', '(Identity(3) − MatA)^(-1) * MatB'],
      en: ['MatA = A (3×3), MatB = D (3×1)', '(Identity(3) − MatA)^(-1) * MatB'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_AC', 'KEY_LPAREN', 'KEY_OPTN', 'KEY_DOWN', 'KEY_4', 'KEY_3', 'KEY_RPAREN', 'KEY_SUB', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_SHIFT', 'KEY_POW', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu ma trận hệ số kỹ thuật $A = \\begin{pmatrix}0.2&0.1&0.1\\\\0.2&0.3&0.1\\\\0.1&0.2&0.2\\end{pmatrix}$ vào `MatA` và cầu cuối $D = (100, 120, 80)^T$ vào `MatB` ($3\\times 1$). Bấm nguyên 1 dòng **`(Identity(3)-MatA)^(-1)*MatB`** $\\Rightarrow$ đọc ngay tổng sản lượng các ngành **`(179.21; 249.01; 184.65)ᵀ`**!',
      en: 'Store input-output matrix $A$ in `MatA` and final demand $D=(100,120,80)^T$ in `MatB` (`3×1`). Evaluate `(Identity(3)-MatA)^(-1)*MatB` to get required sector outputs `(179.21; 249.01; 184.65)ᵀ`.',
    },
    trapWarning: {
      vi: 'Đọc kỹ đề cho ma trận $A$ theo **cột ngành sản xuất** hay chuyển vị $A^T$ — và bấm `S⇔D` nếu kết quả phân số quá dài cần đọc số thập phân!',
      en: 'Confirm whether $a_{ij}$ is input from sector $i$ per unit of $j$, and toggle `S⇔D` for decimal output if fractions are large.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-181-uni-matrix-rref-col-row',
    code: '181',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Tìm Cơ sở không gian cột Col(A), hàng Row(A) & Định lý Rank–Nullity bằng Rref',
      en: 'Bases for Column Space Col(A), Row Space Row(A) & Rank–Nullity via Rref',
    },
    trigger: {
      vi: 'Cho ma trận $A$ cỡ $3\\times 4$ hoặc $4\\times 4$, tìm một cơ sở cho $\\text{Col}(A)$, $\\text{Row}(A)$ và kiểm chứng $\\text{rank}(A) + \\text{nullity}(A) = n$.',
      en: 'Extract bases for $\\text{Col}(A)$ and $\\text{Row}(A)$ simultaneously from `Rref(MatA)`.',
    },
    magicNumbers: {
      vi: ['Rref(MatA)', 'Col(A): lấy cột GỐC của A tại vị trí pivot', 'Row(A): các hàng khác 0 của Rref'],
      en: ['Rref(MatA)', 'Col(A): original cols at pivot positions', 'Row(A): nonzero rows of Rref'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_6', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập `MatA = [[1,2,1,3],[2,4,3,7],[1,2,2,4]]`, bấm `Rref(MatA)` ra $\\begin{pmatrix}1&2&0&2\\\\0&0&1&1\\\\0&0&0&0\\end{pmatrix}$. Các phần tử dẫn `1` nằm ở **cột 1 và cột 3** $\\Rightarrow$ cơ sở $\\text{Col}(A)$ là **cột 1 và cột 3 của ma trận gốc `MatA`**: $\\{(1,2,1)^T, (1,3,2)^T\\}$; cơ sở $\\text{Row}(A)$ là 2 hàng khác 0 của `Rref`; $\\dim\\text{Col} + \\dim\\ker = 2 + 2 = 4$!',
      en: '`Rref` of `[[1,2,1,3],[2,4,3,7],[1,2,2,4]]` has pivots in columns `1` and `3`. Thus `Col(A)` is spanned by **columns 1 and 3 of the original `MatA`**, `Row(A)` by the nonzero rows of `Rref(MatA)`, and `rank + nullity = 2 + 2 = 4`.',
    },
    trapWarning: {
      vi: 'Bẫy ĐSTT kinh điển: cơ sở $\\text{Col}(A)$ phải lấy các cột của **ma trận gốc $A$**, tuyệt đối **KHÔNG** lấy cột của ma trận sau `Rref`!',
      en: 'Classic Linear Algebra trap: `Col(A)` uses the pivot columns of the **original `MatA`**, NEVER the columns of `Rref(MatA)`!',
    },
    linkedProblemId: 'uni-02-matrix-det',
  },
  {
    id: 'trick-182-uni-matrix-complex-embed',
    code: '182',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Nghịch đảo & mô-đun định thức Ma trận phức 2×2 bằng nhúng khối thực 4×4',
      en: 'Invert 2×2 Complex Matrices via Real 4×4 Block Embedding in MATRIX',
    },
    trigger: {
      vi: 'Cần nghịch đảo ma trận phức $2\\times 2$ (hoặc giải hệ 2 phương trình hệ số phức trong mạch điện / cơ học lượng tử) trên máy `MATRIX` thực.',
      en: 'Invert any $2\\times 2$ complex matrix or verify $|\\det M|$ using real $4\\times 4$ block representation.',
    },
    magicNumbers: {
      vi: ['a+bi → [[a, −b], [b, a]]', 'MatA 4×4 → MatA^(-1)', 'Det(MatA) = |det M|²'],
      en: ['a+bi → [[a, −b], [b, a]]', 'MatA 4×4 → MatA^(-1)', 'Det(MatA) = |det M|²'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_1', 'KEY_4', 'KEY_4', 'KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_SHIFT', 'KEY_POW', 'KEY_EXE'],
    procedure: {
      vi: 'Mỗi phần tử $a + bi$ nhúng thành khối $2\\times 2$ $\\begin{pmatrix}a & -b \\\\ b & a\\end{pmatrix}$. Với $M = \\begin{pmatrix}1+i & 1 \\\\ 0 & 1-i\\end{pmatrix}$, nhập khối $4\\times 4$ vào `MatA`: `[[1,-1,1,0],[1,1,0,1],[0,0,1,1],[0,0,-1,1]]`. Bấm `Det(MatA) = 4` ($\\Rightarrow |\\det M| = 2$) và `MatA^(-1)` đọc ngay khối đầu $0.5 - 0.5i$, $-0.5$, $0$, $0.5 + 0.5i$!',
      en: 'Map each complex entry $a+bi$ to block $\\begin{pmatrix}a&-b\\\\b&a\\end{pmatrix}$ inside a `4×4` real `MatA`. For $[[1+i,1],[0,1-i]]$, `Det(MatA)=4` ($|\\det M|=2$) and `MatA^(-1)` gives $M^{-1} = \\begin{pmatrix}0.5-0.5i & -0.5 \\\\ 0 & 0.5+0.5i\\end{pmatrix}$ directly.',
    },
    trapWarning: {
      vi: 'Nhớ dấu trừ **`-b`** nằm ở **hàng 1 cột 2** của mỗi khối $2\\times 2$ $\\begin{pmatrix}a & -b \\\\ b & a\\end{pmatrix}$!',
      en: 'Place **`-b`** in the top-right entry of each $2\\times 2$ real block $\\begin{pmatrix}a & -b \\\\ b & a\\end{pmatrix}$.',
    },
    linkedProblemId: 'uni-06-matrix-inverse',
  },
  {
    id: 'trick-183-uni-matrix-gram-area-r4',
    code: '183',
    level: 'university',
    categoryKey: 'linear_algebra',
    category: { vi: 'Đại số tuyến tính', en: 'Linear Algebra' },
    modeFocus: 'MATRIX',
    speedTag: 'uni',
    title: {
      vi: 'Diện tích / Thể tích song song trong ℝ⁴ bằng Định thức Gram √det(AᵀA)',
      en: 'Parallelogram Area / Volume in ℝ⁴ via Gram Determinant √det(AᵀA)',
    },
    trigger: {
      vi: 'Tính diện tích hình bình hành tạo bởi 2 véc-tơ (hoặc thể tích hình hộp 3 véc-tơ) trong không gian 4 chiều $\\mathbb{R}^4$ nơi không dùng được tích có hướng 3D.',
      en: 'Compute $k$-dimensional parallelotope area/volume in $\\mathbb{R}^4$ without 3D cross products.',
    },
    magicNumbers: {
      vi: ['Xếp véc-tơ thành CỘT MatA (4×2)', 'Det(Trn(MatA) * MatA)', 'S = √Ans'],
      en: ['Enter vectors as COLS of MatA (4×2)', 'Det(Trn(MatA) * MatA)', 'S = √Ans'],
    },
    keySequence: ['KEY_MODE', 'KEY_4', 'KEY_1', 'KEY_4', 'KEY_2', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_MUL', 'KEY_OPTN', 'KEY_3', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Xếp hai véc-tơ $u=(1,1,0,1)^T$ và $v=(0,1,1,1)^T$ trong $\\mathbb{R}^4$ thành 2 cột của `MatA` ($4\\times 2$). Bấm **`Det(Trn(MatA)*MatA)`** $\\Rightarrow$ máy trả ngay **`5`**, suy ra diện tích hình bình hành là $S = \\sqrt{5}$ (còn diện tích tam giác là $\\frac{\\sqrt{5}}{2}$)!',
      en: 'Enter $u=(1,1,0,1)^T$ and $v=(0,1,1,1)^T$ as columns of `4×2` `MatA`, then evaluate `Det(Trn(MatA)*MatA) = 5`, so parallelogram area is $\\sqrt{5}$.',
    },
    trapWarning: {
      vi: 'Phải giữ đúng phép nhân **`Trn(MatA) * MatA`** ($2\\times 2$), không viết ngược `MatA * Trn(MatA)` (sẽ thành ma trận $4\\times 4$ suy biến có $\\det = 0$)!',
      en: 'Compute **`Trn(MatA) * MatA`** ($k\\times k$), never `MatA * Trn(MatA)` (whose determinant is `0` when $k < 4$).',
    },
    linkedProblemId: 'uni-02-matrix-det',
  },
  {
    id: 'trick-184-uni-polar-area-arc',
    code: '184',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Diện tích & Độ dài cung đường cong cực r(θ): S = ½∫ r² dθ, L = ∫ √(r² + r\'²) dθ',
      en: 'Polar Curve Area ½∫ r² dθ & Arc Length ∫ √(r² + r\'²) dθ via ∫',
    },
    trigger: {
      vi: 'Tính diện tích hình phẳng giới hạn bởi đường cong tọa độ cực $r = r(\\theta)$ (Cardioid, hoa hồng, xoắn ốc) hoặc độ dài cung cực trên $[\\alpha, \\beta]$.',
      en: 'Compute areas and arc lengths of polar curves $r = r(\\theta)$ directly in `RAD` mode.',
    },
    magicNumbers: {
      vi: ['Bật RAD', 'S = 0.5 · int(r(X)², α, β)', 'L = int(sqrt(r² + r\'²), α, β)'],
      en: ['Set RAD', 'S = 0.5 · int(r(X)², α, β)', 'L = int(sqrt(r² + r\'²), α, β)'],
    },
    keySequence: ['KEY_0', 'KEY_DOT', 'KEY_5', 'KEY_INT', 'KEY_LPAREN', 'KEY_1', 'KEY_ADD', 'KEY_COS', 'KEY_X', 'KEY_RPAREN', 'KEY_RPAREN', 'KEY_SQR', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_2', 'KEY_PI', 'KEY_EXE'],
    procedure: {
      vi: 'Bật **`RAD`**. Với đường tim (Cardioid) $r = 1 + \\cos\\theta$ trên $[0; 2\\pi]$: tính diện tích bấm `0.5*int((1+cos(X))^2, 0, 2*pi)` = **`4.712389`** ($= \\frac{3\\pi}{2}$); tính chu vi bấm `int(sqrt((1+cos(X))^2 + (-sin(X))^2), 0, 2*pi)` = **`8`**!',
      en: 'In `RAD` mode for cardioid $r = 1+\\cos\\theta$ on $[0, 2\\pi]$: `0.5*int((1+cos(X))^2, 0, 2*pi) = 4.712389` ($\\frac{3\\pi}{2}$), and arc length `int(sqrt((1+cos(X))^2+(-sin(X))^2), 0, 2*pi) = 8`.',
    },
    trapWarning: {
      vi: 'Nếu đề yêu cầu tính diện tích **1 cánh hoa hồng** (như $r = \\sin(2\\theta)$), tìm 2 cận liên tiếp tại $r(\\theta)=0$ (ví dụ $[0; \\pi/2]$) thay vì chạy hết $[0; 2\\pi]$!',
      en: 'For a single rose petal, integrate between two consecutive zeros of $r(\\theta)=0$, not over $[0, 2\\pi]$.',
    },
    linkedProblemId: 'uni-07-improper-int',
  },
  {
    id: 'trick-185-uni-surface-centroid',
    code: '185',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Diện tích mặt tròn xoay 2π∫ f√(1+f\'²) dx & Trọng tâm hình phẳng (x̄, ȳ)',
      en: 'Surface Area of Revolution & Plane Lamina Centroid (x̄, ȳ) via ∫',
    },
    trigger: {
      vi: 'Tính diện tích xung quanh mặt tròn xoay khi quay đường cong $y = f(x)$ quanh $Ox$, hoặc tìm tọa độ trọng tâm $(\\bar{x}, \\bar{y})$ của bản phẳng đồng chất.',
      en: 'Calculate surface area of revolution around $Ox$ or geometric centroid coordinates $(\\bar{x}, \\bar{y})$ in one step.',
    },
    magicNumbers: {
      vi: ['S_mặt = 2π·int(|f|√(1+f\'²), a, b)', 'x̄ = int(X·f(X),a,b) / int(f(X),a,b)'],
      en: ['S_surf = 2π·int(|f|√(1+f\'²), a, b)', 'x̄ = int(X·f(X),a,b) / int(f(X),a,b)'],
    },
    keySequence: ['KEY_2', 'KEY_PI', 'KEY_MUL', 'KEY_INT', 'KEY_X', 'KEY_SQR', 'KEY_MUL', 'KEY_SQRT', 'KEY_1', 'KEY_ADD', 'KEY_4', 'KEY_X', 'KEY_SQR', 'KEY_RPAREN', 'KEY_COMMA', 'KEY_0', 'KEY_COMMA', 'KEY_1', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Quay cung $y = x^2$ trên $[0; 1]$ quanh $Ox$: diện tích mặt bấm `2*pi*int(X^2*sqrt(1+(2*X)^2), 0, 1)` = **`3.80973`**. Tìm hoành độ trọng tâm miền dưới parabol $y=x^2$: bấm `int(X*X^2, 0, 1) / int(X^2, 0, 1)` $\\Rightarrow$ **`3/4`** (`0.75`); tung độ trọng tâm dùng công thức $\\bar{y} = \\frac{1}{2}\\frac{\\int f^2 dx}{\\int f dx}$!',
      en: 'Revolving $y=x^2$ on $[0, 1]$ around $Ox$: surface area `2*pi*int(X^2*sqrt(1+(2*X)^2), 0, 1) = 3.80973`. Centroid $\\bar{x} = \\frac{\\int_0^1 x^3 dx}{\\int_0^1 x^2 dx} = \\frac{3}{4}$.',
    },
    trapWarning: {
      vi: 'Đừng quên nhân **`2π`** (không phải $\\pi$!) và luôn bọc `sqrt(1 + (f\'(X))^2)` trong công thức diện tích mặt tròn xoay!',
      en: 'Surface area uses factor **`2π`** (not $\\pi$) times $|f(x)|\\sqrt{1 + f\'(x)^2}$, distinct from volume $\\pi\\int f^2$.',
    },
    linkedProblemId: 'uni-07-improper-int',
  },
  {
    id: 'trick-186-uni-curvature-radius',
    code: '186',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Độ cong κ = |f\'\'|/(1+f\'²)^(3/2) & Bán kính cong R = 1/κ bằng d/dx + sai phân cấp 2',
      en: 'Curve Curvature κ & Radius of Curvature R = 1/κ via d/dx + 2nd Difference',
    },
    trigger: {
      vi: 'Tìm độ cong $\\kappa(x_0)$ và bán kính đường tròn mật tiếp (bán kính cong $R$) của đồ thị $y = f(x)$ tại $x_0$ (Giải tích / Cơ học).',
      en: 'Compute curvature $\\kappa(x_0)$ and radius of curvature $R = 1/\\kappa$ for any smooth curve $y = f(x)$.',
    },
    magicNumbers: {
      vi: ['diff(f, x₀) → STO A', 'f\'\'(x₀) (h=0.001) → STO B', 'R = (1+A²)^1.5 / |B|'],
      en: ['diff(f, x₀) → STO A', 'f\'\'(x₀) (h=0.001) → STO B', 'R = (1+A²)^1.5 / |B|'],
    },
    keySequence: ['KEY_LPAREN', 'KEY_1', 'KEY_ADD', 'KEY_ALPHA', 'KEY_NEG', 'KEY_SQR', 'KEY_RPAREN', 'KEY_POW', 'KEY_1', 'KEY_DOT', 'KEY_5', 'KEY_RIGHT', 'KEY_DIV', 'KEY_ABS', 'KEY_ALPHA', 'KEY_ABS', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Tại $x_0 = 0$ của $y = e^x$: bấm `diff(e^X, 0) = 1 → STO A`. Tính đạo hàm cấp 2 bằng sai phân $h = 10^{-3}$: `(e^(0.001) - 2*e^0 + e^(-0.001)) / 0.001^2 = 1 → STO B`. Bấm `abs(B)/(1+A^2)^1.5` = **`0.35355`** ($\\kappa$) và `(1+A^2)^1.5/abs(B)` = **`2.82843`** ($R = 2\\sqrt{2}$)!',
      en: 'At $x_0=0$ on $y=e^x$: `diff(e^X, 0) = 1 → A`, second difference `(e^(0.001)-2*e^0+e^(-0.001))/0.001^2 = 1 → B`. Evaluate `abs(B)/(1+A^2)^1.5 = 0.35355` ($\\kappa$) and `(1+A^2)^1.5/abs(B) = 2.82843` ($R=2\\sqrt{2}$).',
    },
    trapWarning: {
      vi: 'Giữ bước sai phân ở **`h = 0.001`** (không lấy nhỏ hơn $10^{-4}$ vì chia $h^2$ sẽ mất chữ số có nghĩa)!',
      en: 'Keep step size **`h = 0.001`** in the 2nd-difference formula so $h^2$ avoids floating-point cancellation.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-187-uni-implicit-diff',
    code: '187',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Đạo hàm hàm ẩn F(x, y) = 0: Tính y\'(x₀) = −F_x / F_y tại (x₀, y₀) bằng 2 lần d/dx',
      en: 'Implicit Differentiation y\'(x₀) = −F_x / F_y at (x₀, y₀) via Two d/dx Calls',
    },
    trigger: {
      vi: 'Cho phương trình hàm ẩn $F(x, y) = 0$ đi qua điểm $(x_0, y_0)$, cần tính hệ số góc tiếp tuyến $y\'(x_0)$ mà không phải đạo hàm cả biểu thức cồng kềnh.',
      en: 'Find $dy/dx$ at $(x_0, y_0)$ on an implicit curve $F(x, y) = 0$ using two `d/dx` calls.',
    },
    magicNumbers: {
      vi: ['F_x = diff(F(X, y₀), x₀) → STO A', 'F_y = diff(F(x₀, X), y₀) → STO B', 'y\' = −A / B'],
      en: ['F_x = diff(F(X, y₀), x₀) → STO A', 'F_y = diff(F(x₀, X), y₀) → STO B', 'y\' = −A / B'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_X', 'KEY_SHIFT', 'KEY_SQR', 'KEY_ADD', 'KEY_1', 'KEY_DOT', 'KEY_5', 'KEY_SHIFT', 'KEY_SQR', 'KEY_SUB', 'KEY_4', 'KEY_DOT', 'KEY_5', 'KEY_X', 'KEY_RIGHT', 'KEY_1', 'KEY_DOT', 'KEY_5', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Xét đường cong lá Descartes $x^3 + y^3 - 3xy = 0$ tại $(1.5; 1.5)$: cố định $y=1.5$, bấm `diff(X^3 + 1.5^3 - 3*X*1.5, 1.5)` = `2.25 → STO A`. Đổi vai trò cố định $x=1.5$, bấm `diff(1.5^3 + X^3 - 3*1.5*X, 1.5)` = `2.25 → STO B`. Bấm `-A / B` $\\Rightarrow$ **`-1`**!',
      en: 'On $x^3+y^3-3xy=0$ at $(1.5, 1.5)$: evaluate `diff(X^3+1.5^3-3*X*1.5, 1.5) = 2.25 → A` and `diff(1.5^3+X^3-3*1.5*X, 1.5) = 2.25 → B`, then `-A/B = -1`.',
    },
    trapWarning: {
      vi: 'Cẩn thận **dấu trừ** trong công thức $y\' = -\\frac{F_x}{F_y}$ và kiểm tra trước điểm $(x_0, y_0)$ có thật sự nằm trên đường cong $F(x_0, y_0)=0$ không!',
      en: 'Never drop the minus sign in $y\' = -F_x / F_y$, and check $F_y \\ne 0$ at $(x_0, y_0)$.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-188-uni-lagrange-verify',
    code: '188',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Nhiều biến (ĐH)', en: 'Multivariable Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Kiểm chứng cực trị có điều kiện Lagrange (∇f = λ∇g) bằng tỷ số f_x/g_x = f_y/g_y',
      en: 'Verify Constrained Extrema (Lagrange Multipliers) via Ratio f_x/g_x = f_y/g_y',
    },
    trigger: {
      vi: 'Kiểm tra điểm $(x_0, y_0)$ nào trong 4 đáp án là điểm cực trị có điều kiện của $f(x, y)$ với ràng buộc $g(x, y) = 0$ (Giải tích 2).',
      en: 'Verify Lagrange multiplier stationarity $\\nabla f = \\lambda \\nabla g$ across candidate constrained extrema.',
    },
    magicNumbers: {
      vi: ['diff(f(X,y₀), x₀) / diff(g(X,y₀), x₀)', 'So khớp với tỷ số theo y'],
      en: ['diff(f(X,y₀), x₀) / diff(g(X,y₀), x₀)', 'Compare against y-derivative ratio'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_X', 'KEY_RIGHT', 'KEY_2', 'KEY_RIGHT', 'KEY_DIV', 'KEY_SHIFT', 'KEY_INT', 'KEY_X', 'KEY_SQR', 'KEY_ADD', 'KEY_4', 'KEY_SUB', 'KEY_8', 'KEY_RIGHT', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Tối ưu $f(x,y) = xy$ với ràng buộc $g(x,y) = x^2 + 4y^2 - 8 = 0$, thử ứng viên $(2; 1)$: bấm `diff(X*1, 2) / diff(X^2+4*1^2-8, 2)` = **`1/4`**, rồi bấm `diff(2*X, 1) / diff(2^2+4*X^2-8, 1)` = **`1/4`**! Hai tỷ số khớp bằng $\\lambda = \\frac{1}{4}$ xác nhận đúng điểm dừng Lagrange!',
      en: 'Optimize $f=xy$ subject to $x^2+4y^2-8=0$ at $(2, 1)$: `diff(X*1, 2)/diff(X^2+4*1^2-8, 2) = 1/4` matches `diff(2*X, 1)/diff(2^2+4*X^2-8, 1) = 1/4` ($\\lambda = 1/4$).',
    },
    trapWarning: {
      vi: 'Ngoài điều kiện $\\nabla f = \\lambda \\nabla g$, điểm ứng viên bắt buộc phải thỏa mãn **ràng buộc $g(x_0, y_0) = 0$** — hãy kiểm `g(x₀, y₀)` bằng `CALC` trước!',
      en: 'Check constraint feasibility $g(x_0, y_0) = 0$ first before testing the gradient ratios.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-189-uni-exact-ode-test',
    code: '189',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Kiểm tra nhanh PTVP toàn phần (M_y = N_x) & chọn nghiệm tổng quát U(x,y) = C bằng d/dx',
      en: 'Test Exact ODEs (M_y = N_x) & Match Implicit Solutions U(x,y) = C via d/dx',
    },
    trigger: {
      vi: 'Xét phương trình $M(x,y)dx + N(x,y)dy = 0$ có phải vi phân toàn phần không ($M_y = N_x$), và kiểm chứng hàm ẩn đáp án $U(x,y) = C$ bằng cách kiểm $U_x = M, U_y = N$.',
      en: 'Verify ODE exactness ($\\partial M/\\partial y = \\partial N/\\partial x$) and match implicit solution $U(x,y)=C$ numerically.',
    },
    magicNumbers: {
      vi: ['Điểm lẻ (x₀, y₀) = (1.3, 2.1)', 'M_y = diff(M(1.3, X), 2.1)', 'N_x = diff(N(X, 2.1), 1.3)'],
      en: ['Generic point (x₀, y₀) = (1.3, 2.1)', 'M_y = diff(M(1.3, X), 2.1)', 'N_x = diff(N(X, 2.1), 1.3)'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_INT', 'KEY_2', 'KEY_MUL', 'KEY_1', 'KEY_DOT', 'KEY_3', 'KEY_X', 'KEY_ADD', 'KEY_3', 'KEY_RIGHT', 'KEY_2', 'KEY_DOT', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Với $(2xy + 3)dx + (x^2 - 1)dy = 0$, thử tại $(1.3; 2.1)$: bấm `diff(2*1.3*X + 3, 2.1)` = **`2.6`**, và `diff(X^2 - 1, 1.3)` = **`2.6`** $\\Rightarrow M_y = N_x$, chắc chắn là PTVP toàn phần! Tương tự, với $U(x,y) = C$ ở 4 đáp án, kiểm `diff(U(X, 2.1), 1.3)` phải khớp $M(1.3, 2.1)$.',
      en: 'For $(2xy+3)dx + (x^2-1)dy=0$ at $(1.3, 2.1)$: `diff(2*1.3*X+3, 2.1) = 2.6` equals `diff(X^2-1, 1.3) = 2.6` ($M_y = N_x$). Verify any candidate $U(x,y)=C$ via `U_x = M` and `U_y = N`.',
    },
    trapWarning: {
      vi: 'Nếu phương trình chia vế phải cho $dy$, cẩn thận **dấu trừ** khi chuyển về chuẩn $M\\,dx + N\\,dy = 0$!',
      en: 'Rewrite the equation into standard $M\\,dx + N\\,dy = 0$ form with careful attention to minus signs.',
    },
    linkedProblemId: 'hs-08-antideriv-diff',
  },
  {
    id: 'trick-190-uni-sheet-gauss-seidel',
    code: '190',
    level: 'university',
    categoryKey: 'numerical_methods',
    category: { vi: 'Phương pháp tính (ĐH)', en: 'Numerical Analysis' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'uni',
    title: {
      vi: 'Lặp Gauss–Seidel giải hệ 3×3 chéo trội trực tiếp trên SPREADSHEET (3 cột cập nhật chéo)',
      en: 'Gauss–Seidel 3×3 Iterative Linear Solver in SPREADSHEET (Live Row Coupling)',
    },
    trigger: {
      vi: 'Môn Phương pháp tính yêu cầu lặp Gauss–Seidel cho hệ $3\\times 3$ chéo trội và ghi rõ từng giá trị $x^{(k)}, y^{(k)}, z^{(k)}$ qua các bước lặp.',
      en: 'Compute exact step-by-step Gauss–Seidel iterates for diagonally dominant $3\\times 3$ systems.',
    },
    magicNumbers: {
      vi: ['A2=(7+B1−C1)/4', 'B2=(21+4*A2+C1)/8 (dùng A2 mới!)', 'C2=(15+2*A2−B2)/5'],
      en: ['A2=(7+B1−C1)/4', 'B2=(21+4*A2+C1)/8 (uses new A2!)', 'C2=(15+2*A2−B2)/5'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Hệ $4x-y+z=7;\\; 4x-8y+z=-21;\\; -2x+y+5z=15$: nhập `A1=0, B1=0, C1=0`. Dùng `OPTN → 1 (Fill Formula)` kéo xuống dòng 12: `A2:A12`=`=(7+B1-C1)/4`, `B2:B12`=`=(21+4*A2+C1)/8` (dùng ngay `A2` mới!), `C2:C12`=`=(15+2*A2-B2)/5`. Tới dòng 12 hội tụ chính xác **`(2.0000; 4.0000; 3.0000)`**!',
      en: 'Start at `A1=0, B1=0, C1=0`, then fill `A2:A12` with `=(7+B1-C1)/4`, `B2:B12` with `=(21+4*A2+C1)/8` (using fresh `A2`), and `C2:C12` with `=(15+2*A2-B2)/5`: row 12 reaches `(2.0000, 4.0000, 3.0000)`.',
    },
    trapWarning: {
      vi: 'Phải sắp xếp lại thứ tự phương trình sao cho đường chéo chính **trội chặt** ($|a_{ii}| > \\sum_{j\\ne i}|a_{ij}|$) trước khi lặp, nếu không dãy lặp sẽ phân kỳ!',
      en: 'Reorder rows first so the system is diagonally dominant; otherwise Gauss–Seidel may diverge.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-191-uni-sheet-forward-diff',
    code: '191',
    level: 'university',
    categoryKey: 'numerical_methods',
    category: { vi: 'Phương pháp tính (ĐH)', en: 'Numerical Analysis' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'uni',
    title: {
      vi: 'Lập bảng Sai phân tiến Δy, Δ²y, Δ³y (Nội suy Newton) & tìm bậc đa thức trong SPREADSHEET',
      en: 'Forward Difference Table Δy, Δ²y, Δ³y (Newton Interpolation) in SPREADSHEET',
    },
    trigger: {
      vi: 'Cho bảng $y_0, y_1, \\dots, y_n$ tại các mốc cách đều, cần lập bảng sai phân tiến $\\Delta^k y_i$ phục vụ đa thức nội suy Newton hoặc tìm bậc của dãy đa thức.',
      en: 'Build a complete Newton forward-difference table $\\Delta y, \\Delta^2 y, \\Delta^3 y$ and identify polynomial degree instantly.',
    },
    magicNumbers: {
      vi: ['Cột A: dữ liệu y₀..y₅', 'B1:B5 = A2−A1', 'C1:C4 = B2−B1, D1:D3 = C2−C1'],
      en: ['Col A: data y₀..y₅', 'B1:B5 = A2−A1', 'C1:C4 = B2−B1, D1:D3 = C2−C1'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập $y = [1, 0, 5, 22, 57, 116]$ vào `A1:A6`. Dùng `OPTN → 1 (Fill Formula)` cho `B1:B5` (`=A2-A1`), `C1:C4` (`=B2-B1`), `D1:D3` (`=C2-C1`). Đọc ngay các sai phân đầu hàng 1: $\\Delta y_0 = -1, \\Delta^2 y_0 = 6$, và cả cột `D` (`D1..D3`) bằng hằng số **`6`** $\\Rightarrow$ chốt ngay bậc 3!',
      en: 'Enter `A1:A6 = [1, 0, 5, 22, 57, 116]`, then fill `B1:B5 = A2-A1`, `C1:C4 = B2-B1`, `D1:D3 = C2-C1`. Read $\\Delta y_0 = -1, \\Delta^2 y_0 = 6$ and constant column `D = 6` (proving degree 3).',
    },
    trapWarning: {
      vi: 'Cột $\\Delta^k$ luôn ngắn hơn cột trước **1 dòng** (dừng ở `B5`, `C4`, `D3`) — kéo lố xuống `B6` sẽ trừ vào ô trống bằng `0`!',
      en: 'Each successive difference column has one fewer entry (`B5`, `C4`, `D3`) — never extend into blank rows.',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-192-uni-sheet-romberg',
    code: '192',
    level: 'university',
    categoryKey: 'numerical_methods',
    category: { vi: 'Phương pháp tính (ĐH)', en: 'Numerical Analysis' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'uni',
    title: {
      vi: 'Ngoại suy Richardson & Tích phân Romberg (O(h⁴) → O(h⁶)) trực tiếp trên SPREADSHEET',
      en: 'Richardson Extrapolation & Romberg Integration Table in SPREADSHEET',
    },
    trigger: {
      vi: 'Từ các giá trị hình thang $T(h), T(h/2), T(h/4)$, lập bảng tam giác Romberg tăng tốc độ hội tụ lên bậc $O(h^4), O(h^6)$ không nhầm hệ số.',
      en: 'Accelerate trapezoidal estimates $T(h), T(h/2), T(h/4)$ to $O(h^4)$ and $O(h^6)$ accuracy in `SPREADSHEET`.',
    },
    magicNumbers: {
      vi: ['Cột A: T(h), T(h/2), T(h/4)', 'B1:B2 = (4*A2−A1)/3', 'C1 = (16*B2−B1)/15'],
      en: ['Col A: T(h), T(h/2), T(h/4)', 'B1:B2 = (4*A2−A1)/3', 'C1 = (16*B2−B1)/15'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập 3 xấp xỉ hình thang cho $\\int_0^1 e^x dx$ vào `A1:A3`: `1.859140914`, `1.753931092`, `1.727221905`. Điền `B1:B2` bằng `=(4*A2-A1)/3` (Simpson `1.718861, 1.718319`), và `C1 = =(16*B2-B1)/15` thu được Romberg **`1.7182827`** (sai số chỉ $8.6\\times 10^{-7}$ so với $e-1$)!',
      en: 'Enter trapezoidal values in `A1:A3`, fill `B1:B2 = (4*A2-A1)/3`, and set `C1 = (16*B2-B1)/15`: `C1` hits `1.7182827` (within $8.6\\times 10^{-7}$ of $e - 1$).',
    },
    trapWarning: {
      vi: 'Hệ số tổng quát cột thứ $k$ ($k \\ge 1$) là $\\dfrac{4^k R_{i,k-1} - R_{i-1,k-1}}{4^k - 1}$ (`4/3`, rồi `16/15`, rồi `64/63`) — chỉ dùng khi bước lưới chia **đôi** liên tiếp!',
      en: 'Column weights follow $(4^k - 1)$ (`4/3`, `16/15`, `64/63`), valid only when step size halves at each row.',
    },
    linkedProblemId: 'uni-07-improper-int',
  },
  {
    id: 'trick-193-uni-comp-gamma-beta',
    code: '193',
    level: 'university',
    categoryKey: 'calculus_uni',
    category: { vi: 'Giải tích Đại học', en: 'University Calculus' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Tính nhanh Tích phân Euler — Hàm Gamma Γ(s) & Hàm Beta B(p, q) nhờ Tanh-Sinh',
      en: 'Evaluate Euler Gamma Γ(s) & Beta B(p, q) Integrals via G7-K15 + Tanh-Sinh',
    },
    trigger: {
      vi: 'Tính các tích phân suy rộng chuẩn hàm đặc biệt $\\Gamma(s) = \\int_0^\\infty x^{s-1}e^{-x}dx$ và $B(p, q) = \\int_0^1 x^{p-1}(1-x)^{q-1}dx$ (kể cả khi $0 < p, q < 1$).',
      en: 'Compute Euler Gamma and Beta integrals directly even with singularities at both endpoints $0$ and $1$.',
    },
    magicNumbers: {
      vi: ['B(0.5, 0.5): int(X^(-0.5)*(1−X)^(-0.5), 0, 1)', 'Γ(0.5): int(X^(-0.5)*e^(-X), 0, 20)'],
      en: ['B(0.5, 0.5): int(X^(-0.5)*(1−X)^(-0.5), 0, 1)', 'Γ(0.5): int(X^(-0.5)*e^(-X), 0, 20)'],
    },
    keySequence: ['KEY_INT', 'KEY_X', 'KEY_POW', 'KEY_NEG', 'KEY_0', 'KEY_DOT', 'KEY_5', 'KEY_RIGHT', 'KEY_MUL', 'KEY_LPAREN', 'KEY_1', 'KEY_SUB', 'KEY_X', 'KEY_RPAREN', 'KEY_POW', 'KEY_NEG', 'KEY_0', 'KEY_DOT', 'KEY_5', 'KEY_RIGHT', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Nhờ cầu phương `Tanh-Sinh` xử lý kỳ dị tại cả hai đầu `0` và `1`: bấm `int(X^(-0.5)*(1-X)^(-0.5), 0, 1)` = **`3.1415926`** ($= \\pi$), và `int(X^(-0.5)*e^(-X), 0, 20)` = **`1.7724538`** ($= \\sqrt{\\pi}$)! Kiểm nhanh công thức $B(p,q)=\\frac{\\Gamma(p)\\Gamma(q)}{\\Gamma(p+q)}$ trong vài giây.',
      en: 'Double-Exponential `Tanh-Sinh` handles singularities at both endpoints simultaneously: `int(X^(-0.5)*(1-X)^(-0.5), 0, 1) = 3.1415926` ($\\pi$) and `int(X^(-0.5)*e^(-X), 0, 20) = 1.7724538` ($\\sqrt{\\pi}$).',
    },
    trapWarning: {
      vi: 'Với hàm Gamma $\\Gamma(s)$ khi $s$ lớn ($s > 5$), nên rút gọn trước bằng hệ thức $\\Gamma(s+1) = s\\Gamma(s)$ xuống $s \\in (0; 1]$ rồi mới bấm tích phân từ `0` đến `20`!',
      en: 'For large $s$, use $\\Gamma(s+1)=s\\Gamma(s)$ to reduce $s$ into $(0, 1]$ before integrating on `[0, 20]`.',
    },
    linkedProblemId: 'uni-07-improper-int',
  },
];
