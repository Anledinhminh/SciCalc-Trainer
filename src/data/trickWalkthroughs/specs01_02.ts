import type { TrickWalkthroughSpec } from './types';

/**
 * Guided walkthrough specs for Part 1 (Functions #01-#20) & Part 2 (Exp/Log #21-#36).
 */
export const SPECS_01_02: Record<string, TrickWalkthroughSpec> = {
  'trick-01-asymptote-calc': {
    statementLatex: {
      vi: 'Tìm đường tiệm cận ngang của đồ thị hàm số $y = \\frac{3x - 1}{x + 2}$ bằng lệnh CALC tại $x = 10^6$.',
      en: 'Find the horizontal asymptote of $y = \\frac{3x - 1}{x + 2}$ using CALC at $x = 10^6$.',
    },
    options: ['y = 3', 'y = -2', 'y = 1', 'y = -1'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập phân thức trong chế độ COMP', en: 'Enter the rational function in COMP mode' },
        explanation: {
          vi: 'Vào `MENU → 1`, xóa màn hình `AC`, rồi bấm phân số nhập $\\frac{3X - 1}{X + 2}$.',
          en: 'Open `MENU → 1`, press `AC`, and enter the fraction $\\frac{3X - 1}{X + 2}$.',
        },
        keys: 'M_COMP AC FRAC 3 X - 1 RIGHT X + 2 RIGHT',
        hint: { vi: 'LCD hiển thị (3X−1)/(X+2)', en: 'LCD shows (3X−1)/(X+2)' },
        verifyMode: 'COMP',
      },
      {
        title: { vi: 'Bấm CALC tại X = 10⁶ để đọc TCN', en: 'Press CALC at X = 10⁶ for horizontal asymptote' },
        explanation: {
          vi: 'Bấm `CALC`, nhập `1 ×10ˣ 6` rồi `=`. Giá trị xấp xỉ $2.999993 \\to 3$, suy ra tiệm cận ngang $y = 3$.',
          en: 'Press `CALC`, enter `1 ×10ˣ 6`, and press `=`. The value approaches $2.999993 \\to 3$, giving $y = 3$.',
        },
        keys: 'CALC 1 E10 6 EXE',
        hint: { vi: 'Kết quả ≈ 2.999993 → TCN y = 3 (Đáp án A)', en: 'Result ≈ 2.999993 → HA y = 3 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2.99999',
      },
    ],
  },

  'trick-02-isolate-m-table': {
    statementLatex: {
      vi: 'Tìm giá trị lớn nhất của $f(x) = x^3 - 3x$ trên đoạn $[0; 2]$ để phương trình $x^3 - 3x = m$ có nghiệm trên $[0; 2]$.',
      en: 'Find the maximum of $f(x) = x^3 - 3x$ on $[0; 2]$ so that $x^3 - 3x = m$ has a root on $[0; 2]$.',
    },
    options: ['m \\in [-2; 2]', 'm \\in [-1; 3]', 'm \\in [0; 4]', 'm \\in [-4; 0]'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở TABLE và nhập f(x) = x³ − 3x', en: 'Open TABLE and enter f(x) = x³ − 3x' },
        explanation: {
          vi: 'Vào `MENU → 8` (TABLE), nhập $f(X) = X^3 - 3X$, nhấn `=` bỏ qua $g(x)$.',
          en: 'Open `MENU → 8` (TABLE), enter $f(X) = X^3 - 3X$, press `=` and skip $g(x)$.',
        },
        keys: 'M_TABLE X CUBE - 3 X EXE EXE',
        hint: { vi: 'Chuyển sang thiết lập Start / End / Step', en: 'Ready for Start / End / Step' },
        verifyMode: 'TABLE',
      },
      {
        title: { vi: 'Quét đoạn [0; 2] với Step = 0.5', en: 'Scan [0; 2] with Step = 0.5' },
        explanation: {
          vi: 'Nhập `Start = 0`, `End = 2`, `Step = 0.5`. Đọc ngay `MIN = -2` và `MAX = 2` → $m \\in [-2; 2]$.',
          en: 'Enter `Start = 0`, `End = 2`, `Step = 0.5`. Read `MIN = -2` and `MAX = 2` directly → $m \\in [-2; 2]$.',
        },
        keys: '0 EXE 2 EXE 0.5 EXE',
        hint: { vi: 'MIN = −2, MAX = 2 → m ∈ [−2; 2] (Đáp án A)', en: 'MIN = −2, MAX = 2 → m ∈ [−2; 2] (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:2|MIN:-2',
      },
    ],
  },

  'trick-03-table-sign-roots': {
    statementLatex: {
      vi: 'Đếm số nghiệm thực của phương trình $x^3 - 3x + 1 = 0$ trên đoạn $[-2; 2]$ bằng chỉ báo đổi dấu của TABLE.',
      en: 'Count the real roots of $x^3 - 3x + 1 = 0$ on $[-2; 2]$ using TABLE sign-change indicators.',
    },
    options: ['1', '2', '3', '4'],
    correct: 'C',
    steps: [
      {
        title: { vi: 'Nhập vế trái f(x) = x³ − 3x + 1 trong TABLE', en: 'Enter f(x) = x³ − 3x + 1 in TABLE' },
        explanation: {
          vi: 'Vào `MENU → 8`, nhập $X^3 - 3X + 1$, nhấn `=` hai lần để qua $g(x)$.',
          en: 'Open `MENU → 8`, type $X^3 - 3X + 1$, press `=` twice to skip $g(x)$.',
        },
        keys: 'M_TABLE X CUBE - 3 X + 1 EXE EXE',
        hint: { vi: 'Sẵn sàng nhập miền quét [−2; 2]', en: 'Ready to enter scan range [−2; 2]' },
        verifyMode: 'TABLE',
      },
      {
        title: { vi: 'Quét [−2; 2] bước 0.25 để đếm lần đổi dấu', en: 'Scan [−2; 2] with step 0.25 to count sign changes' },
        explanation: {
          vi: 'Nhập `Start = -2`, `End = 2`, `Step = 0.25`. Máy báo đúng **3 lần đổi dấu** → 3 nghiệm thực.',
          en: 'Enter `Start = -2`, `End = 2`, `Step = 0.25`. SC-X1 detects exactly **3 sign changes** → 3 real roots.',
        },
        keys: '-2 EXE 2 EXE 0.25 EXE',
        hint: { vi: 'Đổi dấu: 3 lần → 3 nghiệm thực (Đáp án C)', en: 'Sign changes: 3 → 3 real roots (Option C)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'SIGNS:3',
      },
    ],
  },

  'trick-04-cubic-extrema-eqn': {
    statementLatex: {
      vi: 'Tìm giá trị cực đại $y_{\\text{CĐ}}$ của hàm số $y = x^3 - 3x^2 + 2$ trực tiếp trong chế độ EQN.',
      en: 'Read the local maximum value $y_{\\max}$ of $y = x^3 - 3x^2 + 2$ directly in EQN mode.',
    },
    options: ['2', '-2', '0', '4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở PT đa thức bậc 3 trong EQN', en: 'Open Cubic Polynomial solver in EQN' },
        explanation: {
          vi: 'Bấm `MENU → 9 → 2` (Đa thức) → `3` (Bậc 3).',
          en: 'Press `MENU → 9 → 2` (Polynomial) → `3` (Degree 3).',
        },
        keys: 'M_EQN 2 3',
        hint: { vi: 'Hiện màn hình nhập a, b, c, d', en: 'Shows coefficient entry a, b, c, d' },
        verifyMode: 'EQN',
      },
      {
        title: { vi: 'Nhập (1, −3, 0, 2) và đọc cực trị', en: 'Enter (1, −3, 0, 2) and read local extrema' },
        explanation: {
          vi: 'Nhập lần lượt `1 =`, `-3 =`, `0 =`, `2 =`. Máy xuất nghiệm cùng tọa độ cực đại $(0; 2)$ và cực tiểu $(2; -2)$.',
          en: 'Enter `1 =`, `-3 =`, `0 =`, `2 =`. The solver outputs roots plus local max $(0; 2)$ and local min $(2; -2)$.',
        },
        keys: '1 EXE -3 EXE 0 EXE 2 EXE',
        hint: { vi: 'Cực đại (0; 2) → y_max = 2 (Đáp án A)', en: 'Local max (0; 2) → y_max = 2 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-05-table-dual-fg': {
    statementLatex: {
      vi: 'So sánh song song $f(x) = x^2$ và $g(x) = 2x + 3$ trên $[0; 4]$ bằng TABLE 2 hàm để tìm hoành độ giao điểm dương.',
      en: 'Compare $f(x) = x^2$ and $g(x) = 2x + 3$ side-by-side on $[0; 4]$ in dual TABLE to locate the positive intersection.',
    },
    options: ['x = 1', 'x = 2', 'x = 3', 'x = 4'],
    correct: 'C',
    steps: [
      {
        title: { vi: 'Nhập đồng thời f(x) = x² và g(x) = 2x + 3', en: 'Enter both f(x) = x² and g(x) = 2x + 3' },
        explanation: {
          vi: 'Mở `MENU → 8`, nhập $f(X) = X^2$ rồi `=`, tiếp tục nhập $g(X) = 2X + 3$ rồi `=`.',
          en: 'Open `MENU → 8`, type $f(X) = X^2$ and `=`, then type $g(X) = 2X + 3$ and `=`.',
        },
        keys: 'M_TABLE X SQR EXE 2 X + 3 EXE',
        hint: { vi: 'Đã nhập đủ 2 hàm f(x) và g(x)', en: 'Both f(x) and g(x) entered' },
        verifyMode: 'TABLE',
      },
      {
        title: { vi: 'Quét [0; 4] với Step = 1', en: 'Scan [0; 4] with Step = 1' },
        explanation: {
          vi: 'Nhập `Start = 0`, `End = 4`, `Step = 1`. Tại dòng $x = 3$, cả hai cột đều bằng $9$ ($f(3)=g(3)=9$).',
          en: 'Enter `Start = 0`, `End = 4`, `Step = 1`. At $x = 3$, both columns equal $9$ ($f(3)=g(3)=9$).',
        },
        keys: '0 EXE 4 EXE 1 EXE',
        hint: { vi: 'Tại x = 3: f(3) = g(3) = 9 (Đáp án C)', en: 'At x = 3: f(3) = g(3) = 9 (Option C)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:16|MIN:0',
      },
    ],
  },

  'trick-06-ineq-monotonicity': {
    statementLatex: {
      vi: 'Cho hàm số $y = x^3 - 3x^2 - 9x + 5$ có $y\' = 3x^2 - 6x - 9$. Dùng chế độ INEQ tìm khoảng nghịch biến ($y\' < 0$).',
      en: 'Given $y = x^3 - 3x^2 - 9x + 5$ with $y\' = 3x^2 - 6x - 9$, use INEQ mode to find the decreasing interval ($y\' < 0$).',
    },
    options: ['(-1; 3)', '(-3; 1)', '(-\\infty; -1)', '(3; +\\infty)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở INEQ bậc 2 với dấu < 0', en: 'Open Quadratic INEQ with < 0' },
        explanation: {
          vi: 'Bấm `MENU → (−)` vào INEQ, chọn `2` (bậc 2), chọn `2` ($ax^2 + bx + c < 0$).',
          en: 'Press `MENU → (−)` for INEQ, press `2` (degree 2), then `2` ($ax^2 + bx + c < 0$).',
        },
        keys: 'M_INEQ 2 2',
        hint: { vi: 'Chế độ INEQ: ax² + bx + c < 0', en: 'INEQ mode: ax² + bx + c < 0' },
        verifyMode: 'INEQ',
      },
      {
        title: { vi: 'Nhập hệ số (3, −6, −9) và đọc khoảng', en: 'Enter (3, −6, −9) and read the interval' },
        explanation: {
          vi: 'Nhập `3 =`, `-6 =`, `-9 =`. Máy trả ngay tập nghiệm $(-1; 3)$ kèm trục xét dấu trên Visual Inspector.',
          en: 'Enter `3 =`, `-6 =`, `-9 =`. SC-X1 outputs $(-1; 3)$ with a live sign chart.',
        },
        keys: '3 EXE -6 EXE -9 EXE',
        hint: { vi: 'Tập nghiệm: (−1; 3) (Đáp án A)', en: 'Solution: (−1; 3) (Option A)' },
        verifyMode: 'INEQ',
        verifyOutputContains: '(-1; 3)',
      },
    ],
  },

  'trick-07-vdc-composite-pick-fn': {
    statementLatex: {
      vi: 'Hàm $f(x)$ có cực trị tại $x = -1, 1$ (giả lập $f\'(x) = x^2 - 1$). Đếm số cực trị của $g(x) = f(x^2 - 2)$ bằng đổi dấu đạo hàm $g\'(x) = 2x[(x^2-2)^2 - 1]$ trong TABLE.',
      en: 'Let $f\'(x) = x^2 - 1$ represent $f(x)$ with extrema at $\\pm 1$. Count extrema of $g(x) = f(x^2 - 2)$ via sign changes of $g\'(x) = 2x[(x^2-2)^2 - 1]$ in TABLE.',
    },
    options: ['3', '4', '5', '7'],
    correct: 'C',
    steps: [
      {
        title: { vi: 'Nhập g\'(x) = 2x((x²−2)² − 1) vào TABLE', en: 'Enter g\'(x) = 2x((x²−2)² − 1) into TABLE' },
        explanation: {
          vi: 'Vào `MENU → 8`, nhập biểu thức đạo hàm hàm hợp $2X((X^2 - 2)^2 - 1)$ rồi nhấn `=` hai lần.',
          en: 'Open `MENU → 8`, enter $2X((X^2 - 2)^2 - 1)$, and press `=` twice.',
        },
        keys: 'M_TABLE 2 X ( ( X SQR - 2 ) SQR - 1 ) EXE EXE',
        hint: { vi: 'Đã nhập g\'(x) theo quy tắc đạo hàm hàm hợp', en: 'Composite derivative g\'(x) entered' },
        verifyMode: 'TABLE',
      },
      {
        title: { vi: 'Quét [−2; 2] với Step = 0.25 để đếm nghiệm bội lẻ', en: 'Scan [−2; 2] with Step = 0.25 to count odd-multiplicity roots' },
        explanation: {
          vi: 'Nhập `Start = -2`, `End = 2`, `Step = 0.25`. Nghiệm của $g\'(x)=0$ là $0, \\pm 1, \\pm\\sqrt{3}$ → đúng **5 cực trị**.',
          en: 'Enter `Start = -2`, `End = 2`, `Step = 0.25`. Roots at $0, \\pm 1, \\pm\\sqrt{3}$ give exactly **5 extrema**.',
        },
        keys: '-2 EXE 2 EXE 0.25 EXE',
        hint: { vi: '5 nghiệm đơn đổi dấu → 5 cực trị (Đáp án C)', en: '5 simple roots → 5 local extrema (Option C)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'SIGNS:2',
      },
    ],
  },

  'trick-08-vdc-abs-extrema-count': {
    statementLatex: {
      vi: 'Cho $f(x) = x^3 - 3x$. Quét bảng giá trị của $y = |x^3 - 3x + 1|$ trên $[-2; 2]$ để xác định giá trị nhỏ nhất trên đoạn.',
      en: 'For $f(x) = x^3 - 3x$, scan $y = |x^3 - 3x + 1|$ on $[-2; 2]$ to verify intersections with $y = 0$ and its minimum.',
    },
    options: ['5', '3', '2', '4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập hàm trị tuyệt đối |x³ − 3x + 1| trong TABLE', en: 'Enter |x³ − 3x + 1| in TABLE' },
        explanation: {
          vi: 'Vào `MENU → 8`, bấm `Abs` nhập $|X^3 - 3X + 1|$, rồi nhấn `=` hai lần.',
          en: 'Open `MENU → 8`, press `Abs` to type $|X^3 - 3X + 1|$, then press `=` twice.',
        },
        keys: 'M_TABLE ABS X CUBE - 3 X + 1 RIGHT EXE EXE',
        hint: { vi: 'f(x) = Abs(X³ − 3X + 1)', en: 'f(x) = Abs(X³ − 3X + 1)' },
        verifyMode: 'TABLE',
      },
      {
        title: { vi: 'Quét [−2; 2] với Step = 0.25 và quan sát đồ thị', en: 'Scan [−2; 2] with Step = 0.25 and inspect peaks' },
        explanation: {
          vi: 'Nhập `-2 =`, `2 =`, `0.25 =`. Bảng giá trị cho thấy hàm đạt đỉnh $3$ tại $x=-1$, $1$ tại $x=1$ và chạm đáy sát $0$ tại 3 điểm → tổng **5 cực trị**.',
          en: 'Enter `-2 =`, `2 =`, `0.25 =`. The table shows peaks $3$ at $x=-1$, $1$ at $x=1$, and 3 valleys near $0$ → **5 extrema**.',
        },
        keys: '-2 EXE 2 EXE 0.25 EXE',
        hint: { vi: 'MAX = 3, 3 lần chạm đáy 0 + 2 cực trị gốc = 5 cực trị (Đáp án A)', en: 'MAX = 3, 3 zeros + 2 original extrema = 5 extrema (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:3',
      },
    ],
  },

  'trick-09-vdc-mono-m-domain': {
    statementLatex: {
      vi: 'Tìm điều kiện của $m$ để $y = x^3 - 3x^2 - mx + 1$ đồng biến trên $[1; 3]$, tức $m \\le 3x^2 - 6x$ với mọi $x \\in [1; 3]$.',
      en: 'Find $m$ so that $y = x^3 - 3x^2 - mx + 1$ is increasing on $[1; 3]$, i.e., $m \\le 3x^2 - 6x$ for all $x \\in [1; 3]$.',
    },
    options: ['m \\le -3', 'm \\le 0', 'm \\ge 9', 'm \\le -6'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Cô lập m và nhập g(x) = 3x² − 6x vào TABLE', en: 'Isolate m and enter g(x) = 3x² − 6x into TABLE' },
        explanation: {
          vi: 'Đạo hàm $y\' = 3x^2 - 6x - m \\ge 0 \\iff m \\le 3x^2 - 6x$. Vào `MENU → 8`, nhập $3X^2 - 6X$.',
          en: 'Since $y\' = 3x^2 - 6x - m \\ge 0 \\iff m \\le 3x^2 - 6x$, open `MENU → 8` and enter $3X^2 - 6X$.',
        },
        keys: 'M_TABLE 3 X SQR - 6 X EXE EXE',
        hint: { vi: 'Đã nhập g(x) = 3X² − 6X', en: 'Entered g(x) = 3X² − 6X' },
        verifyMode: 'TABLE',
      },
      {
        title: { vi: 'Quét [1; 3] bước 0.25 tìm Min g(x)', en: 'Scan [1; 3] step 0.25 to find Min g(x)' },
        explanation: {
          vi: 'Nhập `Start = 1`, `End = 3`, `Step = 0.25`. Giá trị nhỏ nhất `MIN = -3` (tại $x=1$) → $m \\le -3$.',
          en: 'Enter `Start = 1`, `End = 3`, `Step = 0.25`. Read `MIN = -3` (at $x=1$) → $m \\le -3$.',
        },
        keys: '1 EXE 3 EXE 0.25 EXE',
        hint: { vi: 'MIN = −3 → m ≤ −3 (Đáp án A)', en: 'MIN = −3 → m ≤ −3 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MIN:-3',
      },
    ],
  },

  'trick-10-vdc-abs-mono-m': {
    statementLatex: {
      vi: 'Kiểm tra độ dốc $y\'(2)$ của hàm trị tuyệt đối $y = |x^2 - 4x + 5|$ tại điểm thử $x = 2.5 \\in (2; 5)$ bằng phím $d/dx$.',
      en: 'Check the slope of $y = |x^2 - 4x + 5|$ at probe point $x = 2.5 \\in (2; 5)$ using $d/dx$.',
    },
    options: ['1', '-1', '0', '5'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở COMP và gọi lệnh đạo hàm d/dx', en: 'Open COMP and invoke d/dx' },
        explanation: {
          vi: 'Bấm `MENU → 1 → AC`, sau đó bấm `SHIFT + ∫` để gọi $\\frac{d}{dx}(\\square)|_{x=\\square}$.',
          en: 'Press `MENU → 1 → AC`, then `SHIFT + ∫` for numerical derivative $d/dx$.',
        },
        keys: 'M_COMP AC DIFF ABS X SQR - 4 X + 5 RIGHT RIGHT 2.5 RIGHT',
        hint: { vi: 'LCD hiển thị d/dx(|X²−4X+5|, 2.5)', en: 'LCD shows d/dx(|X²−4X+5|, 2.5)' },
        verifyMode: 'COMP',
      },
      {
        title: { vi: 'Bấm = để kiểm tra dấu đạo hàm', en: 'Press = to inspect derivative sign' },
        explanation: {
          vi: 'Bấm `=`. Kết quả bằng $1 > 0$, chứng tỏ hàm đang đồng biến quanh $x = 2.5$.',
          en: 'Press `=`. Result is $1 > 0$, confirming the function is strictly increasing near $x = 2.5$.',
        },
        keys: 'EXE',
        hint: { vi: 'Kết quả = 1 > 0 (Đáp án A)', en: 'Result = 1 > 0 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-11-vdc-minmax-abs-param': {
    statementLatex: {
      vi: 'Tìm $m$ để $M = \\max_{[0; 2]} |x^2 - 2x + m|$ đạt giá trị nhỏ nhất. Quét $f(x) = x^2 - 2x$ trên $[0; 2]$ lấy $m = -\\frac{M_0 + m_0}{2}$.',
      en: 'Minimize $\\max_{[0; 2]} |x^2 - 2x + m|$ by scanning $f(x) = x^2 - 2x$ on $[0; 2]$ and setting $m = -\\frac{M_0 + m_0}{2}$.',
    },
    options: ['m = \\frac{1}{2}', 'm = -\\frac{1}{2}', 'm = 1', 'm = 0'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét f(x) = x² − 2x trên [0; 2] bằng TABLE', en: 'Scan f(x) = x² − 2x on [0; 2] in TABLE' },
        explanation: {
          vi: 'Mở `MENU → 8`, nhập $X^2 - 2X$, quét từ $0$ đến $2$ bước $0.5$.',
          en: 'Open `MENU → 8`, enter $X^2 - 2X$, and scan from $0$ to $2$ with step $0.5$.',
        },
        keys: 'M_TABLE X SQR - 2 X EXE EXE 0 EXE 2 EXE 0.5 EXE',
        hint: { vi: 'Đọc ngay MAX = 0, MIN = −1', en: 'Read MAX = 0, MIN = −1' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:0|MIN:-1',
      },
      {
        title: { vi: 'Áp dụng công thức đối xứng m = −(MAX+MIN)/2', en: 'Apply midpoint formula m = −(MAX+MIN)/2' },
        explanation: {
          vi: 'Chuyển về `COMP` bấm $-\\frac{0 + (-1)}{2} = \\frac{1}{2}$ (giá trị Min-Max bằng $\\frac{0 - (-1)}{2} = \\frac{1}{2}$).',
          en: 'Switch to `COMP` and compute $-\\frac{0 + (-1)}{2} = \\frac{1}{2}$.',
        },
        keys: 'M_COMP AC NEG FRAC 0 + -1 RIGHT 2 RIGHT EXE',
        hint: { vi: 'm = 1/2 (Đáp án A)', en: 'm = 1/2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.5',
      },
    ],
  },

  'trick-12-tangent-from-point': {
    statementLatex: {
      vi: 'Tìm hệ số góc tiếp tuyến của đồ thị $y = x^3 - 3x + 2$ tại điểm có hoành độ $x_0 = 2$ bằng phím $d/dx$.',
      en: 'Find the tangent slope to $y = x^3 - 3x + 2$ at $x_0 = 2$ using $d/dx$.',
    },
    options: ['9', '6', '12', '3'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập d/dx(x³ − 3x + 2) tại x = 2', en: 'Enter d/dx(x³ − 3x + 2) at x = 2' },
        explanation: {
          vi: 'Vào `MENU → 1 → AC`, bấm `SHIFT + ∫` rồi nhập $X^3 - 3X + 2$, mũi tên phải, nhập $2$.',
          en: 'Open `MENU → 1 → AC`, press `SHIFT + ∫`, type $X^3 - 3X + 2$, right arrow, enter $2$.',
        },
        keys: 'M_COMP AC DIFF X CUBE - 3 X + 2 RIGHT 2 RIGHT EXE',
        hint: { vi: 'Hệ số góc k = f\'(2) = 9 (Đáp án A)', en: 'Slope k = f\'(2) = 9 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '9',
      },
    ],
  },

  'trick-13-biquadratic-extrema': {
    statementLatex: {
      vi: 'Tìm các nghiệm thực của hàm trùng phương $y = x^4 - 5x^2 + 4 = 0$ trực tiếp bằng EQN bậc 4.',
      en: 'Find all real roots of the biquadratic equation $x^4 - 5x^2 + 4 = 0$ in degree-4 EQN mode.',
    },
    options: ['\\pm 1,\\; \\pm 2', '\\pm 1,\\; \\pm 4', '\\pm 2,\\; \\pm 3', '0,\\; \\pm 2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Chọn Đa thức bậc 4 trong EQN', en: 'Select Degree-4 Polynomial in EQN' },
        explanation: {
          vi: 'Bấm `MENU → 9 → 2 → 4` để mở phương trình bậc 4 $ax^4 + bx^3 + cx^2 + dx + e = 0$.',
          en: 'Press `MENU → 9 → 2 → 4` for degree-4 polynomial solver.',
        },
        keys: 'M_EQN 2 4',
        hint: { vi: 'Nhập 5 hệ số (a, b, c, d, e)', en: 'Enter 5 coefficients (a, b, c, d, e)' },
        verifyMode: 'EQN',
      },
      {
        title: { vi: 'Nhập (1, 0, −5, 0, 4) và đọc 4 nghiệm', en: 'Enter (1, 0, −5, 0, 4) and read all 4 roots' },
        explanation: {
          vi: 'Nhập `1 = 0 = -5 = 0 = 4 =`. Máy trả ngay 4 nghiệm thực $\\pm 2, \\pm 1$.',
          en: 'Enter `1 = 0 = -5 = 0 = 4 =`. SC-X1 lists all four real roots $\\pm 2, \\pm 1$.',
        },
        keys: '1 EXE 0 EXE -5 EXE 0 EXE 4 EXE',
        hint: { vi: 'Nghiệm: 2, 1, −1, −2 (Đáp án A)', en: 'Roots: 2, 1, −1, −2 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-14-graph-id-3probes': {
    statementLatex: {
      vi: 'Đồ thị đi qua $(0; 1)$ và $(1; 2)$. Dùng CALC kiểm tra nhanh công thức $y = x^3 - 3x^2 + 3x + 1$ tại $x = 1$.',
      en: 'A curve passes through $(0; 1)$ and $(1; 2)$. Probe $y = x^3 - 3x^2 + 3x + 1$ at $x = 1$ using CALC.',
    },
    options: ['y(1) = 2', 'y(1) = 0', 'y(1) = -1', 'y(1) = 4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập đa thức và CALC tại x = 0 rồi x = 1', en: 'Enter polynomial and probe x = 0 then x = 1' },
        explanation: {
          vi: 'Vào `MENU → 1`, nhập $X^3 - 3X^2 + 3X + 1$, bấm `CALC 0 =` được $1$, bấm tiếp `= 1 =` được $2$.',
          en: 'Open `MENU → 1`, type $X^3 - 3X^2 + 3X + 1$, press `CALC 0 =` (gets $1$), then `= 1 =` (gets $2$).',
        },
        keys: 'M_COMP AC X CUBE - 3 X SQR + 3 X + 1 CALC 0 EXE EXE 1 EXE',
        hint: { vi: 'y(0) = 1 và y(1) = 2 (Đáp án A)', en: 'y(0) = 1 and y(1) = 2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-15-vdc-inflection-d2': {
    statementLatex: {
      vi: 'Tính xấp xỉ đạo hàm cấp 2 $f\'\'(1)$ của $f(x) = x^3 - 2x^2 + 5$ bằng công thức sai phân trung tâm $\\frac{f(1+h) - 2f(1) + f(1-h)}{h^2}$ với $h = 0.01$.',
      en: 'Approximate $f\'\'(1)$ for $f(x) = x^3 - 2x^2 + 5$ via central difference $\\frac{f(1+h) - 2f(1) + f(1-h)}{h^2}$ with $h = 0.01$.',
    },
    options: ['2', '4', '6', '-2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Lưu bước h = 0.01 vào biến A', en: 'Store step h = 0.01 into A' },
        explanation: {
          vi: 'Trong `COMP`, nhập `0.01 STO A` để dùng lại gọn gàng trong công thức sai phân.',
          en: 'In `COMP`, enter `0.01 STO A` to reuse cleanly in the difference quotient.',
        },
        keys: 'M_COMP AC 0.01 STO_A',
        hint: { vi: 'A = 0.01', en: 'A = 0.01' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.01',
      },
      {
        title: { vi: 'Tính f\'\'(1) ≈ [f(1+A) − 2f(1) + f(1−A)] / A²', en: 'Compute f\'\'(1) ≈ [f(1+A) − 2f(1) + f(1−A)] / A²' },
        explanation: {
          vi: 'Vì $f(1) = 4$, bấm phân số $\\frac{((1+A)^3 - 2(1+A)^2 + 5) - 8 + ((1-A)^3 - 2(1-A)^2 + 5)}{A^2} = 2$.',
          en: 'Since $f(1) = 4$, evaluate $\\frac{((1+A)^3 - 2(1+A)^2 + 5) - 8 + ((1-A)^3 - 2(1-A)^2 + 5)}{A^2} = 2$.',
        },
        keys: 'AC FRAC ( 1 + A ) CUBE - 2 ( 1 + A ) SQR + 5 - 8 + ( 1 - A ) CUBE - 2 ( 1 - A ) SQR + 5 RIGHT A SQR RIGHT EXE',
        hint: { vi: 'f\'\'(1) = 2 (chính xác 6(1) − 4 = 2, Đáp án A)', en: 'f\'\'(1) = 2 (exact 6(1) − 4 = 2, Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '2',
      },
    ],
  },

  'trick-16-vdc-2var-minmax-sub': {
    statementLatex: {
      vi: 'Cho $x + y = 4$ ($x, y \\ge 0$). Tìm giá trị nhỏ nhất của $P = x^2 + y^2$ bằng cách rút $y = 4 - x$ và quét TABLE.',
      en: 'Given $x + y = 4$ ($x, y \\ge 0$), minimize $P = x^2 + y^2$ by substituting $y = 4 - x$ in TABLE.',
    },
    options: ['8', '4', '12', '16'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập P(x) = x² + (4 − x)² vào TABLE', en: 'Enter P(x) = x² + (4 − x)² into TABLE' },
        explanation: {
          vi: 'Vào `MENU → 8`, nhập $X^2 + (4 - X)^2$, nhấn `=` hai lần.',
          en: 'Open `MENU → 8`, enter $X^2 + (4 - X)^2$, press `=` twice.',
        },
        keys: 'M_TABLE X SQR + ( 4 - X ) SQR EXE EXE',
        hint: { vi: 'Đã nhập hàm 1 biến P(x)', en: 'Single-variable P(x) entered' },
        verifyMode: 'TABLE',
      },
      {
        title: { vi: 'Quét [0; 4] bước 0.5 đọc MIN', en: 'Scan [0; 4] step 0.5 to read MIN' },
        explanation: {
          vi: 'Nhập `Start = 0`, `End = 4`, `Step = 0.5`. Đọc ngay `MIN = 8` tại $x = 2$.',
          en: 'Enter `Start = 0`, `End = 4`, `Step = 0.5`. Read `MIN = 8` at $x = 2$.',
        },
        keys: '0 EXE 4 EXE 0.5 EXE',
        hint: { vi: 'MIN = 8 tại x = y = 2 (Đáp án A)', en: 'MIN = 8 at x = y = 2 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MIN:8',
      },
    ],
  },

  'trick-17-vdc-rational-quad-lin': {
    statementLatex: {
      vi: 'Tìm tiệm cận xiên $y = ax + b$ của đồ thị $y = \\frac{2x^2 + 3x + 5}{x + 1}$ bằng kỹ thuật $a = f(x)/x$ và $b = f(x) - ax$ tại $x = 10^6$.',
      en: 'Find the slant asymptote $y = ax + b$ of $y = \\frac{2x^2 + 3x + 5}{x + 1}$ via $a = f(x)/x$ and $b = f(x) - ax$ at $x = 10^6$.',
    },
    options: ['y = 2x + 1', 'y = 2x + 3', 'y = 2x - 1', 'y = x + 2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính hệ số góc a = f(10⁶) / 10⁶', en: 'Compute slope a = f(10⁶) / 10⁶' },
        explanation: {
          vi: 'Vào `COMP`, tính $f(x)/x = \\frac{2x^2 + 3x + 5}{x(x+1)}$ tại $x = 10^6$ → ra $a \\approx 2$.',
          en: 'In `COMP`, evaluate $\\frac{2x^2 + 3x + 5}{x(x+1)}$ at $x = 10^6$ → $a \\approx 2$.',
        },
        keys: 'M_COMP AC FRAC 2 X SQR + 3 X + 5 RIGHT X ( X + 1 ) RIGHT CALC 1 E10 6 EXE',
        hint: { vi: 'a ≈ 2.000001 → a = 2', en: 'a ≈ 2.000001 → a = 2' },
        verifyMode: 'COMP',
        verifyOutputContains: '2.00000',
      },
      {
        title: { vi: 'Tính tung độ gốc b = f(10⁶) − 2·10⁶', en: 'Compute intercept b = f(10⁶) − 2·10⁶' },
        explanation: {
          vi: 'Xóa `AC`, nhập $\\frac{2X^2 + 3X + 5}{X + 1} - 2X$, bấm `CALC` tại $10^6$ → $b \\approx 1$. Vậy TCX: $y = 2x + 1$.',
          en: 'Press `AC`, enter $\\frac{2X^2 + 3X + 5}{X + 1} - 2X$, and `CALC` at $10^6$ → $b \\approx 1$. Thus $y = 2x + 1$.',
        },
        keys: 'AC FRAC 2 X SQR + 3 X + 5 RIGHT X + 1 RIGHT - 2 X CALC 1 E10 6 EXE',
        hint: { vi: 'b ≈ 1.000004 → y = 2x + 1 (Đáp án A)', en: 'b ≈ 1.000004 → y = 2x + 1 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.00000',
      },
    ],
  },

  'trick-18-vdc-extrema-line-cubic': {
    statementLatex: {
      vi: 'Hàm $y = x^3 - 3x^2 + 2$ có hai điểm cực trị $A(0; 2)$ và $B(2; -2)$. Dùng hệ 2 ẩn EQN viết phương trình đường thẳng $y = ax + b$ qua $A, B$.',
      en: 'Given extrema $A(0; 2)$ and $B(2; -2)$ of $y = x^3 - 3x^2 + 2$, use 2-variable EQN to write the line $y = ax + b$ through $A, B$.',
    },
    options: ['y = -2x + 2', 'y = 2x + 2', 'y = -2x - 2', 'y = -x + 2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở Hệ PT 2 ẩn trong EQN', en: 'Open 2-Unknown Linear System in EQN' },
        explanation: {
          vi: 'Thay $A(0; 2)$ và $B(2; -2)$ vào $ax + b = y$: $\\begin{cases} 0a + 1b = 2 \\\\ 2a + 1b = -2 \\end{cases}$. Mở `MENU → 9 → 1 → 2`.',
          en: 'Substitute $A(0; 2)$ and $B(2; -2)$ into $ax + b = y$: open `MENU → 9 → 1 → 2`.',
        },
        keys: 'M_EQN 1 2',
        hint: { vi: 'Hệ 2 ẩn: ax + by = c', en: '2-unknown linear system' },
        verifyMode: 'EQN',
      },
      {
        title: { vi: 'Nhập hệ số (0, 1, 2) và (2, 1, −2)', en: 'Enter (0, 1, 2) and (2, 1, −2)' },
        explanation: {
          vi: 'Nhập `0 = 1 = 2 = 2 = 1 = -2 =`. Máy trả $x = -2, y = 2$, tức đường thẳng qua 2 cực trị là $y = -2x + 2$.',
          en: 'Enter `0 = 1 = 2 = 2 = 1 = -2 =`. Result $a = -2, b = 2$, so $y = -2x + 2$.',
        },
        keys: '0 EXE 1 EXE 2 EXE 2 EXE 1 EXE -2 EXE',
        hint: { vi: 'a = −2, b = 2 → y = −2x + 2 (Đáp án A)', en: 'a = −2, b = 2 → y = −2x + 2 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '-2',
      },
    ],
  },

  'trick-19-vdc-asymptote-param-m': {
    statementLatex: {
      vi: 'Với $m = 1$, kiểm tra xem $x = 1$ có phải tiệm cận đứng của $y = \\frac{x - 1}{x^2 - 1}$ không bằng CALC tại $x = 1 + 10^{-5}$.',
      en: 'For $m = 1$, test whether $x = 1$ is a vertical asymptote of $y = \\frac{x - 1}{x^2 - 1}$ via CALC at $x = 1 + 10^{-5}$.',
    },
    options: ['L = 0.5', 'L = +\\infty', 'L = -\\infty', 'L = 0'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập phân thức và thử sát nghiệm mẫu x = 1.00001', en: 'Enter rational function and probe x = 1.00001' },
        explanation: {
          vi: 'Nhập $\\frac{X - 1}{X^2 - 1}$, bấm `CALC` tại `1.00001`. Nếu ra số hữu hạn (không nổ lên $10^5$) thì tử đã triệt tiêu nghiệm mẫu!',
          en: 'Type $\\frac{X - 1}{X^2 - 1}$ and `CALC` at `1.00001`. A finite limit proves the pole cancels out!',
        },
        keys: 'M_COMP AC FRAC X - 1 RIGHT X SQR - 1 RIGHT CALC 1.00001 EXE',
        hint: { vi: 'Kết quả ≈ 0.4999975 (hữu hạn → khử được, không là TCĐ, Đáp án A)', en: 'Result ≈ 0.4999975 (finite → removable, not VA, Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.49999',
      },
    ],
  },

  'trick-20-vdc-composite-maxmin': {
    statementLatex: {
      vi: 'Cho $u(x) = x^2 - 2x$ trên $[0; 3]$ và $f(t) = t^2 - 2t$. Dùng quét 2 tầng TABLE tìm $\\max_{[0; 3]} f(u(x))$.',
      en: 'Given $u(x) = x^2 - 2x$ on $[0; 3]$ and $f(t) = t^2 - 2t$, use 2-stage TABLE scanning to find $\\max_{[0; 3]} f(u(x))$.',
    },
    options: ['3', '1', '0', '8'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tầng 1: Quét miền giá trị t = u(x) = x² − 2x trên [0; 3]', en: 'Stage 1: Scan range t = u(x) = x² − 2x on [0; 3]' },
        explanation: {
          vi: 'Mở `TABLE`, quét $u(x) = X^2 - 2X$ trên $[0; 3]$ bước $0.5$ → thu được miền $t \\in [-1; 3]$.',
          en: 'In `TABLE`, scan $u(x) = X^2 - 2X$ on $[0; 3]$ step $0.5$ → range $t \\in [-1; 3]$.',
        },
        keys: 'M_TABLE X SQR - 2 X EXE EXE 0 EXE 3 EXE 0.5 EXE',
        hint: { vi: 'Miền giá trị t ∈ [−1; 3]', en: 'Range t ∈ [−1; 3]' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:3|MIN:-1',
      },
      {
        title: { vi: 'Tầng 2: Quét f(t) = t² − 2t trên [−1; 3]', en: 'Stage 2: Scan f(t) = t² − 2t on [−1; 3]' },
        explanation: {
          vi: 'Bấm `AC` giữ nguyên công thức $X^2 - 2X$, nhấn `=` qua $g(x)$ rồi đổi khoảng thành `Start = -1`, `End = 3`, `Step = 0.5`. Đọc ngay `MAX = 3`!',
          en: 'Press `AC` keeping $X^2 - 2X$, hit `=` twice, and scan `[-1; 3]` step `0.5`. Read `MAX = 3`!',
        },
        keys: 'AC EXE EXE -1 EXE 3 EXE 0.5 EXE',
        hint: { vi: 'MAX f(u(x)) = 3 (Đáp án A)', en: 'MAX f(u(x)) = 3 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:3|MIN:-1',
      },
    ],
  },

  'trick-21-calc-probe-log': {
    statementLatex: {
      vi: 'Với $x > 0$, rút gọn biểu thức $P = \\log_2(8x) - \\log_2(x)$ bằng phím CALC tại $x = 3$.',
      en: 'For $x > 0$, simplify $P = \\log_2(8x) - \\log_2(x)$ using CALC at $x = 3$.',
    },
    options: ['3', '8', '2', '4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập biểu thức logarit và CALC tại X = 3', en: 'Enter the log expression and CALC at X = 3' },
        explanation: {
          vi: 'Vào `MENU → 1 → AC`, nhập $\\log_2(8X) - \\log_2(X)$, rồi bấm `CALC 3 =`.',
          en: 'Open `MENU → 1 → AC`, enter $\\log_2(8X) - \\log_2(X)$, and press `CALC 3 =`.',
        },
        keys: 'M_COMP AC LOGB 2 RIGHT 8 X RIGHT - LOGB 2 RIGHT X RIGHT CALC 3 EXE',
        hint: { vi: 'Kết quả: 3 (Đáp án A)', en: 'Result: 3 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-22-solve-sto-transcendental': {
    statementLatex: {
      vi: 'Giải phương trình siêu việt $2^x + x = 5$ bằng SHIFT SOLVE, lưu vào A rồi tính $P = 2^A + A$.',
      en: 'Solve $2^x + x = 5$ via SHIFT SOLVE, store into A, and verify $P = 2^A + A$.',
    },
    options: ['x \\approx 1.7156', 'x \\approx 2.1045', 'x \\approx 1.2500', 'x \\approx 2.5000'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập phương trình và chạy SHIFT SOLVE tại x₀ = 2', en: 'Enter equation and run SHIFT SOLVE from x₀ = 2' },
        explanation: {
          vi: 'Nhập $2^X + X = 5$ (dấu `=` bằng `ALPHA + CALC`), rồi bấm `SHIFT + CALC`, nhập dự đoán `2` và `=`.',
          en: 'Type $2^X + X = 5$ (`ALPHA + CALC` for `=`), then press `SHIFT + CALC`, guess `2`, and `=`.',
        },
        keys: 'M_COMP AC 2 POW X RIGHT + X EQ 5 SOLVE 2 EXE',
        hint: { vi: 'Nghiệm x ≈ 1.7156207 (Đáp án A)', en: 'Root x ≈ 1.7156207 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.7156',
      },
      {
        title: { vi: 'Lưu nghiệm vào A bằng STO A', en: 'Store root into A with STO A' },
        explanation: {
          vi: 'Bấm `STO → (−)` để lưu nghiệm vừa tìm vào biến nhớ A, sẵn sàng thay vào biểu thức bất kỳ.',
          en: 'Press `STO → (−)` to save the root into register A for downstream expressions.',
        },
        keys: 'STO_A',
        hint: { vi: 'A ≈ 1.7156207', en: 'A ≈ 1.7156207' },
        verifyMode: 'COMP',
        verifyOutputContains: 'A',
      },
    ],
  },

  'trick-23-vdc-char-fn-100': {
    statementLatex: {
      vi: 'Cho $3^x + x = 3^y + y$ với quan hệ $x = y + 2$? Thử nghiệm kỹ thuật gán $Y = 100$ giải $2^x + 2x = 2^{y+1} + 2(y+1)$ với $y = 2$ bằng SOLVE để thấy $x = y + 1$.',
      en: 'Test the characteristic-function trick: solve $2^x + 2x = 2^{y+1} + 2(y+1)$ at $y = 2$ with SOLVE to uncover $x = y + 1$.',
    },
    options: ['x = y + 1', 'x = y - 1', 'x = 2y', 'x = y + 2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập phương trình 2 biến X, Y và chạy SOLVE', en: 'Enter 2-variable equation and run SOLVE' },
        explanation: {
          vi: 'Nhập $2^X + 2X = 2^{Y+1} + 2(Y+1)$. Khi bấm `SHIFT + CALC`, máy hỏi `Y?` trước → nhập `2 =`, rồi hỏi `X?` → nhập `2 =`.',
          en: 'Type $2^X + 2X = 2^{Y+1} + 2(Y+1)$. Press `SHIFT + CALC`: enter `Y = 2`, then guess `X = 2`.',
        },
        keys: 'M_COMP AC 2 POW X RIGHT + 2 X EQ 2 POW Y + 1 RIGHT + 2 ( Y + 1 ) SOLVE 2 EXE 2 EXE',
        hint: { vi: 'X = 3 khi Y = 2 → X = Y + 1 (Đáp án A)', en: 'X = 3 when Y = 2 → X = Y + 1 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '3',
      },
    ],
  },

  'trick-24-vdc-deflate-roots': {
    statementLatex: {
      vi: 'Phương trình $2^x - x - 2 = 0$ có 2 nghiệm. Sau khi tìm nghiệm dương $A = 2$, dùng kỹ thuật chia nghiệm $\\frac{2^x - x - 2}{x - A} = 0$ tìm nghiệm thứ hai.',
      en: 'Equation $2^x - x - 2 = 0$ has 2 roots. After finding $A = 2$, deflate by $(x - A)$ to isolate the second root with SOLVE.',
    },
    options: ['x_2 \\approx -1.6901', 'x_2 \\approx -0.5000', 'x_2 \\approx -2.5000', 'x_2 \\approx 0.5000'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tìm nghiệm thứ nhất x₁ = 2 và lưu STO A', en: 'Find first root x₁ = 2 and store STO A' },
        explanation: {
          vi: 'Nhập $2^X - X - 2 = 0$, giải `SOLVE` với $x_0 = 3$ được $x_1 = 2$, rồi bấm `STO A`.',
          en: 'Type $2^X - X - 2 = 0$, run `SOLVE` from $x_0 = 3$ to get $x_1 = 2$, then `STO A`.',
        },
        keys: 'M_COMP AC 2 POW X RIGHT - X - 2 EQ 0 SOLVE 3 EXE STO_A',
        hint: { vi: 'A = 2', en: 'A = 2' },
        verifyMode: 'COMP',
        verifyOutputContains: '2',
      },
      {
        title: { vi: 'Chia bỏ (X − A) để ép SOLVE nhảy sang nghiệm âm', en: 'Divide by (X − A) to force SOLVE to the negative root' },
        explanation: {
          vi: 'Xóa `AC`, nhập $\\frac{2^X - X - 2}{X - A} = 0$, bấm `SHIFT + CALC` → giữ nguyên `A` (`=`) → nhập đoán `X = -1` (`=`).',
          en: 'Press `AC`, type $\\frac{2^X - X - 2}{X - A} = 0$, run `SHIFT + CALC` → keep `A` (`=`) → guess `X = -1` (`=`).',
        },
        keys: 'AC FRAC 2 POW X RIGHT - X - 2 RIGHT X - A RIGHT EQ 0 SOLVE EXE -1 EXE',
        hint: { vi: 'Nghiệm thứ hai x₂ ≈ −1.69009 (Đáp án A)', en: 'Second root x₂ ≈ −1.69009 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '-1.690',
      },
    ],
  },

  'trick-25-vdc-count-int-pairs': {
    statementLatex: {
      vi: 'Tìm số cặp số nguyên dương $(x; y)$ thỏa $2^x + y \\le 10$ bằng cách quét $y_{\\max}(x) = 10 - 2^x$ trong TABLE.',
      en: 'Count positive integer pairs $(x; y)$ satisfying $2^x + y \\le 10$ by scanning $y_{\\max}(x) = 10 - 2^x$ in TABLE.',
    },
    options: ['16', '14', '18', '12'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét y_max(x) = 10 − 2ˣ với x = 1, 2, 3, 4 trong TABLE', en: 'Scan y_max(x) = 10 − 2ˣ for x = 1, 2, 3, 4 in TABLE' },
        explanation: {
          vi: 'Mở `TABLE`, nhập $10 - 2^X$, quét từ $1$ đến $4$ bước $1$. Thu được $y_{\\max} = 8, 6, 2$ (tại $x=4$ ra $-6 < 1$ loại) → tổng $8+6+2 = 16$ cặp.',
          en: 'Open `TABLE`, enter $10 - 2^X$, scan `1..4` step `1`. Positive values are $8, 6, 2$ → total $8+6+2 = 16$ pairs.',
        },
        keys: 'M_TABLE 10 - 2 POW X RIGHT EXE EXE 1 EXE 4 EXE 1 EXE',
        hint: { vi: 'x=1→8, x=2→6, x=3→2 → Tổng 16 cặp (Đáp án A)', en: 'x=1→8, x=2→6, x=3→2 → Total 16 pairs (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:8|MIN:-6',
      },
    ],
  },

  'trick-26-log-ineq-boundary': {
    statementLatex: {
      vi: 'Giải bất phương trình $\\log_2(x - 1) > 2$. Dùng CALC kiểm tra nhanh giá trị thử $x = 6$ (thuộc $(5; +\\infty)$).',
      en: 'Solve $\\log_2(x - 1) > 2$. Use CALC at boundary probe $x = 6$ (inside $(5; +\\infty)$).',
    },
    options: ['x > 5', 'x > 3', '1 < x < 5', 'x > 4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập VT − VP và thử CALC tại x = 6', en: 'Enter LHS − RHS and probe CALC at x = 6' },
        explanation: {
          vi: 'Nhập $\\log_2(X - 1) - 2$, bấm `CALC 6 =`. Ra dương ($\\approx 0.3219 > 0$) → nhận miền $x > 5$.',
          en: 'Type $\\log_2(X - 1) - 2$ and `CALC 6 =`. Positive output ($\\approx 0.3219 > 0$) confirms $x > 5$.',
        },
        keys: 'M_COMP AC LOGB 2 RIGHT X - 1 RIGHT - 2 CALC 6 EXE',
        hint: { vi: 'Kết quả ≈ 0.3219 > 0 → x > 5 (Đáp án A)', en: 'Result ≈ 0.3219 > 0 → x > 5 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0.3219',
      },
    ],
  },

  'trick-27-log-3vars-sto': {
    statementLatex: {
      vi: 'Đặt $a = \\log_2(3)$ và $b = \\log_2(5)$. Dùng STO A, B tính nhanh $\\log_2(15) - (a + b)$ để kiểm chứng biểu diễn.',
      en: 'Let $a = \\log_2(3)$ and $b = \\log_2(5)$. Store into A, B and verify $\\log_2(15) - (a + b) = 0$.',
    },
    options: ['a + b', 'a \\cdot b', 'a - b', '2a + b'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Lưu log₂(3) → A và log₂(5) → B', en: 'Store log₂(3) → A and log₂(5) → B' },
        explanation: {
          vi: 'Trong `COMP`, nhập $\\log_2(3)$ rồi `STO A`, sau đó nhập $\\log_2(5)$ rồi `STO B`.',
          en: 'In `COMP`, compute $\\log_2(3)$ then `STO A`, then $\\log_2(5)$ then `STO B`.',
        },
        keys: 'M_COMP AC LOGB 2 RIGHT 3 RIGHT STO_A LOGB 2 RIGHT 5 RIGHT STO_B',
        hint: { vi: 'Đã lưu A = log₂3, B = log₂5', en: 'Stored A = log₂3, B = log₂5' },
        verifyMode: 'COMP',
        verifyOutputContains: 'B',
      },
      {
        title: { vi: 'Thử hiệu log₂(15) − (A + B)', en: 'Check difference log₂(15) − (A + B)' },
        explanation: {
          vi: 'Nhập $\\log_2(15) - (A + B)$ rồi bấm `=`. Kết quả bằng đúng $0$ → chọn ngay $a + b$.',
          en: 'Enter $\\log_2(15) - (A + B)$ and press `=`. Exact zero confirms $a + b$.',
        },
        keys: 'AC LOGB 2 RIGHT 15 RIGHT - ( A + B ) EXE',
        hint: { vi: 'Hiệu = 0 → Đáp án A (a + b)', en: 'Difference = 0 → Option A (a + b)' },
        verifyMode: 'COMP',
        verifyOutputContains: '0',
      },
    ],
  },

  'trick-28-compound-interest-sigma': {
    statementLatex: {
      vi: 'Gửi đều $10$ triệu đồng đầu mỗi tháng với lãi suất $0.5\\%$/tháng trong $12$ tháng. Dùng phím tổng $\\sum$ tính tổng tiền nhận được (triệu đồng).',
      en: 'Deposit $10$ million at the start of each month at $0.5\\%$/month for $12$ months. Use $\\sum$ to find the final balance.',
    },
    options: ['123.97', '120.60', '126.15', '118.45'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm 1 dòng tổng ∑(10·1.005ˣ, 1, 12)', en: 'Evaluate ∑(10·1.005ˣ, 1, 12) in one line' },
        explanation: {
          vi: 'Vào `COMP`, bấm `SHIFT + logₐ` (∑), nhập $10 \\times 1.005^X$, cận dưới `1`, cận trên `12`, rồi `=`.',
          en: 'In `COMP`, press `SHIFT + logₐ` (∑), enter $10 \\times 1.005^X$ from `1` to `12`, then press `=`.',
        },
        keys: 'M_COMP AC SUM 10 * 1.005 POW X RIGHT RIGHT 1 RIGHT 12 RIGHT EXE',
        hint: { vi: 'Kết quả ≈ 123.9724 triệu đồng (Đáp án A)', en: 'Result ≈ 123.9724 million (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '123.97',
      },
    ],
  },

  'trick-29-exp-log-sub-eqn': {
    statementLatex: {
      vi: 'Giải phương trình $4^x - 6 \\cdot 2^x + 8 = 0$ bằng đặt $t = 2^x$ giải bậc 2 trong EQN, suy ra tổng 2 nghiệm $x_1 + x_2$.',
      en: 'Solve $4^x - 6 \\cdot 2^x + 8 = 0$ by letting $t = 2^x$ in quadratic EQN, then find $x_1 + x_2$.',
    },
    options: ['3', '6', '8', '4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Giải PT bậc 2 t² − 6t + 8 = 0 trong EQN', en: 'Solve t² − 6t + 8 = 0 in EQN' },
        explanation: {
          vi: 'Vào `MENU → 9 → 2 → 2`, nhập `1 = -6 = 8 =`. Thu được $t_1 = 4, t_2 = 2$.',
          en: 'Open `MENU → 9 → 2 → 2`, enter `1 = -6 = 8 =`. Roots are $t_1 = 4, t_2 = 2$.',
        },
        keys: 'M_EQN 2 2 1 EXE -6 EXE 8 EXE',
        hint: { vi: 't₁ = 4 (→ x₁ = 2), t₂ = 2 (→ x₂ = 1) → x₁ + x₂ = 3 (Đáp án A)', en: 't₁ = 4 (x₁ = 2), t₂ = 2 (x₂ = 1) → x₁ + x₂ = 3 (Option A)' },
        verifyMode: 'EQN',
        verifyOutputContains: '4',
      },
    ],
  },

  'trick-30-vdc-exp-param-m': {
    statementLatex: {
      vi: 'Tìm $m$ để phương trình $4^x - 2^{x+1} = m$ có nghiệm $x \\in [0; 2]$. Đặt $t = 2^x \\in [1; 4]$, quét $f(t) = t^2 - 2t$ bằng TABLE.',
      en: 'Find $m$ so $4^x - 2^{x+1} = m$ has a root in $[0; 2]$. Set $t = 2^x \\in [1; 4]$ and scan $f(t) = t^2 - 2t$ in TABLE.',
    },
    options: ['m \\in [-1; 8]', 'm \\in [0; 8]', 'm \\in [-1; 4]', 'm \\in [-2; 6]'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét f(t) = t² − 2t trên [1; 4] bằng TABLE', en: 'Scan f(t) = t² − 2t on [1; 4] in TABLE' },
        explanation: {
          vi: 'Vào `MENU → 8`, nhập $X^2 - 2X$, quét `Start = 1`, `End = 4`, `Step = 0.5`. Đọc ngay `MIN = -1`, `MAX = 8`.',
          en: 'Open `MENU → 8`, enter $X^2 - 2X$, scan `1..4` step `0.5`. Read `MIN = -1`, `MAX = 8`.',
        },
        keys: 'M_TABLE X SQR - 2 X EXE EXE 1 EXE 4 EXE 0.5 EXE',
        hint: { vi: 'MIN = −1, MAX = 8 → m ∈ [−1; 8] (Đáp án A)', en: 'MIN = −1, MAX = 8 → m ∈ [−1; 8] (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:8|MIN:-1',
      },
    ],
  },

  'trick-31-vdc-log-minmax-2var': {
    statementLatex: {
      vi: 'Sau khi giải hàm đặc trưng thu được $y = 2x$ với $x \\in [1; 3]$. Tìm giá trị nhỏ nhất của $P = x + \\frac{4}{y} = x + \\frac{2}{x}$ trên $[1; 3]$ bằng TABLE.',
      en: 'After obtaining $y = 2x$ on $x \\in [1; 3]$, minimize $P = x + \\frac{2}{x}$ on $[1; 3]$ using TABLE.',
    },
    options: ['2\\sqrt{2} \\approx 2.828', '3', '2', '3.667'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét P(x) = x + 2/x trên [1; 3] bước 0.2', en: 'Scan P(x) = x + 2/x on [1; 3] step 0.2' },
        explanation: {
          vi: 'Mở `TABLE`, nhập $X + \\frac{2}{X}$, quét từ $1$ đến $3$ bước $0.2$. Đọc cực tiểu sát $2.8284 = 2\\sqrt{2}$ tại $x = 1.4$.',
          en: 'Open `TABLE`, enter $X + \\frac{2}{X}$, scan `1..3` step `0.2`. Read minimum near $2.8284 = 2\\sqrt{2}$ at $x = 1.4$.',
        },
        keys: 'M_TABLE X + FRAC 2 RIGHT X RIGHT EXE EXE 1 EXE 3 EXE 0.2 EXE',
        hint: { vi: 'MIN ≈ 2.8285 ≈ 2√2 (Đáp án A)', en: 'MIN ≈ 2.8285 ≈ 2√2 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MIN:2.828',
      },
    ],
  },

  'trick-32-radioactive-growth': {
    statementLatex: {
      vi: 'Một mẫu phóng xạ có $N(t) = 100 \\cdot e^{-0.05t}$. Dùng SHIFT SOLVE tìm thời gian $t$ (giờ) để lượng chất còn $25$.',
      en: 'A sample decays as $N(t) = 100 \\cdot e^{-0.05t}$. Use SHIFT SOLVE to find time $t$ when $N(t) = 25$.',
    },
    options: ['27.73', '13.86', '20.00', '34.66'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập phương trình 100·e^(−0.05X) = 25 và giải SOLVE', en: 'Enter 100·e^(−0.05X) = 25 and run SOLVE' },
        explanation: {
          vi: 'Vào `COMP`, nhập $100 \\cdot e^{-0.05X} = 25$, bấm `SHIFT + CALC`, đoán `20` rồi nhấn `=`.',
          en: 'In `COMP`, enter $100 \\cdot e^{-0.05X} = 25$, press `SHIFT + CALC`, guess `20`, and press `=`.',
        },
        keys: 'M_COMP AC 100 * EXPE -0.05 X RIGHT EQ 25 SOLVE 20 EXE',
        hint: { vi: 't ≈ 27.7259 giờ (Đáp án A)', en: 't ≈ 27.7259 hours (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '27.725',
      },
    ],
  },

  'trick-33-digit-count-log10': {
    statementLatex: {
      vi: 'Số $2^{2026}$ khi viết trong hệ thập phân có bao nhiêu chữ số? Dùng công thức $\\lfloor 2026 \\cdot \\log_{10}(2) \\rfloor + 1$.',
      en: 'How many decimal digits does $2^{2026}$ have? Compute $\\lfloor 2026 \\cdot \\log_{10}(2) \\rfloor + 1$.',
    },
    options: ['610', '609', '611', '608'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính 2026 × log(2) trong COMP', en: 'Compute 2026 × log(2) in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `2026 × log(2) =`. Kết quả $609.886...$ → lấy phần nguyên $+ 1 = 610$ chữ số.',
          en: 'In `COMP`, compute `2026 × log(2) =`. Output $609.886...$ → floor $+ 1 = 610$ digits.',
        },
        keys: 'M_COMP AC 2026 * LOG 2 RIGHT EXE',
        hint: { vi: '609.8867 → 609 + 1 = 610 chữ số (Đáp án A)', en: '609.8867 → 609 + 1 = 610 digits (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '609.886',
      },
    ],
  },

  'trick-34-vdc-exp-sys-2var': {
    statementLatex: {
      vi: 'Cho hệ $\\begin{cases} y = 3 - x \\\\ 2^x + 3^y = 11 \\end{cases}$. Thế $y = 3 - x$ vào phương trình dưới và dùng SHIFT SOLVE tìm nghiệm nguyên dương $x$.',
      en: 'Given $y = 3 - x$ and $2^x + 3^y = 11$, substitute $y = 3 - x$ and use SHIFT SOLVE to find positive integer $x$.',
    },
    options: ['x = 1', 'x = 2', 'x = 3', 'x = 0'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập 2ˣ + 3^(3−x) = 11 và chạy SOLVE', en: 'Enter 2ˣ + 3^(3−x) = 11 and run SOLVE' },
        explanation: {
          vi: 'Vào `COMP`, nhập $2^X + 3^{3-X} = 11$, bấm `SHIFT + CALC`, đoán `1.5` và nhấn `=`.',
          en: 'In `COMP`, type $2^X + 3^{3-X} = 11$, press `SHIFT + CALC`, guess `1.5`, and press `=`.',
        },
        keys: 'M_COMP AC 2 POW X RIGHT + 3 POW 3 - X RIGHT EQ 11 SOLVE 1.5 EXE',
        hint: { vi: 'Nghiệm x = 1 (suy ra y = 2, Đáp án A)', en: 'Root x = 1 (so y = 2, Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-35-vdc-log-base-ineq-table': {
    statementLatex: {
      vi: 'Xét bất phương trình ẩn ở cơ số $\\log_{x-1}(x^2 - 3) > 1$ trên $[2.5; 4]$. Quét $f(x) = \\log_{x-1}(x^2 - 3) - 1$ bằng TABLE.',
      en: 'Inspect variable-base inequality $\\log_{x-1}(x^2 - 3) > 1$ on $[2.5; 4]$ by scanning $\\log_{x-1}(x^2 - 3) - 1$ in TABLE.',
    },
    options: ['x > 2', '1 < x < 2', 'x < 2', 'x \\in \\varnothing'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét log_(X−1)(X²−3) − 1 trên [2.5; 4] bằng TABLE', en: 'Scan log_(X−1)(X²−3) − 1 on [2.5; 4] in TABLE' },
        explanation: {
          vi: 'Mở `TABLE`, nhập $\\log_{X-1}(X^2 - 3) - 1$, quét từ $2.5$ đến $4$ bước $0.5$. Mọi giá trị đều dương (MIN > 0)!',
          en: 'Open `TABLE`, type $\\log_{X-1}(X^2 - 3) - 1$, scan `2.5..4` step `0.5`. Every row is positive (MIN > 0)!',
        },
        keys: 'M_TABLE LOGB X - 1 RIGHT X SQR - 3 RIGHT - 1 EXE EXE 2.5 EXE 4 EXE 0.5 EXE',
        hint: { vi: 'MIN ≈ 1.3347 > 0 → mọi x > 2 thỏa BPT (Đáp án A)', en: 'MIN ≈ 1.3347 > 0 → all x > 2 satisfy (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MIN:1.334',
      },
    ],
  },

  'trick-36-decode-100-1000': {
    statementLatex: {
      vi: 'Khai triển $(x + 2)^3$ bằng chiêu dịch số $x = 100$: tính $(100 + 2)^3$ rồi tách từng nhóm 2 chữ số từ phải sang trái.',
      en: 'Expand $(x + 2)^3$ using the base-100 decoding trick: compute $(100 + 2)^3$ and read 2-digit blocks.',
    },
    options: ['x^3 + 6x^2 + 12x + 8', 'x^3 + 3x^2 + 6x + 8', 'x^3 + 6x^2 + 8x + 8', 'x^3 + 4x^2 + 12x + 8'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính (100 + 2)³ trong COMP để dịch hệ số', en: 'Compute (100 + 2)³ in COMP to decode coefficients' },
        explanation: {
          vi: 'Nhập `(100 + 2)^3 =`. Màn hình ra `1061208` → tách thành `1 | 06 | 12 | 08` = $x^3 + 6x^2 + 12x + 8$!',
          en: 'Compute `(100 + 2)^3 =`. Output `1061208` splits into `1 | 06 | 12 | 08` = $x^3 + 6x^2 + 12x + 8$!',
        },
        keys: 'M_COMP AC ( 100 + 2 ) CUBE EXE',
        hint: { vi: '1061208 = 1·100³ + 6·100² + 12·100 + 8 (Đáp án A)', en: '1061208 = 1·100³ + 6·100² + 12·100 + 8 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1061208',
      },
    ],
  },
};
