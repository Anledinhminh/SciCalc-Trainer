import type { CalculatorTrick } from './types';

export const TRICKS_COMPLEX: CalculatorTrick[] = [
  {
    id: 'trick-53-cmplx-optn-basics',
    code: '53',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức', en: 'Complex Numbers' },
    modeFocus: 'CMPLX',
    speedTag: 'fast',
    title: {
      vi: 'Trọn bộ lệnh CMPLX + OPTN: Liên hợp, Mô-đun, Arg & đổi cực r∠θ',
      en: 'Complete CMPLX + OPTN Toolkit: Conjg, Abs, Arg & Polar r∠θ',
    },
    trigger: {
      vi: 'Tính $z$, $\\bar{z}$, $|z|$, phần thực/ảo hoặc biểu diễn lượng giác $r\\angle\\theta$.',
      en: 'Compute $z$, $\\bar{z}$, $|z|$, real/imaginary parts, and polar form.',
    },
    magicNumbers: {
      vi: ['ENG → i', 'OPTN → 1..6', 'Abs → |z|'],
      en: ['ENG → i', 'OPTN → 1..6', 'Abs → |z|'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_OPTN', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 2 (CMPLX)`, phím `ENG` gõ `i`, bấm `OPTN` gọi `1:Arg(`, `2:Conjg(`, `3:ReP(`, `4:ImP(`, `5:▶r∠θ`, `6:▶a+bi`.',
      en: 'In `CMPLX (MENU → 2)`, `ENG` types `i` and `OPTN` accesses `Arg`, `Conjg`, `ReP`, `ImP`, `▶r∠θ`, `▶a+bi`.',
    },
    trapWarning: {
      vi: 'Phím `Abs` tính ngay mô-đun $|z|$ mà không cần tách phần thực, phần ảo.',
      en: 'Use `Abs` directly on any complex expression to compute modulus.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-54-vdc-cmplx-circle-table',
    code: '54',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Cực trị Min–Max Số phức trên đường tròn bằng lượng giác hóa + quét TABLE',
      en: '9+ Master Trick: Complex Min–Max on Circles via Trig Parameterization + TABLE',
    },
    trigger: {
      vi: 'Cho $|z - (a+bi)| = R$, tìm GTLN/GTNN của biểu thức phức tạp $P = |z - z_1| + k|z - z_2|$ hoặc $|z^2 + az + b|$.',
      en: 'Given $|z - z_0| = R$, find exact Min/Max of complex expressions like $|z-z_1| + k|z-z_2|$.',
    },
    magicNumbers: {
      vi: ['x = a + R·cos(X), y = b + R·sin(X)', 'TABLE X ∈ [0; 360] (DEG)'],
      en: ['x = a + R·cos(X), y = b + R·sin(X)', 'TABLE X ∈ [0; 360] (DEG)'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_SQRT', 'KEY_COS', 'KEY_X', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Đặt máy ở `DEG`. Từ $|z - (a+bi)| = R$, tham số hóa $x = a + R\\cos X, y = b + R\\sin X$. Viết $|z - (c+di)| = \\sqrt{(x-c)^2 + (y-d)^2}$ rồi quét `TABLE` từ `0` đến `360` (`Step = 15`), sau đó quét tinh quanh góc tối ưu với `Step = 1`!',
      en: 'Set `DEG`, parameterize $x = a+R\\cos X, y = b+R\\sin X$, rewrite moduli as Euclidean distances, and scan `TABLE` over `[0; 360]` (`Step = 15`, then refine with `Step = 1`).',
    },
    trapWarning: {
      vi: 'Kỹ thuật này phá sạch 100% bài Min–Max đường tròn (kể cả trọng số $2|z-z_1| + 3|z-z_2|$ mà hình học thuần túy rất khó dựng điểm Apollonius!).',
      en: 'Handles weighted sums $2|z-z_1|+3|z-z_2|$ effortlessly without geometric Apollonius constructions.',
    },
    linkedProblemId: 'hs-02-table-minmax',
  },
  {
    id: 'trick-55-vdc-cmplx-100-001i',
    code: '55',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Giải PT chứa đồng thời z và liên hợp z̄ bằng gán z = 100 + 0.01i',
      en: '9+ Trick: Crack Linear Equations in z and z̄ via z = 100 + 0.01i',
    },
    trigger: {
      vi: 'Giải phương trình $(2+i)z + (1-3i)\\bar{z} = 5 + 4i$ tìm $z = a + bi$ mà không cần nhân phá tay.',
      en: 'Solve linear equations mixing $z$ and $\\bar{z}$ without manual expansion.',
    },
    magicNumbers: {
      vi: ['z = 100 + 0.01i', 'Tách thực/ảo → Hệ 2 ẩn EQN'],
      en: ['z = 100 + 0.01i', 'Split Re/Im → 2-var EQN'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_ADD', 'KEY_0', 'KEY_DOT', 'KEY_0', 'KEY_1', 'KEY_I', 'KEY_EXE'],
    procedure: {
      vi: 'Trong `CMPLX`, nhập vế trái `VT(z)` với `z = 1` (được $p_1 + q_1 i$ là hệ số của $a$), rồi bấm với `z = i` (được $p_2 + q_2 i$ là hệ số của $b$)! Đưa vào `EQN` hệ 2 ẩn: `p₁a + p₂b = Re(VP)` và `q₁a + q₂b = Im(VP)` ra ngay $(a, b)$ chính xác tuyệt đối!',
      en: 'Evaluate LHS at $z=1$ to get column 1 $(p_1, q_1)$ and at $z=i$ to get column 2 $(p_2, q_2)$, then solve the 2×2 real system in `EQN`!',
    },
    trapWarning: {
      vi: 'Chỉ dùng cách `z = 1` & `z = i` cho phương trình **bậc nhất** theo $z, \\bar{z}$ (nếu có thêm $|z|$, đặt $m = |z|$ rồi rút $z$ theo $m$).',
      en: 'Applies to linear equations in $z, \\bar{z}$; if $|z|$ also appears, treat $|z|=m$ as a real parameter.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-56-vdc-cmplx-huge-power',
    code: '56',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tính lũy thừa bậc siêu lớn $(a + bi)^{2026}$ bằng Moivre r∠θ chia dư 360°',
      en: '9+ Trick: Huge Complex Powers $(a + bi)^{2026}$ via Polar Moivre & mod 360°',
    },
    trigger: {
      vi: 'Tính $(1 + i)^{2026}$ hoặc $\\left(\\frac{1 + i\\sqrt{3}}{2}\\right)^{2025}$ (bấm trực tiếp bị tràn số!).',
      en: 'Compute high integer powers of complex numbers without overflow.',
    },
    magicNumbers: {
      vi: ['OPTN → 5 (▶r∠θ)', 'rⁿ ∠ (n·θ mod 360°)'],
      en: ['OPTN → 5 (▶r∠θ)', 'rⁿ ∠ (n·θ mod 360°)'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_1', 'KEY_ADD', 'KEY_I', 'KEY_EXE', 'KEY_OPTN', 'KEY_5'],
    procedure: {
      vi: 'Bật `DEG`, nhập cơ số $z$ trong `CMPLX`, bấm `OPTN → 5 (▶r∠θ)` đọc $r$ và góc $\\theta$ (ví dụ $1+i = \\sqrt{2}\\angle 45^\\circ$). Tính góc mới $n\\theta \\pmod{360^\\circ}$ (bấm `2026*45` chia 360 lấy phần dư), suy ra ngay $z^n = r^n(\\cos\\varphi + i\\sin\\varphi)$!',
      en: 'Convert $z$ to $r\\angle\\theta$ via `OPTN → 5`, reduce $n\\theta \\pmod{360^\\circ}$, and evaluate $r^n(\\cos\\varphi + i\\sin\\varphi)$.',
    },
    trapWarning: {
      vi: 'Nếu đề là $\\left(\\frac{1+i}{1-i}\\right)^{2026}$, hãy bấm rút gọn bên trong ngoặc trước (ra $i$, chu kỳ 4 cực gọn)!',
      en: 'Simplify any fraction inside the parentheses first before applying De Moivre.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-57-vdc-cmplx-locus-3pts',
    code: '57',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm Quỹ tích w = (az+b)/(cz+d) (đường tròn → đường tròn/thẳng) bằng 3 điểm ảnh',
      en: '9+ Trick: Find Image Circle/Line of Möbius Map w = (az+b)/(cz+d) via 3 Points',
    },
    trigger: {
      vi: 'Biết $|z - z_0| = R$, tìm tâm và bán kính đường tròn quỹ tích của $w = (2+i)z + 3 - i$ hoặc phân tuyến tính.',
      en: 'Find center and radius of the locus of $w(z)$ when $z$ traces a circle.',
    },
    magicNumbers: {
      vi: ['Chọn 3 điểm trên |z−z₀|=R: z₀+R, z₀−R, z₀+Ri', 'Tính w₁, w₂, w₃ → EQN tâm đường tròn'],
      en: ['Pick 3 pts on |z−z₀|=R: z₀+R, z₀−R, z₀+Ri', 'Compute w₁, w₂, w₃ → EQN circle center'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_CALC', 'KEY_EXE'],
    procedure: {
      vi: 'Chọn 3 điểm cực dễ trên đường tròn gốc: $z_1 = z_0 + R$, $z_2 = z_0 - R$, $z_3 = z_0 + Ri$. Tính 3 ảnh $w_1, w_2, w_3$ trong `CMPLX`. Với phép tuyến tính $w = Az + B$, tâm ngay là trung điểm $(w_1 + w_2)/2$ và bán kính là $|w_1 - w_2|/2$!',
      en: 'Evaluate $w$ at $z_0+R$, $z_0-R$, $z_0+Ri$ in `CMPLX`. For linear maps, center is $(w_1+w_2)/2$ and radius is $|w_1-w_2|/2$; for Möbius maps, fit a circle through $w_1, w_2, w_3$ in `EQN`.',
    },
    trapWarning: {
      vi: 'Với phân tuyến tính $w = \\frac{az+b}{cz+d}$, nếu 3 điểm ảnh $w_1, w_2, w_3$ thẳng hàng thì quỹ tích là **đường thẳng**!',
      en: 'If the 3 image points are collinear, the image is a line rather than a circle.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-58-vdc-cmplx-sqrt-pol',
    code: '58',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'Tìm nhanh Căn bậc 2 của số phức $z = a + bi$ bằng Pol chia đôi góc trong 8 giây',
      en: '8-Second Complex Square Root via Pol(a, b) Half-Angle Method',
    },
    trigger: {
      vi: 'Giải PT bậc 2 hệ số phức có $\\Delta = 3 + 4i$ cần lấy căn bậc 2 của $\\Delta$.',
      en: 'Take $\\sqrt{a + bi}$ quickly when solving complex-coefficient quadratics.',
    },
    magicNumbers: {
      vi: ['Pol(a, b) → r, θ', '√r ∠ (θ/2) → Rec(√r, θ/2)'],
      en: ['Pol(a, b) → r, θ', '√r ∠ (θ/2) → Rec(√r, θ/2)'],
    },
    keySequence: ['KEY_SHIFT', 'KEY_ADD', 'KEY_3', 'KEY_SHIFT', 'KEY_RPAREN', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Bấm `Pol(a, b)` (tự lưu $r \\to X, \\theta \\to Y$). Sau đó bấm ngay `Rec(sqrt(X), Y/2)` ra cặp $(u, v)$ — hai căn bậc 2 chính là $\\pm(u + vi)$!',
      en: 'Run `Pol(a, b)` (stores $r \\to X, \\theta \\to Y$), then run `Rec(sqrt(X), Y/2)` to get both roots $\\pm(u + vi)$!',
    },
    trapWarning: {
      vi: 'Luôn có **2 căn bậc hai đối nhau** $+(u+vi)$ và $-(u+vi)$. Kiểm tra ngược lại bằng $(u+vi)^2$ trong `CMPLX`.',
      en: 'There are always two opposite square roots $\\pm(u+vi)$; check by squaring in `CMPLX`.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
  {
    id: 'trick-59-cmplx-poly-roots-eqn',
    code: '59',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức', en: 'Complex Numbers' },
    modeFocus: 'EQN',
    speedTag: 'fast',
    title: {
      vi: 'Giải PT bậc 2, 3, 4 nghiệm phức trong EQN & tính biểu thức $|z_1|^2 + |z_2|^2$',
      en: 'Solve Degree 2–4 Complex Roots in EQN & Compute Symmetric Expressions',
    },
    trigger: {
      vi: 'Cho $z_1, z_2$ là 2 nghiệm phức của $z^2 - 2z + 5 = 0$, tính $P = |z_1|^2 + |z_2|^2$ hoặc $z_1^3 + z_2^3$.',
      en: 'Find complex roots of real-coefficient polynomials and evaluate symmetric expressions.',
    },
    magicNumbers: {
      vi: ['MENU → 9 → 2 → 2', 'Đọc z₁ = 1 + 2i, z₂ = 1 − 2i'],
      en: ['MENU → 9 → 2 → 2', 'Read z₁ = 1 + 2i, z₂ = 1 − 2i'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_2', 'KEY_2', 'KEY_1', 'KEY_EXE', 'KEY_NEG', 'KEY_2', 'KEY_EXE', 'KEY_5', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 9 → 2` chọn bậc 2/3/4, máy xuất thẳng nghiệm phức $a \\pm bi$. Chuyển sang `CMPLX` bấm trực tiếp biểu thức theo $z_1, z_2$.',
      en: 'Solve directly in polynomial `EQN`, read $a \\pm bi$, then plug into `CMPLX` to evaluate the target expression.',
    },
    trapWarning: {
      vi: 'Với PT bậc 2 hệ số thực có 2 nghiệm phức liên hợp $z_1, z_2$: nhớ luôn có $|z_1| = |z_2| = \\sqrt{c/a}$!',
      en: 'For real quadratics with complex conjugate roots, $|z_1| = |z_2| = \\sqrt{c/a}$ immediately.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-60-vdc-cmplx-unit-circle',
    code: '60',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Chuẩn hóa số phức |z₁| = |z₂| = 1 bằng chọn góc đặc biệt z₁ = 1, z₂ = 1∠θ',
      en: '9+ Trick: Normalize |z₁| = |z₂| = 1 by Setting z₁ = 1 and z₂ = 1∠θ',
    },
    trigger: {
      vi: 'Cho $|z_1| = |z_2| = 1$ và $|z_1 + z_2| = \\sqrt{3}$, tính $|z_1 - z_2|$ hoặc $|2z_1 + 3z_2|$.',
      en: 'Given $|z_1|=|z_2|=r$ and $|z_1+z_2|=k$, compute $|az_1+bz_2|$.',
    },
    magicNumbers: {
      vi: ['Chọn z₁ = 1', 'cos(θ) = (|z₁+z₂|² − 2)/2', 'z₂ = cosθ + i·sinθ'],
      en: ['Pick z₁ = 1', 'cos(θ) = (|z₁+z₂|² − 2)/2', 'z₂ = cosθ + i·sinθ'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_ABS', 'KEY_2', 'KEY_ADD', 'KEY_3', 'KEY_SHIFT', 'KEY_I', 'KEY_EXE'],
    procedure: {
      vi: 'Do tính bất biến quay quanh gốc $O$, cố định ngay $z_1 = 1$, còn $z_2 = 1\\angle\\theta$. Từ $|1 + e^{i\\theta}|^2 = 2 + 2\\cos\\theta = k^2 \\Rightarrow \\theta = \\arccos((k^2-2)/2)$, rồi bấm thẳng `Abs(2 + 3*(1∠θ))` trong `CMPLX`!',
      en: 'By rotational invariance, fix $z_1 = 1$ and $z_2 = 1\\angle\\theta$ with $\\cos\\theta = (k^2-2)/2$, then evaluate any $|az_1+bz_2|$ in `CMPLX`.',
    },
    trapWarning: {
      vi: 'Nếu $|z_1| = r_1, |z_2| = r_2$ khác 1, dùng định lý cosin: $\\cos\\theta = \\frac{k^2 - r_1^2 - r_2^2}{2r_1r_2}$ với $z_1 = r_1, z_2 = r_2\\angle\\theta$.',
      en: 'For general radii $r_1, r_2$, use $\\cos\\theta = (k^2 - r_1^2 - r_2^2)/(2r_1r_2)$.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-61-vdc-cmplx-collinear-arg',
    code: '61',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Kiểm tra 3 điểm phức thẳng hàng / tạo tam giác vuông bằng Arg((z₂−z₁)/(z₃−z₁))',
      en: '9+ Trick: Test Collinearity & Right Angles via Arg((z₂−z₁)/(z₃−z₁))',
    },
    trigger: {
      vi: 'Cho 3 điểm biểu diễn $z_1, z_2, z_3$, tính góc $\\widehat{BAC}$ hoặc kiểm tra $\\triangle ABC$ vuông/đều.',
      en: 'Compute angles between complex points or test right/equilateral triangles.',
    },
    magicNumbers: {
      vi: ['OPTN → 1 (Arg)', '±90° ⇒ vuông', '±60° & |tỉ số|=1 ⇒ đều'],
      en: ['OPTN → 1 (Arg)', '±90° ⇒ orthogonal', '±60° & |ratio|=1 ⇒ equilateral'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_OPTN', 'KEY_1', 'KEY_FRAC', 'KEY_EXE'],
    procedure: {
      vi: 'Bật `DEG`, bấm thương $w = \\dfrac{z_2 - z_1}{z_3 - z_1}$ trong `CMPLX` rồi bấm `OPTN → 5 (▶r∠θ)`: góc $\\theta$ chính là góc định hướng $(\\vec{AC}, \\vec{AB})$ và $r = AB/AC$!',
      en: 'Compute $w = (z_2-z_1)/(z_3-z_1)$ in `CMPLX` and press `OPTN → 5`: $r = AB/AC$ and $\\theta = \\angle CAB$.',
    },
    trapWarning: {
      vi: 'Nếu $\\theta = 0^\\circ$ hoặc $\\pm 180^\\circ$ thì 3 điểm thẳng hàng; $\\theta = \\pm 90^\\circ$ là tam giác vuông tại $A$.',
      en: '$\\theta \\in \\{0^\\circ, \\pm 180^\\circ\\}$ means collinear; $\\pm 90^\\circ$ means right angle at $A$.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-62-vdc-cmplx-line-minmax',
    code: '62',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Cực trị Số phức trên đường trung trực $|z - a| = |z - b|$ bằng tham số hóa + TABLE',
      en: '9+ Trick: Complex Optimization on Perpendicular Bisector via TABLE',
    },
    trigger: {
      vi: 'Cho $|z - 1 - 2i| = |z + 3 - 4i|$, tìm Min của $|z - 2 + i|$ hoặc $|z - z_1| + |z - z_2|$.',
      en: 'Minimize $|z - z_1| + |z - z_2|$ along a perpendicular bisector line.',
    },
    magicNumbers: {
      vi: ['Viết y = mx + c của trung trực', 'Quét TABLE theo x'],
      en: ['Write bisector y = mx + c', 'Scan TABLE over x'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_SQRT', 'KEY_EXE'],
    procedure: {
      vi: 'Nhẩm nhanh phương trình đường thẳng trung trực $y = kx + c$ của đoạn $AB$, thế vào biểu thức mô-đun theo 1 biến $X$ rồi quét `TABLE` để đọc ngay `MIN` chính xác!',
      en: 'Write the bisector as $y = kx + c$, express the target modulus in $X$, and scan `TABLE` for `MIN`.',
    },
    trapWarning: {
      vi: 'Có thể kiểm tra lại tâm điểm tối ưu bằng cách thu nhỏ `Step = 0.1` quanh điểm đạt `MIN`.',
      en: 'Refine around the minimum with `Step = 0.1` to confirm precision.',
    },
    linkedProblemId: 'hs-02-table-minmax',
  },
  {
    id: 'trick-63-vdc-cmplx-ellipse-minmax',
    code: '63',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Cực trị Số phức trên Elip $|z - c| + |z + c| = 2a$ bằng $x = a\\cos\\theta, y = b\\sin\\theta$',
      en: '9+ Trick: Complex Min–Max on Ellipses via $x = a\\cos\\theta, y = b\\sin\\theta$',
    },
    trigger: {
      vi: 'Cho $|z - 3| + |z + 3| = 10$, tìm Min/Max của $|z - 1 - 2i|$.',
      en: 'Optimize $|z - z_0|$ on an ellipse $|z-c|+|z+c|=2a$.',
    },
    magicNumbers: {
      vi: ['b = √(a² − c²)', 'x = a·cos(X), y = b·sin(X)', 'TABLE [0; 360]'],
      en: ['b = √(a² − c²)', 'x = a·cos(X), y = b·sin(X)', 'TABLE [0; 360]'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_SQRT', 'KEY_5', 'KEY_COS', 'KEY_X', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Tính $b = \\sqrt{a^2 - c^2}$ (ví dụ $a=5, c=3 \\Rightarrow b=4$). Đặt $x = a\\cos X, y = b\\sin X$ (`DEG`), nhập $|z - z_0| = \\sqrt{(x-x_0)^2+(y-y_0)^2}$ vào `TABLE` quét `[0; 360]` ra ngay cả `MAX` lẫn `MIN`!',
      en: 'Compute $b = \\sqrt{a^2-c^2}$, set $x=a\\cos X, y=b\\sin X$ (`DEG`), and scan `TABLE` over `[0; 360]`.',
    },
    trapWarning: {
      vi: 'Nếu 2 tiêu điểm không đối xứng qua $O$, tịnh tiến thêm trung điểm $I = (z_1+z_2)/2$ vào $(x, y)$.',
      en: 'Shift by midpoint $(z_1+z_2)/2$ if foci are not centered at the origin.',
    },
    linkedProblemId: 'hs-02-table-minmax',
  },
  {
    id: 'trick-64-vdc-cmplx-real-imag-condition',
    code: '64',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'Kiểm tra nhanh biểu thức số phức là số thực / số thuần ảo bằng ReP & ImP',
      en: 'Verify Purely Real or Purely Imaginary Complex Conditions via ReP & ImP',
    },
    trigger: {
      vi: 'Tìm $z$ sao cho $w = \\dfrac{z + 2i}{z - 1}$ là số thuần ảo ($\\text{Re}(w) = 0$) hoặc số thực ($\\text{Im}(w) = 0$).',
      en: 'Check candidate $z$ values so $w(z)$ is purely real or purely imaginary.',
    },
    magicNumbers: {
      vi: ['OPTN → 3 (ReP)', 'OPTN → 4 (ImP)'],
      en: ['OPTN → 3 (ReP)', 'OPTN → 4 (ImP)'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_OPTN', 'KEY_3', 'KEY_FRAC', 'KEY_EXE'],
    procedure: {
      vi: 'Trong `CMPLX`, bọc `ReP(w)` (thuần ảo $\\iff$ ra `0`) hoặc `ImP(w)` (số thực $\\iff$ ra `0`), rồi thử trực tiếp các giá trị $z$ từ 4 đáp án!',
      en: 'Wrap `ReP(w)` (purely imaginary $\\iff 0$) or `ImP(w)` (real $\\iff 0$) in `CMPLX` and test candidate options.',
    },
    trapWarning: {
      vi: 'Nhớ loại điểm làm mẫu số bằng $0$ (ví dụ $z = 1$ ở trên dù $\\text{Re}$ hay $\\text{Im}$ thế nào cũng không xác định).',
      en: 'Always exclude denominator roots where $w$ is undefined.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-65-vdc-cmplx-2x2-system',
    code: '65',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'EQN',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Giải hệ phương trình số phức 2 ẩn (z, w) bằng hệ 4 ẩn thực EQN',
      en: '9+ Trick: Solve 2-Unknown Complex Linear Systems via 4-Unknown Real EQN',
    },
    trigger: {
      vi: 'Hệ $\\begin{cases} (1+i)z + 2w = 3+i \\\\ z - i w = 2-i \\end{cases}$ hỏi $|z| + |w|$.',
      en: 'Solve 2×2 complex linear systems by expanding into 4 real unknowns.',
    },
    magicNumbers: {
      vi: ['z = x + yi, w = u + vi', 'MENU → 9 → 1 → 4 (Hệ 4 ẩn)'],
      en: ['z = x + yi, w = u + vi', 'MENU → 9 → 1 → 4 (4-var system)'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_1', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Tách $z = x + yi, w = u + vi$, tách phần thực & phần ảo mỗi phương trình để thu hệ tuyến tính 4 ẩn $(x, y, u, v)$, nhập vào `MENU → 9 → 1 → 4` ra ngay cả $z$ lẫn $w$!',
      en: 'Expand real and imaginary parts into a 4×4 real linear system $(x,y,u,v)$ and solve in `MENU → 9 → 1 → 4`.',
    },
    trapWarning: {
      vi: 'Nhớ quy tắc $i^2 = -1$ khi tách phần thực của $(a+bi)(x+yi) = (ax - by) + (bx + ay)i$.',
      en: 'Watch the minus sign in $\\text{Re}((a+bi)(x+yi)) = ax - by$.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-66-vdc-cmplx-poly-remainder',
    code: '66',
    level: 'high_school',
    categoryKey: 'complex',
    category: { vi: 'Số phức VDC 9+', en: 'Advanced Complex (9+)' },
    modeFocus: 'CMPLX',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm số dư khi chia đa thức $P(x)$ cho $x^2 + 1$ bằng 1 lần CALC X = i',
      en: '9+ Trick: Polynomial Remainder mod (x² + 1) in One Step via CALC X = i',
    },
    trigger: {
      vi: 'Tìm đa thức dư $R(x) = ax + b$ khi chia $P(x) = x^{10} + 3x^5 - 2x + 1$ cho $x^2 + 1$.',
      en: 'Find remainder $ax + b$ when dividing $P(x)$ by $x^2 + 1$.',
    },
    magicNumbers: {
      vi: ['P(i) = a·i + b', 'Đọc thẳng phần thực b, phần ảo a!'],
      en: ['P(i) = a·i + b', 'Read real b, imag a directly!'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_CALC', 'KEY_I', 'KEY_EXE'],
    procedure: {
      vi: 'Vì $P(x) = Q(x)(x^2+1) + ax + b$, thay $x = i$ (nghiệm của $x^2+1=0$) ta có ngay **$P(i) = b + ai$**! Chỉ cần nhập $P(X)$ trong `CMPLX` rồi bấm `CALC X = i` — phần ảo là $a$, phần thực là $b$!',
      en: 'Since $i^2+1=0$, $P(i) = b + ai$. Evaluate $P(i)$ in `CMPLX` to read $a = \\text{Im}(P(i))$ and $b = \\text{Re}(P(i))$ directly!',
    },
    trapWarning: {
      vi: 'Tổng quát cho mẫu $x^2 + k^2$: thay $x = ki$, lúc đó $P(ki) = b + (ak)i \\Rightarrow a = \\text{Im}/k$.',
      en: 'For $x^2 + k^2$, plug $x = ki$ and divide the imaginary part by $k$.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
];
