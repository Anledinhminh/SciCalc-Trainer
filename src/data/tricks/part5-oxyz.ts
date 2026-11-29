import type { CalculatorTrick } from './types';

export const TRICKS_OXYZ: CalculatorTrick[] = [
  {
    id: 'trick-67-oxyz-cross-normal',
    code: '67',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz', en: '3D Geometry (Oxyz)' },
    modeFocus: 'VECTOR',
    speedTag: 'fast',
    title: {
      vi: 'Tích có hướng, diện tích tam giác & véc-tơ pháp tuyến Oxyz bằng VECTOR',
      en: 'Oxyz Cross Product, Plane Normals & Triangle Area in VECTOR Mode',
    },
    trigger: {
      vi: 'Tìm véc-tơ pháp tuyến mặt phẳng qua 3 điểm $A, B, C$ hoặc diện tích $S_{\\triangle ABC} = \\frac{1}{2}|[\\vec{AB},\\vec{AC}]|$.',
      en: 'Compute plane normal vectors and triangle area via 3D cross products.',
    },
    magicNumbers: {
      vi: ['VctA × VctB', 'S = 0.5 · Abs(VctAns)'],
      en: ['VctA × VctB', 'S = 0.5 · Abs(VctAns)'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_1', 'KEY_3', 'KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Vào `MENU → 5 (VECTOR)` tạo `VctA` (3D), `OPTN → 1` tạo `VctB` (3D), bấm `AC` sang màn hình tính rồi gõ `VctA × VctB =` (kết quả lưu vào `VctAns`). Bấm tiếp `0.5 * Abs(VctAns)` ra ngay diện tích tam giác!',
      en: 'Define 3D `VctA` and `VctB`, press `AC`, compute `VctA × VctB`, then `0.5 * Abs(VctAns)` for triangle area.',
    },
    trapWarning: {
      vi: 'Phím `×` là tích có hướng; tích vô hướng `·` nằm trong `OPTN → ▼ → 2`.',
      en: '`×` computes cross product; dot product `·` is inside `OPTN → ▼ → 2`.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-68-vdc-oxyz-skew-dist',
    code: '68',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'VECTOR',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Khoảng cách 2 đường thẳng chéo nhau Oxyz bằng 1 công thức hỗn tạp VECTOR',
      en: '9+ Trick: Skew-Line Distance in 3D via One VECTOR Triple-Product Line',
    },
    trigger: {
      vi: 'Tính $d(d_1, d_2)$ với $d_1$ qua $M$, VTCP $\\vec{u}_1$ và $d_2$ qua $N$, VTCP $\\vec{u}_2$.',
      en: 'Compute distance between two skew lines in 3D space.',
    },
    magicNumbers: {
      vi: ['VctA = u₁, VctB = u₂, VctC = MN', 'd = |(VctA×VctB)·VctC| / |VctA×VctB|'],
      en: ['VctA = u₁, VctB = u₂, VctC = MN', 'd = |(VctA×VctB)·VctC| / |VctA×VctB|'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu `VctA` = $\\vec{u}_1$, `VctB` = $\\vec{u}_2$, `VctC` = $\\vec{MN}$. Bấm `VctA × VctB =` (lưu tự động vào `VctAns`). Bấm `Abs(VctAns · VctC) / Abs(VctAns)` — ra ngay khoảng cách chuẩn không bao giờ sai dấu!',
      en: 'Store `u₁, u₂, MN` in `VctA..C`, compute `VctA × VctB` (`VctAns`), then evaluate `Abs(VctAns · VctC) / Abs(VctAns)`.',
    },
    trapWarning: {
      vi: 'Nếu `VctA × VctB = (0; 0; 0)` nghĩa là hai đường **song song** — chuyển sang dùng công thức điểm đến đường thẳng (Trick `#69`)!',
      en: 'If `VctA × VctB = (0,0,0)`, the lines are parallel — use point-to-line distance instead.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-69-oxyz-point-line-dist',
    code: '69',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz', en: '3D Geometry (Oxyz)' },
    modeFocus: 'VECTOR',
    speedTag: 'fast',
    title: {
      vi: 'Khoảng cách từ điểm M đến đường thẳng Δ trong Oxyz bằng |VctA × VctB| / |VctB|',
      en: 'Point-to-Line Distance in Oxyz via |VctA × VctB| / |VctB|',
    },
    trigger: {
      vi: 'Tính $d(M, \\Delta)$ với $\\Delta$ đi qua $A$ và có VTCP $\\vec{u}$.',
      en: 'Compute distance from point $M$ to 3D line $\\Delta(A, \\vec{u})$.',
    },
    magicNumbers: {
      vi: ['VctA = AM, VctB = u', 'd = Abs(VctA × VctB) / Abs(VctB)'],
      en: ['VctA = AM, VctB = u', 'd = Abs(VctA × VctB) / Abs(VctB)'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_AC', 'KEY_ABS', 'KEY_OPTN', 'KEY_3', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Lưu `VctA` = $\\vec{AM}$, `VctB` = $\\vec{u}$. Bấm `VctA × VctB =` rồi bấm `Abs(VctAns) / Abs(VctB)` ra ngay khoảng cách $d(M, \\Delta)$!',
      en: 'Store $\\vec{AM}$ in `VctA` and $\\vec{u}$ in `VctB`, compute `VctA × VctB`, then divide `Abs(VctAns)` by `Abs(VctB)`.',
    },
    trapWarning: {
      vi: 'Đừng quên chia cho mẫu số **`Abs(VctB)`** (độ dài véc-tơ chỉ phương $\\vec{u}$)!',
      en: 'Do not forget to divide by **`Abs(VctB)`**!',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-70-vdc-oxyz-coordinatize',
    code: '70',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'VECTOR',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tọa độ hóa hình chóp / lăng trụ cổ điển thành Oxyz + VECTOR giải trong 30s',
      en: '9+ Master Trick: Coordinatize Classical 3D Pyramids/Prisms into Oxyz + VECTOR',
    },
    trigger: {
      vi: 'Hình chóp $S.ABCD$ có $SA \\perp (ABCD)$ hoặc lăng trụ đứng hỏi khoảng cách chéo nhau / góc giữa 2 mặt phẳng khó dựng hình.',
      en: 'Classical 3D geometry skew distances or dihedral angles without awkward auxiliary lines.',
    },
    magicNumbers: {
      vi: ['Đặt a = 1', 'Gốc O tại chân đường cao A', 'Dùng VECTOR tính góc/d'],
      en: ['Set a = 1', 'Origin O at foot A', 'Use VECTOR for angle/dist'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_1', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Chuẩn hóa cạnh $a = 1$. Đặt gốc $O$ tại chân đường cao (ví dụ $A(0;0;0)$, $Ox$ dọc $AB$, $Oy$ dọc $AD$, $Oz$ dọc $AS$). Đọc tọa độ các đỉnh rồi giao toàn bộ việc tính góc, thể tích, khoảng cách cho `VECTOR` (`MENU → 5`)!',
      en: 'Set $a = 1$, place origin at the altitude foot, write vertex coordinates, and let `VECTOR` handle every angle, volume, and skew distance.',
    },
    trapWarning: {
      vi: 'Nếu đáy là tam giác đều cạnh $1$: đặt $B(0;0;0), C(1;0;0), A(\\frac{1}{2}; \\frac{\\sqrt{3}}{2}; 0)$ để trục $Ox, Oy$ luôn vuông góc!',
      en: 'For an equilateral triangle base of side $1$, use $(0,0,0), (1,0,0), (0.5, \\sqrt{3}/2, 0)$.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-71-vdc-oxyz-circumsphere-eqn4',
    code: '71',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'EQN',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Viết PT Mặt cầu ngoại tiếp tứ diện ABCD bằng Hệ 4 ẩn EQN (MENU → 9 → 1 → 4)',
      en: '9+ Trick: Circumscribed Sphere of Tetrahedron ABCD via 4-Unknown EQN',
    },
    trigger: {
      vi: 'Cho 4 điểm $A, B, C, D$ trong Oxyz, tìm tâm $I(a;b;c)$ và bán kính $R$ mặt cầu đi qua cả 4 điểm.',
      en: 'Find center and radius of the sphere passing through 4 given 3D points.',
    },
    magicNumbers: {
      vi: ['2xᵢa + 2yᵢb + 2zᵢc − d = xᵢ²+yᵢ²+zᵢ²', 'R = √(a²+b²+c²−d)'],
      en: ['2xᵢa + 2yᵢb + 2zᵢc − d = xᵢ²+yᵢ²+zᵢ²', 'R = √(a²+b²+c²−d)'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_1', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Mặt cầu dạng $x^2+y^2+z^2 - 2ax - 2by - 2cz + d = 0$. Vào `MENU → 9 → 1 → 4` (Hệ 4 ẩn), mỗi điểm $P_i(x_i; y_i; z_i)$ nhập 1 hàng: `(-2xᵢ, -2yᵢ, -2zᵢ, 1, -(xᵢ²+yᵢ²+zᵢ²))` → ra ngay $(a, b, c, d)$ và $R = \\sqrt{a^2+b^2+c^2-d}$!',
      en: 'In 4-unknown `EQN`, enter `(-2xᵢ, -2yᵢ, -2zᵢ, 1, -(xᵢ²+yᵢ²+zᵢ²))` for each vertex to get $(a, b, c, d)$ and $R = \\sqrt{a^2+b^2+c^2-d}$.',
    },
    trapWarning: {
      vi: 'Nhớ hệ số của ẩn thứ 4 ($d$) là **`+1`** còn vế phải có dấu trừ **`-(x²+y²+z²)`**!',
      en: 'Keep column 4 as `+1` and RHS as `-(x²+y²+z²)`.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-72-oxyz-tetrahedron-volume',
    code: '72',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz', en: '3D Geometry (Oxyz)' },
    modeFocus: 'VECTOR',
    speedTag: 'fast',
    title: {
      vi: 'Thể tích tứ diện V = 1/6 |[AB, AC] · AD| & chiều cao hạ từ D bằng VECTOR',
      en: 'Tetrahedron Volume V = 1/6 |[AB, AC]·AD| & Altitude via VECTOR',
    },
    trigger: {
      vi: 'Cho tọa độ 4 đỉnh $A, B, C, D$, tính thể tích tứ diện $V_{ABCD}$ và khoảng cách $d(D, (ABC))$.',
      en: 'Compute tetrahedron volume and altitude from 4 vertex coordinates.',
    },
    magicNumbers: {
      vi: ['V = Abs((VctA×VctB)·VctC) / 6', 'h = Abs((VctA×VctB)·VctC) / Abs(VctA×VctB)'],
      en: ['V = Abs((VctA×VctB)·VctC) / 6', 'h = Abs((VctA×VctB)·VctC) / Abs(VctA×VctB)'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_AC', 'KEY_OPTN', 'KEY_3', 'KEY_MUL', 'KEY_OPTN', 'KEY_4', 'KEY_EXE'],
    procedure: {
      vi: 'Nhập `VctA` = $\\vec{AB}$, `VctB` = $\\vec{AC}$, `VctC` = $\\vec{AD}$. Bấm `VctA × VctB =`, rồi `Abs(VctAns · VctC) / 6` ra ngay thể tích tứ diện!',
      en: 'Store $\\vec{AB}, \\vec{AC}, \\vec{AD}$ in `VctA..C`, compute `VctA × VctB`, then `Abs(VctAns · VctC) / 6`.',
    },
    trapWarning: {
      vi: 'Với **hình hộp** $ABCD.A\'B\'C\'D\'$, bỏ chia 6 (tức là `Abs((VctA × VctB) · VctC)`).',
      en: 'For a parallelepiped, omit the `/ 6` factor.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-73-oxyz-angles-vector',
    code: '73',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz', en: '3D Geometry (Oxyz)' },
    modeFocus: 'VECTOR',
    speedTag: 'fast',
    title: {
      vi: 'Đo nhanh Góc giữa 2 véc-tơ / 2 mặt phẳng / đường và mặt bằng Angle(VctA, VctB)',
      en: 'Instant 3D Vector, Plane-Plane & Line-Plane Angles via Angle(VctA, VctB)',
    },
    trigger: {
      vi: 'Tính góc giữa hai mặt phẳng $(P), (Q)$ hoặc góc giữa đường thẳng $d$ và mặt phẳng $(P)$.',
      en: 'Compute angles between two planes or between a line and a plane in 3D.',
    },
    magicNumbers: {
      vi: ['OPTN → ▼ → 3 (Angle)', 'Góc (d, (P)) = |90° − Angle(u, n)|'],
      en: ['OPTN → ▼ → 3 (Angle)', 'Angle(d, (P)) = |90° − Angle(u, n)|'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_3', 'KEY_OPTN', 'KEY_3', 'KEY_SHIFT', 'KEY_RPAREN', 'KEY_OPTN', 'KEY_4', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Bật `DEG`, lưu hai véc-tơ pháp tuyến (hoặc $\\vec{u}_d, \\vec{n}_P$) vào `VctA, VctB`. Vào màn hình tính bấm `OPTN → ▼ → 3` gọi `Angle(VctA, VctB)`. Nếu góc giữa 2 mặt phẳng $> 90^\\circ$ thì lấy $180^\\circ - \\text{Ans}$; nếu là góc đường–mặt thì lấy $|90^\\circ - \\text{Ans}|$!',
      en: 'In `DEG`, run `Angle(VctA, VctB)`. For planes take $\\min(\\theta, 180^\\circ-\\theta)$; for line-plane take $|90^\\circ - \\theta|$.',
    },
    trapWarning: {
      vi: 'Góc giữa 2 đường thẳng / 2 mặt phẳng / đường & mặt luôn nằm trong $[0^\\circ; 90^\\circ]$, không bao giờ tù!',
      en: 'Geometric angles between lines/planes always lie in $[0^\\circ, 90^\\circ]$.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-74-oxyz-proj-plane',
    code: '74',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz', en: '3D Geometry (Oxyz)' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Tìm Hình chiếu vuông góc H & Điểm đối xứng M\' qua mặt phẳng (P) trong 8 giây',
      en: '8-Second Orthogonal Projection H & Reflection M\' Across a Plane (P)',
    },
    trigger: {
      vi: 'Cho $M(x_0; y_0; z_0)$ và $(P): Ax+By+Cz+D=0$, tìm hình chiếu $H$ hoặc điểm đối xứng $M\'$.',
      en: 'Find foot of perpendicular $H$ or reflection $M\'$ of $M$ across plane $(P)$.',
    },
    magicNumbers: {
      vi: ['t = −(Ax₀+By₀+Cz₀+D)/(A²+B²+C²) → STO A', 'H = M + t·n', 'M\' = M + 2t·n'],
      en: ['t = −(Ax₀+By₀+Cz₀+D)/(A²+B²+C²) → STO A', 'H = M + t·n', 'M\' = M + 2t·n'],
    },
    keySequence: ['KEY_FRAC', 'KEY_NEG', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Tính duy nhất 1 con số $t = -\\dfrac{Ax_0+By_0+Cz_0+D}{A^2+B^2+C^2}$ lưu vào `A`. Khi đó tọa độ hình chiếu là $H = (x_0 + A\\cdot a;\\; y_0 + A\\cdot b;\\; z_0 + A\\cdot c)$, còn điểm đối xứng chỉ cần nhân đôi `2A`!',
      en: 'Compute $t = -(Ax_0+By_0+Cz_0+D)/(A^2+B^2+C^2)$ (`STO A`). Then $H = M + t\\vec{n}$ and reflection $M\' = M + 2t\\vec{n}$!',
    },
    trapWarning: {
      vi: 'Không quên dấu trừ ở tử số của $t$! Kiểm tra nhanh bằng cách thay $H$ vào $Ax+By+Cz+D$ phải bằng `0`.',
      en: 'Keep the leading minus sign in $t$; check $H$ satisfies $Ax+By+Cz+D = 0$.',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-75-oxyz-proj-line',
    code: '75',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz', en: '3D Geometry (Oxyz)' },
    modeFocus: 'COMP',
    speedTag: 'clutch',
    title: {
      vi: 'Tìm Hình chiếu vuông góc H của điểm M lên đường thẳng d bằng công thức tích vô hướng t',
      en: 'Orthogonal Projection H of Point M onto 3D Line d via Dot-Product Scalar t',
    },
    trigger: {
      vi: 'Cho $M$ và đường thẳng $d$ qua $A$ có VTCP $\\vec{u}$, tìm tọa độ hình chiếu $H \\in d$.',
      en: 'Find projection $H$ of point $M$ onto line $d(A, \\vec{u})$.',
    },
    magicNumbers: {
      vi: ['t = (AM · u) / |u|²', 'H = A + t·u'],
      en: ['t = (AM · u) / |u|²', 'H = A + t·u'],
    },
    keySequence: ['KEY_MODE', 'KEY_5', 'KEY_AC', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Trong `VECTOR`, nhập `VctA` = $\\vec{AM}$, `VctB` = $\\vec{u}$. Tính ngay $t = \\dfrac{\\text{VctA}\\cdot\\text{VctB}}{|\\text{VctB}|^2}$ rồi thế $t$ vào phương trình tham số của $d$ ra thẳng $H$!',
      en: 'Store $\\vec{AM}, \\vec{u}$ in `VctA, VctB`, compute $t = (\\text{VctA}\\cdot\\text{VctB})/|\\text{VctB}|^2$, and plug $t$ into $A + t\\vec{u}$.',
    },
    trapWarning: {
      vi: 'Điểm đối xứng qua đường thẳng là $M\' = 2H - M$ (nhớ lấy `2H − M`, không lấy `2M − H`!).',
      en: 'Reflection across the line is $M\' = 2H - M$.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
  {
    id: 'trick-76-vdc-oxyz-circumcenter-3d',
    code: '76',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'EQN',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm Tâm đường tròn ngoại tiếp tam giác ABC trong Oxyz bằng Hệ 3 ẩn EQN',
      en: '9+ Trick: 3D Triangle Circumcenter I in Oxyz via 3-Unknown Linear EQN',
    },
    trigger: {
      vi: 'Cho 3 điểm $A, B, C$ trong Oxyz, tìm tọa độ tâm đường tròn ngoại tiếp $I(x; y; z)$ của $\\triangle ABC$.',
      en: 'Find the 3D circumcenter $I(x, y, z)$ of triangle $ABC$.',
    },
    magicNumbers: {
      vi: ['(P) đi qua A, B, C', 'IA² = IB² và IA² = IC²', 'MENU → 9 → 1 → 3'],
      en: ['(P) passes through A, B, C', 'IA² = IB² and IA² = IC²', 'MENU → 9 → 1 → 3'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_1', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Lập 3 phương trình bậc nhất theo $(x, y, z)$: (1) $I \\in (ABC)$ dùng pháp tuyến từ `VECTOR`; (2) $2(x_B-x_A)x + 2(y_B-y_A)y + 2(z_B-z_A)z = OB^2 - OA^2$; (3) tương tự cho $A, C$. Bấm `MENU → 9 → 1 → 3` ra ngay tâm $I$!',
      en: 'Solve the 3 linear equations ($I \\in (ABC)$, $IA^2=IB^2$, $IA^2=IC^2$) in 3-unknown `EQN`.',
    },
    trapWarning: {
      vi: 'Cách này giúp tránh hoàn toàn sai sót giải hệ bậc 2 khi tìm tâm đường tròn ngoại tiếp trong không gian!',
      en: 'Eliminates all quadratic algebra by linearizing $IA^2 = IB^2$ directly.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-77-vdc-oxyz-common-perp',
    code: '77',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'EQN',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tìm Đoạn vuông góc chung MN của 2 đường thẳng chéo nhau bằng Hệ 2 ẩn (t, t\')',
      en: '9+ Trick: Common Perpendicular Segment MN of Two Skew Lines via 2×2 EQN',
    },
    trigger: {
      vi: 'Viết phương trình đường vuông góc chung của 2 đường chéo nhau $d_1(t)$ và $d_2(t\')$.',
      en: 'Find the endpoints $M \\in d_1, N \\in d_2$ of the common perpendicular.',
    },
    magicNumbers: {
      vi: ['MN · u₁ = 0', 'MN · u₂ = 0', 'MENU → 9 → 1 → 2'],
      en: ['MN · u₁ = 0', 'MN · u₂ = 0', 'MENU → 9 → 1 → 2'],
    },
    keySequence: ['KEY_MODE', 'KEY_9', 'KEY_1', 'KEY_2', 'KEY_EXE'],
    procedure: {
      vi: 'Viết $M(t) \\in d_1, N(t\') \\in d_2$, lập 2 phương trình tuyến tính $\\vec{MN}\\cdot\\vec{u}_1 = 0$ và $\\vec{MN}\\cdot\\vec{u}_2 = 0$, nhập vào `MENU → 9 → 1 → 2` tìm $(t, t\')$ ⇒ ra ngay tọa độ $M, N$!',
      en: 'Solve $\\vec{MN}\\cdot\\vec{u}_1 = 0$ and $\\vec{MN}\\cdot\\vec{u}_2 = 0$ in 2-unknown `EQN` for $(t, t\')$, yielding $M$ and $N$.',
    },
    trapWarning: {
      vi: 'Kiểm tra chéo: độ dài $|\\vec{MN}|$ phải khớp đúng công thức khoảng cách 2 đường chéo nhau (Trick `#68`)!',
      en: 'Cross-check $|\\vec{MN}|$ against the skew-line distance formula.',
    },
    linkedProblemId: 'uni-05-eqn-system',
  },
  {
    id: 'trick-78-oxyz-sphere-plane-circle',
    code: '78',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz', en: '3D Geometry (Oxyz)' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Bán kính đường tròn giao tuyến Mặt cầu & Mặt phẳng $r = \\sqrt{R^2 - d^2}$',
      en: 'Sphere-Plane Intersection Circle Radius $r = \\sqrt{R^2 - d^2}$',
    },
    trigger: {
      vi: 'Mặt phẳng $(P)$ cắt mặt cầu $(S)$ tâm $I$, bán kính $R$ theo giao tuyến đường tròn $(C)$; tính bán kính $r$ hoặc diện tích $\\pi r^2$.',
      en: 'Find radius or area of the circle where plane $(P)$ slices sphere $(S)$.',
    },
    magicNumbers: {
      vi: ['d = |Ax_I+By_I+Cz_I+D|/√(A²+B²+C²) → STO A', 'r = √(R² − A²)'],
      en: ['d = |Ax_I+By_I+Cz_I+D|/√(A²+B²+C²) → STO A', 'r = √(R² − A²)'],
    },
    keySequence: ['KEY_SQRT', 'KEY_RPAREN', 'KEY_SUB', 'KEY_ALPHA', 'KEY_NEG', 'KEY_SQR', 'KEY_EXE'],
    procedure: {
      vi: 'Tính $d = d(I, (P))$ lưu vào `A`, rồi bấm ngay `sqrt(R^2 - A^2)` ra bán kính $r$! Nếu hỏi tâm đường tròn giao tuyến, đó chính là hình chiếu $H$ của $I$ lên $(P)$ (Trick `#74`).',
      en: 'Store $d(I, (P))$ in `A`, compute `sqrt(R^2 - A^2)` for $r$, and use Trick `#74` for the circle center.',
    },
    trapWarning: {
      vi: 'Nếu mặt cầu cho dạng khai triển $x^2+y^2+z^2 - 2ax - 2by - 2cz + d = 0$, nhớ $R = \\sqrt{a^2+b^2+c^2-d}$!',
      en: 'For expanded sphere equations, compute $R = \\sqrt{a^2+b^2+c^2-d}$ carefully.',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-79-vdc-oxyz-moving-point-table',
    code: '79',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'TABLE',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Cực trị khoảng cách điểm động $M(t) \\in d$ ($MA + MB$ hoặc $MA^2 + 2MB^2$) bằng TABLE',
      en: '9+ Trick: Minimize Distance Expressions for Moving Point M(t) ∈ d via TABLE',
    },
    trigger: {
      vi: 'Tìm điểm $M(t) \\in d$ sao cho $P = MA + MB$ hoặc $MA + 2MB$ đạt giá trị nhỏ nhất.',
      en: 'Find optimal parameter $t$ minimizing $MA + k\\cdot MB$ for $M(t) \\in d$.',
    },
    magicNumbers: {
      vi: ['Biểu diễn P(X) theo t = X', 'TABLE quét [-5; 5] → thu hẹp Step = 0.1'],
      en: ['Express P(X) via t = X', 'TABLE scan [-5; 5] → refine Step = 0.1'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_SQRT', 'KEY_X', 'KEY_SQR', 'KEY_EXE'],
    procedure: {
      vi: 'Thế tọa độ tham số $M(x_0+at; y_0+bt; z_0+ct)$ vào $P(X) = \\sqrt{(x_M-x_A)^2+...} + k\\sqrt{(x_M-x_B)^2+...}$, quét `TABLE` trên `[-5; 5]` (`Step = 0.5`), rồi zoom tinh quanh điểm `MIN` với `Step = 0.05`!',
      en: 'Express $P(X)$ in line parameter $t=X$, scan `TABLE` over `[-5; 5]`, and zoom in around `MIN`.',
    },
    trapWarning: {
      vi: 'Để tìm nhanh hơn nữa khi $P(t)$ khả vi: bấm `SHIFT + CALC` cho `d/dx(P(X), X) = 0` hoặc đọc trực tiếp cực tiểu parabol khi biểu thức là tổng bình phương!',
      en: 'For sums of squares $aMA^2+bMB^2$, the expression is quadratic — use vertex $-B/(2A)$ directly.',
    },
    linkedProblemId: 'hs-02-table-minmax',
  },
  {
    id: 'trick-80-vdc-oxyz-barycenter',
    code: '80',
    level: 'high_school',
    categoryKey: 'oxyz',
    category: { vi: 'Hình học Oxyz VDC 9+', en: 'Advanced Oxyz (9+)' },
    modeFocus: 'COMP',
    speedTag: 'vdc',
    title: {
      vi: 'VDC 9+: Tâm tỉ cự $I = \\frac{\\alpha A + \\beta B + \\gamma C}{\\alpha+\\beta+\\gamma}$ tối ưu tổng bình phương Oxyz',
      en: '9+ Trick: Weighted Barycenter Formula for Minimizing $|\\alpha\\vec{MA}+\\beta\\vec{MB}+\\gamma\\vec{MC}|$',
    },
    trigger: {
      vi: 'Tìm $M \\in (P)$ (hoặc $M \\in (S)$) sao cho $T = |2\\vec{MA} + 3\\vec{MB} - \\vec{MC}|$ hoặc $2MA^2 + 3MB^2 - MC^2$ nhỏ nhất.',
      en: 'Optimize weighted vector norms or squared distances for $M$ on a plane or sphere.',
    },
    magicNumbers: {
      vi: ['x_I = (αx_A + βx_B + γx_C)/(α+β+γ)', 'M là hình chiếu I lên (P)'],
      en: ['x_I = (αx_A + βx_B + γx_C)/(α+β+γ)', 'M is projection of I onto (P)'],
    },
    keySequence: ['KEY_FRAC', 'KEY_2', 'KEY_ADD', 'KEY_3', 'KEY_SUB', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Tính nhanh tọa độ tâm tỉ cự $I = \\dfrac{\\alpha A + \\beta B + \\gamma C}{\\alpha + \\beta + \\gamma}$ bằng `COMP`. Sau đó chỉ cần tìm hình chiếu $H$ của $I$ lên mặt phẳng $(P)$ (Trick `#74`) — đó chính là điểm $M$ tối ưu!',
      en: 'Compute barycenter $I = (\\alpha A + \\beta B + \\gamma C)/(\\alpha+\\beta+\\gamma)$, then project $I$ onto plane $(P)$ via Trick `#74`.',
    },
    trapWarning: {
      vi: 'Với tổng bình phương $\\alpha MA^2 + \\beta MB^2 + \\gamma MC^2$: yêu cầu **$\\alpha + \\beta + \\gamma > 0$** mới là giá trị nhỏ nhất (nếu $< 0$ thì là GTLN)!',
      en: 'For squared sums, $\\alpha+\\beta+\\gamma > 0$ gives a minimum; $< 0$ gives a maximum.',
    },
    linkedProblemId: 'hs-07-vector-oxyz',
  },
];
