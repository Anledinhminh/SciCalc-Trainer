import type { TrickWalkthroughSpec } from './types';

/**
 * Guided walkthrough specs for Part 9 (Gen-2 CT2018 #133-#147) & Part 10 (Gen-2 STEM #148-#162).
 */
export const SPECS_09_10: Record<string, TrickWalkthroughSpec> = {
  'trick-133-rref-oxyz-plane-intersection': {
    statementLatex: {
      vi: 'Tìm giao tuyến hai mặt phẳng $x + y + z = 3$ và $x - y + 2z = 2$ bằng `Rref(MatA)` cỡ $2\\times 4$ trong MATRIX.',
      en: 'Find the intersection line of planes $x + y + z = 3$ and $x - y + 2z = 2$ via $2\\times 4$ `Rref(MatA)` in MATRIX.',
    },
    options: ['x = \\frac{5}{2} - \\frac{3}{2}t,\\; y = \\frac{1}{2} + \\frac{1}{2}t,\\; z = t', 'x = \\frac{5}{2} + \\frac{3}{2}t,\\; y = \\frac{1}{2} - \\frac{1}{2}t,\\; z = t', 'x = 2 - t,\\; y = 1 + t,\\; z = t', 'x = 3 - t,\\; y = t,\\; z = t'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Định nghĩa MatA 2×4 từ hai mặt phẳng', en: 'Define 2×4 augmented MatA from both planes' },
        explanation: {
          vi: 'Mở `MENU → 4 → 1 → 2 → 4`, nhập hàng 1 `(1, 1, 1, 3)` và hàng 2 `(1, −1, 2, 2)`.',
          en: 'Open `MENU → 4 → 1 → 2 → 4`, enter row 1 `(1, 1, 1, 3)` and row 2 `(1, −1, 2, 2)`.',
        },
        keys: 'M_MATRIX 1 2 4 1 EXE 1 EXE 1 EXE 3 EXE 1 EXE -1 EXE 2 EXE 2 EXE',
        hint: { vi: 'Đã lưu ma trận mở rộng 2×4', en: 'Saved 2×4 augmented matrix' },
        verifyMode: 'MATRIX',
      },
      {
        title: { vi: 'Chạy Rref(MatA) để đọc ngay PT tham số giao tuyến', en: 'Run Rref(MatA) to read parametric line directly' },
        explanation: {
          vi: 'Bấm `AC`, bấm `OPTN → ▼ → 6` (`Rref(`), chèn `MatA` (`OPTN → 3`), `)` rồi `=`. Cột 3 và 4 cho ngay $x = \\frac{5}{2} - \\frac{3}{2}t, y = \\frac{1}{2} + \\frac{1}{2}t$!',
          en: 'Press `AC`, `OPTN → ▼ → 6` (`Rref(`), `MatA`, `)`, `=`. Columns 3–4 give $x = \\frac{5}{2} - \\frac{3}{2}t, y = \\frac{1}{2} + \\frac{1}{2}t$!',
        },
        keys: 'AC RREF MAT_A ) EXE',
        hint: { vi: 'Rref có 3/2, 5/2 và −1/2, 1/2 (Đáp án A)', en: 'Rref shows 3/2, 5/2 and −1/2, 1/2 (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '\\frac{5}{2}',
      },
    ],
  },

  'trick-134-rref-chem-balancing': {
    statementLatex: {
      vi: 'Cân bằng phản ứng $a\\text{FeS}_2 + b\\text{O}_2 \\to c\\text{Fe}_2\\text{O}_3 + d\\text{SO}_2$ bằng `Rref(MatA)` cỡ $3\\times 4$ bảo toàn Fe, S, O.',
      en: 'Balance $a\\text{FeS}_2 + b\\text{O}_2 \\to c\\text{Fe}_2\\text{O}_3 + d\\text{SO}_2$ using $3\\times 4$ `Rref(MatA)` for Fe, S, O.',
    },
    options: ['4 : 11 : 2 : 8', '2 : 5 : 1 : 4', '4 : 9 : 2 : 8', '2 : 11 : 1 : 4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập ma trận bảo toàn nguyên tố 3×4 (Fe, S, O)', en: 'Enter 3×4 conservation matrix (Fe, S, O)' },
        explanation: {
          vi: 'Mở `MENU → 4 → 1 → 3 → 4`, nhập 3 hàng: Fe `(1,0,-2,0)`, S `(2,0,0,-1)`, O `(0,2,-3,-2)`.',
          en: 'Open `MENU → 4 → 1 → 3 → 4`, enter rows: Fe `(1,0,-2,0)`, S `(2,0,0,-1)`, O `(0,2,-3,-2)`.',
        },
        keys: 'M_MATRIX 1 3 4 1 EXE 0 EXE -2 EXE 0 EXE 2 EXE 0 EXE 0 EXE -1 EXE 0 EXE 2 EXE -3 EXE -2 EXE',
        hint: { vi: 'Đã lưu ma trận bảo toàn 3×4', en: 'Saved 3×4 conservation matrix' },
        verifyMode: 'MATRIX',
      },
      {
        title: { vi: 'Bấm Rref(MatA) và nhân mẫu chung 8', en: 'Run Rref(MatA) and clear denominator 8' },
        explanation: {
          vi: 'Bấm `AC`, gọi `Rref(MatA) =`. Cột 4 là $(-\\frac{1}{2}, -\\frac{11}{8}, -\\frac{1}{4})$ → đặt $d = 8$ thu bộ hệ số nguyên $(4, 11, 2, 8)$!',
          en: 'Press `AC` and run `Rref(MatA) =`. Column 4 is $(-\\frac{1}{2}, -\\frac{11}{8}, -\\frac{1}{4})$ → set $d = 8$ for $(4, 11, 2, 8)$!',
        },
        keys: 'AC RREF MAT_A ) EXE',
        hint: { vi: 'Cột 4 chứa −11/8 → 4 : 11 : 2 : 8 (Đáp án A)', en: 'Col 4 contains −11/8 → 4 : 11 : 2 : 8 (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '-\\frac{11}{8}',
      },
    ],
  },

  'trick-135-vector-proj-decomp-oxyz': {
    statementLatex: {
      vi: 'Cho $\\vec{a} = (3; 4; 5)$ và $\\vec{b} = (1; 2; 2)$. Dùng lệnh `Proj(VctA, VctB)` trong VECTOR tính hình chiếu trực giao của $\\vec{a}$ lên $\\vec{b}$.',
      en: 'Given $\\vec{a} = (3, 4, 5)$ and $\\vec{b} = (1, 2, 2)$, compute orthogonal projection `Proj(VctA, VctB)` in VECTOR.',
    },
    options: ['\\left(\\frac{7}{3};\\; \\frac{14}{3};\\; \\frac{14}{3}\\right)', '(1; 2; 2)', '\\left(\\frac{10}{3};\\; \\frac{14}{3};\\; \\frac{11}{3}\\right)', '(2; 4; 4)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập VctA = (3, 4, 5) và VctB = (1, 2, 2)', en: 'Define VctA = (3, 4, 5) and VctB = (1, 2, 2)' },
        explanation: {
          vi: 'Mở `MENU → 5`, định nghĩa $VctA = (3,4,5)$ và $VctB = (1,2,2)$.',
          en: 'Open `MENU → 5`, define $VctA = (3,4,5)$ and $VctB = (1,2,2)$.',
        },
        keys: 'M_VECTOR 1 3 3 EXE 4 EXE 5 EXE VCT_DEF 2 3 1 EXE 2 EXE 2 EXE',
        hint: { vi: 'Đã lưu VctA và VctB', en: 'Saved VctA and VctB' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Gọi Proj(VctA, VctB) bằng OPTN → ▼ → 5', en: 'Invoke Proj(VctA, VctB) via OPTN → ▼ → 5' },
        explanation: {
          vi: 'Bấm `AC`, `OPTN → ▼ → 5` (`Proj(`), chèn `VctA`, phẩy, `VctB`, `)`, `=`. Máy xuất phân số chuẩn $(\\frac{7}{3}; \\frac{14}{3}; \\frac{14}{3})$.',
          en: 'Press `AC`, `OPTN → ▼ → 5` (`Proj(`), `VctA`, comma, `VctB`, `)`, `=`. Outputs $(\\frac{7}{3}, \\frac{14}{3}, \\frac{14}{3})$.',
        },
        keys: 'AC PROJ VCT_A COMMA VCT_B ) EXE',
        hint: { vi: 'Proj = (7/3; 14/3; 14/3) (Đáp án A)', en: 'Proj = (7/3, 14/3, 14/3) (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '\\frac{7}{3}',
      },
    ],
  },

  'trick-136-vector-angle-bisector-oxyz': {
    statementLatex: {
      vi: 'Tìm véc-tơ chỉ phương phân giác trong của $\\vec{a} = (3; 4; 0)$ và $\\vec{b} = (0; 0; 5)$ bằng `UnitV(VctA) + UnitV(VctB)` trong VECTOR.',
      en: 'Find the internal angle bisector of $\\vec{a} = (3, 4, 0)$ and $\\vec{b} = (0, 0, 5)$ using `UnitV(VctA) + UnitV(VctB)` in VECTOR.',
    },
    options: ['\\left(\\frac{3}{5};\\; \\frac{4}{5};\\; 1\\right)', '(3; 4; 5)', '(1; 1; 1)', '\\left(\\frac{3}{5};\\; \\frac{4}{5};\\; -1\\right)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập VctA = (3, 4, 0) và VctB = (0, 0, 5)', en: 'Define VctA = (3, 4, 0) and VctB = (0, 0, 5)' },
        explanation: {
          vi: 'Vào `MENU → 5`, nhập $VctA = (3,4,0)$ và $VctB = (0,0,5)$.',
          en: 'Open `MENU → 5`, define $VctA = (3,4,0)$ and $VctB = (0,0,5)$.',
        },
        keys: 'M_VECTOR 1 3 3 EXE 4 EXE 0 EXE VCT_DEF 2 3 0 EXE 0 EXE 5 EXE',
        hint: { vi: 'Đã lưu VctA, VctB', en: 'Saved VctA, VctB' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Tính UnitV(VctA) + UnitV(VctB)', en: 'Evaluate UnitV(VctA) + UnitV(VctB)' },
        explanation: {
          vi: 'Bấm `AC`, gọi `OPTN → ▼ → 4` (`UnitV(`) cho `VctA` cộng `UnitV(VctB)` rồi `=`. Thu ngay $(\\frac{3}{5}; \\frac{4}{5}; 1)$!',
          en: 'Press `AC`, compute `UnitV(VctA) + UnitV(VctB) =`. Immediately yields $(\\frac{3}{5}, \\frac{4}{5}, 1)$!',
        },
        keys: 'AC UNITV VCT_A ) + UNITV VCT_B ) EXE',
        hint: { vi: 'Phân giác: (3/5; 4/5; 1) (Đáp án A)', en: 'Bisector: (3/5, 4/5, 1) (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '\\frac{3}{5}',
      },
    ],
  },

  'trick-137-sheet-declining-loan-absref': {
    statementLatex: {
      vi: 'Vay $120$ triệu trả gốc cố định `E2 = 10` triệu/tháng, lãi `E1 = 0.01`/tháng trên dư nợ giảm dần. Lập 3 kỳ đầu bằng tham chiếu tuyệt đối `$E$2` trên SPREADSHEET để đọc dư nợ tháng 3 (`A3`).',
      en: 'Borrow $120$ with fixed principal `E2 = 10`/mo and rate `E1 = 0.01`. Build 3 months using `$E$2` in SPREADSHEET to read month-3 balance (`A3`).',
    },
    options: ['100', '110', '90', '120'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Xóa bảng, nhập gốc A1 = 120 và neo bước trả gốc E2 = 10', en: 'Clear sheet, enter A1 = 120 and anchor principal E2 = 10' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, bấm `OPTN → 3` xóa bảng, nhập `120 =` vào `A1`. Di chuyển sang `E2` (`►×4`) và nhập `10 =`.',
          en: 'Open `SPREADSHEET`, clear via `OPTN → 3`, enter `120 =` in `A1`. Move right 4 times to `E2` and enter `10 =`.',
        },
        keys: 'M_SHEET SH_CLR 120 EXE RIGHT RIGHT RIGHT RIGHT 10 EXE',
        hint: { vi: 'A1 = 120, E2 = 10', en: 'A1 = 120, E2 = 10' },
        verifyMode: 'SPREADSHEET',
      },
      {
        title: { vi: 'Fill Formula =A1−$E$2 cho dải A2:A3', en: 'Fill Formula =A1−$E$2 over A2:A3' },
        explanation: {
          vi: 'Bấm `OPTN → 1` (Fill Formula), nhập `=A1−$E$2` (gọi ký hiệu neo tuyệt đối bằng `OPTN → 4`), xuống `▼` nhập `A2:A3`, rồi `=`. Đọc `A3 = 100`!',
          en: 'Open `OPTN → 1`, enter `=A1−$E$2` (insert absolute anchor via `OPTN → 4`), `▼`, enter `A2:A3`, press `=`. Reads `A3 = 100`!',
        },
        keys: 'SH_FILLF EQ A 1 - SH_DOLLAR EV SH_DOLLAR 2 DOWN A 2 SH_COLON A 3 EXE',
        hint: { vi: 'A1=120, A2=110, A3=100 (Đáp án A)', en: 'A1=120, A2=110, A3=100 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'A3=100',
      },
    ],
  },

  'trick-138-sheet-bayes-multibranch': {
    statementLatex: {
      vi: 'Ba nhánh sản xuất có xác suất đồng thời $C_1 = 0.006, C_2 = 0.015, C_3 = 0.010$. Dùng `SUM(A1:A3)` trên SPREADSHEET tính xác suất toàn phần $P(B)$.',
      en: 'Three Bayes branches have joint probabilities $0.006, 0.015, 0.010$. Use `SUM(A1:A3)` in SPREADSHEET to compute total probability $P(B)$.',
    },
    options: ['0.031', '0.021', '0.035', '0.025'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập 3 nhánh vào A1..A3 và tính A4 = SUM(A1:A3)', en: 'Enter 3 branch joints in A1..A3 and set A4 = SUM(A1:A3)' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `0.006 =`, `0.015 =`, `0.01 =`. Tại `A4`, nhập `=SUM(A1:A3)` (`OPTN → 6` gọi `SUM(`, `OPTN → 5` gọi `:`) rồi `=`.',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, enter `0.006 =`, `0.015 =`, `0.01 =`. In `A4`, type `=SUM(A1:A3)` and press `=`.',
        },
        keys: 'M_SHEET SH_CLR 0.006 EXE 0.015 EXE 0.01 EXE EQ SH_SUM A 1 SH_COLON A 3 ) EXE',
        hint: { vi: 'A4 = P(B) = 0.031 (Đáp án A)', en: 'A4 = P(B) = 0.031 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'A4=0.031',
      },
    ],
  },

  'trick-139-dist-inv-normal-tail-bounds': {
    statementLatex: {
      vi: 'Điểm thi phân phối chuẩn $N(700, 80^2)$. Dùng DIST Inv Normal với `Tail: RIGHT` tìm ngưỡng Top $10\\%$ (`Area = 0.1`).',
      en: 'Exam scores follow $N(700, 80^2)$. Use DIST Inv Normal with `Tail: RIGHT` and `Area = 0.1` to find the Top $10\\%$ cutoff.',
    },
    options: ['802.52', '780.00', '597.48', '831.59'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở DIST → 3 (Inv Normal), chọn Tail: RIGHT và nhập (0.1, 80, 700)', en: 'Open DIST → 3 (Inv Normal), set Tail: RIGHT and enter (0.1, 80, 700)' },
        explanation: {
          vi: 'Bấm `MENU → 7 → 3`. Bấm `▲` lên hàng Tail, chọn `3` (RIGHT). Sau đó xóa & nhập từng ô: `Area = 0.1`, `σ = 80`, `μ = 700` kèm `=`.',
          en: 'Press `MENU → 7 → 3`. Press `▲` to Tail row, select `3` (RIGHT). Clear & enter `Area = 0.1`, `σ = 80`, `μ = 700`.',
        },
        keys: 'M_DIST 3 UP 3 AC 0.1 EXE AC 80 EXE AC 700 EXE',
        hint: { vi: 'Ngưỡng Top 10%: x ≈ 802.524 (Đáp án A)', en: 'Top 10% cutoff: x ≈ 802.524 (Option A)' },
        verifyMode: 'DIST',
        verifyOutputContains: '802.52',
      },
    ],
  },

  'trick-140-stat-predict-yhat-xhat': {
    statementLatex: {
      vi: 'Từ hồi quy tuyến tính STAT (`MENU → 6 → 2`, tắt Freq) trên bảng mặc định $(10;21)..(40;81)$, dùng màn hình `STAT Calc` (`AC → OPTN → ▼ → 5`) dự báo $\\hat{y}(50)$.',
      en: 'From STAT linear regression (`MENU → 6 → 2`, Freq OFF) on $(10,21)..(40,81)$, enter `STAT Calc` (`AC → OPTN → ▼ → 5`) to predict $\\hat{y}(50)$.',
    },
    options: ['100.0', '95.0', '105.0', '90.0'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT → 2, tắt Freq và chuyển sang STAT Calc bằng AC', en: 'Open STAT → 2, toggle Freq OFF and enter STAT Calc via AC' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 2`, tắt Freq (`OPTN → 4`), bấm `AC` vào màn hình `STAT Calc` (giữ nguyên toàn bộ dữ liệu).',
          en: 'Press `MENU → 6 → 2`, toggle Freq OFF (`OPTN → 4`), press `AC` to enter `STAT Calc`.',
        },
        keys: 'M_STAT 2 ST_FREQ AC',
        hint: { vi: 'Đã vào STAT Calc với mô hình hồi quy y = a + bx', en: 'In STAT Calc with fitted linear model' },
        verifyMode: 'STAT',
      },
      {
        title: { vi: 'Gọi ŷ(50) bằng OPTN → ▼ → 5', en: 'Evaluate ŷ(50) via OPTN → ▼ → 5' },
        explanation: {
          vi: 'Bấm `OPTN → ▼ → 5` (`ŷ(`), nhập `50 ) =`. Đọc dự báo chính xác $\\hat{y}(50) = 100$.',
          en: 'Press `OPTN → ▼ → 5` (`ŷ(`), type `50 ) =`. Predicts exact $\\hat{y}(50) = 100$.',
        },
        keys: 'ST_YHAT 50 ) EXE',
        hint: { vi: 'ŷ(50) = 100 (Đáp án A)', en: 'ŷ(50) = 100 (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: '100',
      },
    ],
  },

  'trick-141-stat-tukey-outlier-freq': {
    statementLatex: {
      vi: 'Cho mẫu 4 giá trị $12, 14, 16, 35$ (có nghi vấn ngoại lệ $35$). Dùng STAT 1-Var tắt Freq (`OPTN → 4`) tính trung bình và tứ phân vị $Q_1, Q_3$.',
      en: 'For sample $12, 14, 16, 35$ (suspected outlier $35$), use 1-Var STAT with Freq OFF (`OPTN → 4`) to inspect mean and quartiles.',
    },
    options: ['\\bar{x} = 19.25', '\\bar{x} = 15.00', '\\bar{x} = 21.50', '\\bar{x} = 17.50'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT → 1, tắt Freq, nhập 12, 14, 16, 35 và tính', en: 'Open STAT → 1, disable Freq, enter 12, 14, 16, 35 and compute' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 1`, bấm `OPTN → 4` tắt Freq, nhập `12 = 14 = 16 = 35 =`, rồi `OPTN → 2`.',
          en: 'Press `MENU → 6 → 1`, toggle Freq OFF (`OPTN → 4`), enter `12 = 14 = 16 = 35 =`, then `OPTN → 2`.',
        },
        keys: 'M_STAT 1 ST_FREQ 12 EXE 14 EXE 16 EXE 35 EXE ST_CALC',
        hint: { vi: 'n = 4, x̄ = 19.25 (Đáp án A)', en: 'n = 4, x̄ = 19.25 (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: 'n=4 mean=19.25',
      },
    ],
  },

  'trick-142-cmplx-rotation-homothety-sto': {
    statementLatex: {
      vi: 'Quay điểm $B(3+2i)$ quanh tâm $A(1+i)$ góc $90^\\circ$ và vị tự tỉ số $k = 2$: tính $z\' = A + (B - A)\\cdot(2\\angle 90^\\circ)$ trong CMPLX (DEG).',
      en: 'Rotate $B(3+2i)$ about $A(1+i)$ by $90^\\circ$ and scale by $k = 2$: evaluate $A + (B-A)(2\\angle 90^\\circ)$ in CMPLX (DEG).',
    },
    options: ['-1 + 5i', '5 - i', '-1 - 5i', '3 + 5i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Đổi DEG, mở CMPLX, lưu A = 1 + i và B = 3 + 2i', en: 'Set DEG, open CMPLX, store A = 1 + i and B = 3 + 2i' },
        explanation: {
          vi: 'Bấm `DEG`, mở `MENU → 2`, nhập `1+i = STO A`, sau đó nhập `3+2i = STO B`.',
          en: 'Set `DEG`, open `MENU → 2`, store `1+i → A` and `3+2i → B`.',
        },
        keys: 'DEG M_CMPLX 1 + I EXE STO_A 3 + 2 I EXE STO_B',
        hint: { vi: 'A = 1 + i, B = 3 + 2i', en: 'A = 1 + i, B = 3 + 2i' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '3 + 2i',
      },
      {
        title: { vi: 'Tính A + (B − A) × (2∠90°)', en: 'Compute A + (B − A) × (2∠90°)' },
        explanation: {
          vi: 'Bấm `AC`, nhập `A + (B − A) × 2 ∠ 90 =`. Ảnh điểm chính xác là $-1 + 5i$!',
          en: 'Press `AC`, enter `A + (B − A) × 2 ∠ 90 =`. Image point is exact $-1 + 5i$!',
        },
        keys: 'AC A + ( B - A ) * 2 ANG 90 EXE',
        hint: { vi: 'z\' = −1 + 5i (Đáp án A)', en: 'z\' = −1 + 5i (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '-1 + 5i',
      },
    ],
  },

  'trick-143-verify-chained-tf-2025': {
    statementLatex: {
      vi: 'Dùng VERIFY 2 dấu so sánh (`OPTN → 7`) kiểm tra nhanh chặn khoảng $1.5 < \\ln(5) < 1.7$ cho câu Đúng/Sai THPT 2025+.',
      en: 'Use chained VERIFY (`OPTN → 7`) to test the double inequality $1.5 < \\ln(5) < 1.7$.',
    },
    options: ['\\text{TRUE } (1.5 < \\ln 5 < 1.7)', '\\text{FALSE}', '\\ln 5 < 1.5', '\\ln 5 > 1.7'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở VERIFY, nhập 1.5 < ln(5) < 1.7 và bấm =', en: 'Open VERIFY, enter 1.5 < ln(5) < 1.7 and press =' },
        explanation: {
          vi: 'Bấm `MENU → sin` vào VERIFY, `AC` xóa, nhập `1.5`, chọn `<` (`OPTN → 4`), nhập `ln(5)`, bật vế thứ 3 bằng `OPTN → 7`, nhập `1.7`, nhấn `=`.',
          en: 'Open `MENU → sin`, press `AC`, enter `1.5`, pick `<` (`OPTN → 4`), type `ln(5)`, press `OPTN → 7` for 3rd term, type `1.7`, press `=`.',
        },
        keys: 'M_VERIFY AC 1.5 OPTN 4 LN 5 ) OPTN 7 1.7 EXE',
        hint: { vi: 'Kết luận LCD: TRUE (ln 5 ≈ 1.6094, Đáp án A)', en: 'LCD Verdict: TRUE (ln 5 ≈ 1.6094, Option A)' },
        verifyMode: 'VERIFY',
        verifyOutputContains: 'TRUE',
      },
    ],
  },

  'trick-144-table-live-edit-x': {
    statementLatex: {
      vi: 'Cho $f(x) = x^3 - 2x - 5$ có nghiệm trong $(2; 3)$. Quét TABLE trên $[2; 3]$ rồi sửa nóng dòng đầu thành `x = 2.09455` ngay trong TABLE VIEW để tinh chỉnh nghiệm.',
      en: 'Scan $f(x) = x^3 - 2x - 5$ on $[2, 3]$ in TABLE, then live-edit row 1 to `x = 2.09455` directly in TABLE VIEW.',
    },
    options: ['x \\approx 2.0946', 'x \\approx 2.2500', 'x \\approx 2.5000', 'x \\approx 2.7500'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Quét f(x) = x³ − 2x − 5 trên [2; 3] bước 0.5', en: 'Scan f(x) = x³ − 2x − 5 on [2, 3] step 0.5' },
        explanation: {
          vi: 'Vào `TABLE`, nhập $X^3 - 2X - 5$, quét `2..3` bước `0.5`. Máy phát hiện 1 lần đổi dấu trong `(2; 2.5)`.',
          en: 'Open `TABLE`, enter $X^3 - 2X - 5$, scan `2..3` step `0.5`. Detects 1 sign change in `(2, 2.5)`.',
        },
        keys: 'M_TABLE X CUBE - 2 X - 5 EXE EXE 2 EXE 3 EXE 0.5 EXE',
        hint: { vi: 'Phát hiện 1 nghiệm đổi dấu trên [2; 3]', en: '1 sign-change root detected on [2, 3]' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'SIGNS:1',
      },
      {
        title: { vi: 'Sửa nóng x = 2.09455 ngay trong TABLE VIEW', en: 'Live-edit x = 2.09455 directly in TABLE VIEW' },
        explanation: {
          vi: 'Đang đứng ở dòng 1 trong `TABLE VIEW`, gõ thẳng `2.09455 =`. Giá trị $f(x)$ cập nhật tức thì về sát $0$!',
          en: 'Standing on row 1 in `TABLE VIEW`, type `2.09455 =`. $f(x)$ updates immediately to nearly $0$!',
        },
        keys: '2.09455 EXE',
        hint: { vi: 'f(2.09455) ≈ −0.000017 → x ≈ 2.0946 (Đáp án A)', en: 'f(2.09455) ≈ −0.000017 → x ≈ 2.0946 (Option A)' },
        verifyMode: 'TABLE',
        verifyOutputContains: 'MAX:16',
      },
    ],
  },

  'trick-145-ct2018-linear-programming': {
    statementLatex: {
      vi: 'Tối đa hóa hàm mục tiêu quy hoạch tuyến tính $F(x, y) = 3x + 5y$ tại các đỉnh miền nghiệm $(0; 4)$ và $(2; 3)$ bằng CALC 2 biến liên tiếp.',
      en: 'Maximize linear objective $F(x, y) = 3x + 5y$ over feasible vertices $(0, 4)$ and $(2, 3)$ via chained 2-variable CALC.',
    },
    options: ['F_{\\max} = 21', 'F_{\\max} = 20', 'F_{\\max} = 18', 'F_{\\max} = 25'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập 3X + 5Y và bấm CALC tại (0; 4) rồi (2; 3)', en: 'Enter 3X + 5Y and chain CALC at (0, 4) then (2, 3)' },
        explanation: {
          vi: 'Vào `COMP`, nhập `3X + 5Y`. Bấm `CALC 0 = 4 =` được $20$; bấm tiếp `= 2 = 3 =` được $21$ → đạt Max $21$ tại $(2; 3)$!',
          en: 'In `COMP`, type `3X + 5Y`. Press `CALC 0 = 4 =` ($20$), then `= 2 = 3 =` ($21$) → Max is $21$ at $(2, 3)$!',
        },
        keys: 'M_COMP AC 3 X + 5 Y CALC 0 EXE 4 EXE EXE 2 EXE 3 EXE',
        hint: { vi: 'F(0,4)=20, F(2,3)=21 → F_max = 21 (Đáp án A)', en: 'F(0,4)=20, F(2,3)=21 → F_max = 21 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '21',
      },
    ],
  },

  'trick-146-ct2018-logistic-growth': {
    statementLatex: {
      vi: 'Quần thể tăng trưởng Logistic $P(t) = \\frac{1000}{1 + 9e^{-0.5t}}$. Dùng SOLVE tìm thời điểm $t$ để quần thể đạt ngưỡng $800$.',
      en: 'A logistic population follows $P(t) = \\frac{1000}{1 + 9e^{-0.5t}}$. Use SOLVE to find $t$ when $P(t) = 800$.',
    },
    options: ['t \\approx 7.17', 't \\approx 4.39', 't \\approx 10.00', 't \\approx 5.50'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập PT Logistic = 800 và giải SOLVE tại x₀ = 5', en: 'Enter Logistic = 800 and run SOLVE from x₀ = 5' },
        explanation: {
          vi: 'Vào `COMP`, nhập $\\frac{1000}{1 + 9e^{-0.5X}} = 800$, bấm `SHIFT + CALC`, đoán `5 =`.',
          en: 'In `COMP`, enter $\\frac{1000}{1 + 9e^{-0.5X}} = 800$, press `SHIFT + CALC`, guess `5 =`.',
        },
        keys: 'M_COMP AC FRAC 1000 RIGHT 1 + 9 EXPE -0.5 X RIGHT RIGHT EQ 800 SOLVE 5 EXE',
        hint: { vi: 't ≈ 7.1670 (Đáp án A)', en: 't ≈ 7.1670 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '7.167',
      },
    ],
  },

  'trick-147-prod-telescoping-birthday': {
    statementLatex: {
      vi: 'Tính tích rút gọn hữu hạn $P = \\prod_{k=2}^{10} \\left(1 - \\frac{1}{k^2}\\right)$ bằng lệnh `prod(` (`OPTN → 3 → 5`) trong 1 dòng.',
      en: 'Evaluate the telescoping finite product $P = \\prod_{k=2}^{10} (1 - 1/k^2)$ via `prod(` (`OPTN → 3 → 5`).',
    },
    options: ['\\frac{11}{20}', '\\frac{9}{20}', '\\frac{11}{10}', '\\frac{1}{2}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Gọi prod( qua OPTN → 3 → 5 và tính tích từ 2 đến 10', en: 'Invoke prod( via OPTN → 3 → 5 from 2 to 10' },
        explanation: {
          vi: 'Vào `COMP`, bấm `OPTN → 3 → 5` (`prod(`), nhập $1 - \\frac{1}{X^2}$, mũi tên phải, nhập cận `2` và `10`, nhấn `=`.',
          en: 'In `COMP`, press `OPTN → 3 → 5` (`prod(`), enter $1 - \\frac{1}{X^2}$ from `2` to `10`, press `=`.',
        },
        keys: 'M_COMP AC PROD 1 - FRAC 1 RIGHT X SQR RIGHT RIGHT 2 RIGHT 10 RIGHT EXE',
        hint: { vi: 'P = 11/20 = 0.55 (Đáp án A)', en: 'P = 11/20 = 0.55 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '\\frac{11}{20}',
      },
    ],
  },

  'trick-148-rref-infinite-nullspace': {
    statementLatex: {
      vi: 'Giải hệ vô số nghiệm $x+2y-z=1,\\; 2x+4y-z=3,\\; x+2y+z=3$ bằng `Rref(MatA)` ($3\\times 4$) trong MATRIX để đọc biến tự do $y = t$.',
      en: 'Solve the underdetermined system $x+2y-z=1, 2x+4y-z=3, x+2y+z=3$ via $3\\times 4$ `Rref(MatA)` in MATRIX.',
    },
    options: ['(2 - 2t,\\; t,\\; 1)', '(2 + 2t,\\; t,\\; 1)', '(1 - 2t,\\; t,\\; 2)', '(2 - t,\\; t,\\; 1)'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA 3×4 và bấm Rref(MatA)', en: 'Enter 3×4 MatA and run Rref(MatA)' },
        explanation: {
          vi: 'Mở `MENU → 4 → 1 → 3 → 4`, nhập `(1,2,-1,1)`, `(2,4,-1,3)`, `(1,2,1,3)`, rồi `AC`, `Rref(MatA) =`. Hàng cuối toàn 0 → $x = 2 - 2t, z = 1$!',
          en: 'Open `MENU → 4 → 1 → 3 → 4`, enter `(1,2,-1,1)`, `(2,4,-1,3)`, `(1,2,1,3)`, then `AC`, `Rref(MatA) =`. Yields $x = 2 - 2t, z = 1$!',
        },
        keys: 'M_MATRIX 1 3 4 1 EXE 2 EXE -1 EXE 1 EXE 2 EXE 4 EXE -1 EXE 3 EXE 1 EXE 2 EXE 1 EXE 3 EXE AC RREF MAT_A ) EXE',
        hint: { vi: 'Rref: [1,2,0,2; 0,0,1,1; 0,0,0,0] (Đáp án A)', en: 'Rref: [1,2,0,2; 0,0,1,1; 0,0,0,0] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '1 & 2 & 0 & 2',
      },
    ],
  },

  'trick-149-matrix-normal-eq-poly': {
    statementLatex: {
      vi: 'Kiểm chứng Định lý Cayley–Hamilton cho $A = \\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}$: tính đa thức ma trận $A^2 - 5A + 6I_2$ trong 1 dòng MATRIX bằng `Identity(2)`.',
      en: 'Verify Cayley–Hamilton for $A = \\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}$ by computing $A^2 - 5A + 6I_2$ with `Identity(2)` in MATRIX.',
    },
    options: ['\\begin{pmatrix} 0 & 0 \\\\ 0 & 0 \\end{pmatrix}', '\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}', '\\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}', '\\begin{pmatrix} 6 & 0 \\\\ 0 & 6 \\end{pmatrix}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập MatA = [[2,1],[0,3]] và tính MatA² − 5MatA + 6Identity(2)', en: 'Enter MatA = [[2,1],[0,3]] and evaluate MatA² − 5MatA + 6Identity(2)' },
        explanation: {
          vi: 'Vào `MENU → 4`, nhập `MatA = [[2,1],[0,3]]`, bấm `AC`, nhập `MatA² − 5MatA + 6Identity(2) =` (`Identity(` ở `OPTN → ▼ → 4`). Ra ma trận $0$!',
          en: 'Open `MENU → 4`, enter `MatA = [[2,1],[0,3]]`, press `AC`, compute `MatA² − 5MatA + 6Identity(2) =`. Zero matrix!',
        },
        keys: 'M_MATRIX 1 2 2 2 EXE 1 EXE 0 EXE 3 EXE AC MAT_A SQR - 5 * MAT_A + 6 * IDENT 2 ) EXE',
        hint: { vi: 'Kết quả = [[0, 0], [0, 0]] (Đáp án A)', en: 'Result = [[0, 0], [0, 0]] (Option A)' },
        verifyMode: 'MATRIX',
        verifyOutputContains: '0 & 0',
      },
    ],
  },

  'trick-150-vector-statics-moment-axis': {
    statementLatex: {
      vi: 'Cơ học 3D: Lực $\\vec{F}=(10;20;-10)$, cánh tay đòn $\\vec{r}=(0;2;1)$, trục $\\vec{u}=(2;1;-2)$. Tính mô-men quanh trục $M_u = (\\vec{r}\\times\\vec{F})\\cdot\\operatorname{UnitV}(\\vec{u})$ trong VECTOR.',
      en: '3D Statics: Force $\\vec{F}=(10,20,-10)$, arm $\\vec{r}=(0,2,1)$, axis $\\vec{u}=(2,1,-2)$. Compute moment $M_u = (\\vec{r}\\times\\vec{F})\\cdot\\operatorname{UnitV}(\\vec{u})$.',
    },
    options: ['-10', '10', '-30', '20'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Định nghĩa VctA = F, VctB = u, VctC = r trong VECTOR', en: 'Define VctA = F, VctB = u, VctC = r in VECTOR' },
        explanation: {
          vi: 'Mở `MENU → 5`, nhập `VctA=(10,20,-10)`, `VctB=(2,1,-2)`, `VctC=(0,2,1)`.',
          en: 'Open `MENU → 5`, define `VctA=(10,20,-10)`, `VctB=(2,1,-2)`, `VctC=(0,2,1)`.',
        },
        keys: 'M_VECTOR 1 3 10 EXE 20 EXE -10 EXE VCT_DEF 2 3 2 EXE 1 EXE -2 EXE VCT_DEF 3 3 0 EXE 2 EXE 1 EXE',
        hint: { vi: 'Đã lưu 3 véc-tơ cơ học F, u, r', en: 'Saved all 3 statics vectors F, u, r' },
        verifyMode: 'VECTOR',
      },
      {
        title: { vi: 'Bấm 1 dòng (VctC × VctA) · UnitV(VctB) = −10', en: 'Evaluate (VctC × VctA) · UnitV(VctB) = −10' },
        explanation: {
          vi: 'Bấm `AC`, tính `(VctC × VctA) · UnitV(VctB) = -10` N·m!',
          en: 'Press `AC` and compute `(VctC × VctA) · UnitV(VctB) = -10` N·m!',
        },
        keys: 'AC ( VCT_C * VCT_A ) VDOT UNITV VCT_B ) EXE',
        hint: { vi: 'M_u = −10 (Đáp án A)', en: 'M_u = −10 (Option A)' },
        verifyMode: 'VECTOR',
        verifyOutputContains: '-10',
      },
    ],
  },

  'trick-151-sheet-markov-stationary': {
    statementLatex: {
      vi: 'Chuỗi Markov 2 trạng thái với $p_{k+1} = 0.8 p_k + 0.3(1 - p_k) = 0.5 p_k + 0.3$, xuất phát $p_1 = 1$. Lặp 10 bước trên SPREADSHEET xem $p_{10}$ hội tụ sát phân phối dừng $0.6$.',
      en: 'For a 2-state Markov chain $p_{k+1} = 0.5 p_k + 0.3$ starting at $p_1 = 1$, iterate 10 steps in SPREADSHEET toward stationary $\\pi_1 = 0.6$.',
    },
    options: ['0.6', '0.5', '0.4', '0.8'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập A1 = 1 và Fill Formula =0.5*A1+0.3 cho A2:A10', en: 'Set A1 = 1 and Fill Formula =0.5*A1+0.3 into A2:A10' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `1 =` ở `A1`, mở `OPTN → 1`, nhập `=0.5*A1+0.3`, xuống `▼` nhập `A2:A10`, nhấn `=`.',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, enter `1 =` in `A1`, open `OPTN → 1`, type `=0.5*A1+0.3`, `▼`, `A2:A10`, `=`.',
        },
        keys: 'M_SHEET SH_CLR 1 EXE SH_FILLF EQ 0.5 * A 1 + 0.3 DOWN A 2 SH_COLON A 10 EXE',
        hint: { vi: 'A10 ≈ 0.60078 → phân phối dừng π₁ = 0.6 (Đáp án A)', en: 'A10 ≈ 0.60078 → stationary π₁ = 0.6 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'A10=0.600',
      },
    ],
  },

  'trick-152-sheet-rk2-heun-ode': {
    statementLatex: {
      vi: 'Giải PTVP $y\' = y, y(0) = 1$ bằng RK2 (Heun) bước $h = 0.1$ ($y_{n+1} = (1 + h + \\frac{h^2}{2}) y_n$) neo `$E$1 = 0.1` trên SPREADSHEET tìm $y(0.2)$ ở `A3`.',
      en: 'Solve $y\' = y, y(0) = 1$ by RK2 (Heun) with anchored step `$E$1 = 0.1` in SPREADSHEET ($y_{n+1} = (1 + h + 0.5h^2) y_n$) for $y(0.2)$ at `A3`.',
    },
    options: ['1.2210', '1.2100', '1.2000', '1.2500'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập A1 = 1, neo E1 = 0.1 và Fill Formula RK2 vào A2:A3', en: 'Set A1 = 1, anchor E1 = 0.1 and Fill RK2 formula into A2:A3' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `1 =` vào `A1`, sang phải 4 lần lên `E1` nhập `0.1 =`, rồi Fill Formula `=(1+$E$1+0.5*$E$1^2)*A1` vào `A2:A3`.',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, enter `1` in `A1`, move to `E1` and enter `0.1`, then Fill Formula `=(1+$E$1+0.5*$E$1^2)*A1` into `A2:A3`.',
        },
        keys: 'M_SHEET SH_CLR 1 EXE UP RIGHT RIGHT RIGHT RIGHT 0.1 EXE SH_FILLF EQ ( 1 + SH_DOLLAR EV SH_DOLLAR 1 + 0.5 * SH_DOLLAR EV SH_DOLLAR 1 SQR ) * A 1 DOWN A 2 SH_COLON A 3 EXE',
        hint: { vi: 'A3 = 1.221025 (sát e^0.2 ≈ 1.2214, Đáp án A)', en: 'A3 = 1.221025 (close to e^0.2 ≈ 1.2214, Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'A3=1.2210',
      },
    ],
  },

  'trick-153-sheet-secant-2step': {
    statementLatex: {
      vi: 'Lặp Dây cung (Secant) cho $f(x) = x^2 - 2$ bắt đầu từ `A1 = 1`, `A2 = 2` bằng công thức 2 bước `=(A1*A2+2)/(A1+A2)` trên SPREADSHEET tìm `A5`.',
      en: 'Run 2-step Secant iteration for $f(x) = x^2 - 2$ from `A1 = 1`, `A2 = 2` using `=(A1*A2+2)/(A1+A2)` in SPREADSHEET to read `A5`.',
    },
    options: ['1.4142', '1.4000', '1.3333', '1.5000'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Nhập A1=1, A2=2 và Fill Formula dây cung vào A3:A5', en: 'Enter A1=1, A2=2 and Fill Secant formula into A3:A5' },
        explanation: {
          vi: 'Mở `SPREADSHEET`, xóa `OPTN → 3`, nhập `1 = 2 =`, mở `OPTN → 1`, nhập `=(A1*A2+2)/(A1+A2)`, xuống `▼` nhập `A3:A5`, bấm `=`.',
          en: 'Open `SPREADSHEET`, clear `OPTN → 3`, enter `1 = 2 =`, open `OPTN → 1`, type `=(A1*A2+2)/(A1+A2)`, `▼`, `A3:A5`, press `=`.',
        },
        keys: 'M_SHEET SH_CLR 1 EXE 2 EXE SH_FILLF EQ ( A 1 * A 2 + 2 ) / ( A 1 + A 2 ) DOWN A 3 SH_COLON A 5 EXE',
        hint: { vi: 'A5 ≈ 1.414286 → √2 (Đáp án A)', en: 'A5 ≈ 1.414286 → √2 (Option A)' },
        verifyMode: 'SPREADSHEET',
        verifyOutputContains: 'A5=1.414',
      },
    ],
  },

  'trick-154-dist-student-t-inv-tail': {
    statementLatex: {
      vi: 'Tra phân vị Student $t_{0.025, 15}$ cho khoảng tin cậy $95\\%$ mẫu nhỏ ($\\text{df} = 15$) bằng DIST Trang 3 `Student-t Inv` (`Tail: CENTER`, `Area = 0.95`).',
      en: 'Look up Student $t_{0.025, 15}$ for a $95\\%$ CI ($\\text{df}=15$) via DIST Page 3 `Student-t Inv` (`Tail: CENTER`, `Area = 0.95`).',
    },
    options: ['2.131', '1.960', '1.753', '2.602'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở DIST Trang 3 → Student-t Inv, chọn Tail: CENTER, Area=0.95, df=15', en: 'Open DIST Page 3 → Student-t Inv, Tail: CENTER, Area=0.95, df=15' },
        explanation: {
          vi: 'Bấm `MENU → 7 → ▼ → ▼ → 1`. Bấm `▲` lên Tail chọn `2` (CENTER), xóa và nhập `Area = 0.95 =`, `df = 15 =`.',
          en: 'Press `MENU → 7 → ▼ → ▼ → 1`. Press `▲` to Tail, choose `2` (CENTER), clear and enter `Area = 0.95 =`, `df = 15 =`.',
        },
        keys: 'M_DIST DOWN DOWN 1 UP 2 AC 0.95 EXE AC 15 EXE',
        hint: { vi: 't = ±2.13145 (Đáp án A)', en: 't = ±2.13145 (Option A)' },
        verifyMode: 'DIST',
        verifyOutputContains: '2.1314',
      },
    ],
  },

  'trick-155-stat-nonlinear-model-select': {
    statementLatex: {
      vi: 'Chạy hồi quy hàm lũy thừa $y = a\\cdot x^b$ trong STAT (`MENU → 6 → 8`, tắt Freq) trên dữ liệu $(1;2), (2;8), (3;18), (4;32)$ và gọi hệ số tương quan `regR` trong STAT Calc.',
      en: 'Fit power regression $y = a\\cdot x^b$ in STAT (`MENU → 6 → 8`, Freq OFF) on $(1,2),(2,8),(3,18),(4,32)$ and read `regR` in STAT Calc.',
    },
    options: ['r = 1', 'r = 0.95', 'r = 0.80', 'r = 0.50'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở STAT → 8 (a·x^b), tắt Freq, nhập 4 điểm (1,2)..(4,32)', en: 'Open STAT → 8 (a·x^b), disable Freq, enter (1,2)..(4,32)' },
        explanation: {
          vi: 'Bấm `MENU → 6 → 8`, tắt Freq (`OPTN → 4`), nhập cột X `1=2=3=4=`, sang cột Y (`►`, `▲`×4) nhập `2=8=18=32=`.',
          en: 'Press `MENU → 6 → 8`, toggle Freq OFF, enter X `1=2=3=4=`, move to Y (`►`, `▲`×4), enter `2=8=18=32=`.',
        },
        keys: 'M_STAT 8 ST_FREQ 1 EXE 2 EXE 3 EXE 4 EXE RIGHT UP UP UP UP 2 EXE 8 EXE 18 EXE 32 EXE',
        hint: { vi: 'Đã nhập bảng dữ liệu y = 2x²', en: 'Data table y = 2x² entered' },
        verifyMode: 'STAT',
      },
      {
        title: { vi: 'Vào STAT Calc đọc regR = 1 tuyệt đối', en: 'Open STAT Calc and read exact regR = 1' },
        explanation: {
          vi: 'Bấm `AC` sang `STAT Calc`, bấm `OPTN → ▼ → 9` (`regR`) rồi `=`. Hệ số tương quan $r = 1$ khớp tuyệt đối mô hình lũy thừa!',
          en: 'Press `AC` for `STAT Calc`, press `OPTN → ▼ → 9` (`regR`), and `=`. Correlation $r = 1$ proves perfect power fit!',
        },
        keys: 'AC ST_REGR EXE',
        hint: { vi: 'regR = 1 (Đáp án A)', en: 'regR = 1 (Option A)' },
        verifyMode: 'STAT',
        verifyOutputContains: '1',
      },
    ],
  },

  'trick-156-cmplx-nth-roots-polar': {
    statementLatex: {
      vi: 'Tìm 3 căn bậc 3 của $8i$ ($2\\angle 30^\\circ$, xoay dây chuyền $+120^\\circ$): nhập `2∠30° =`, sau đó nhân dây chuyền `Ans × (1∠120°) =` trong CMPLX (DEG).',
      en: 'Find cube roots of $8i$ starting at $2\\angle 30^\\circ$ and chaining `Ans × (1∠120°)` in CMPLX (DEG).',
    },
    options: ['-\\sqrt{3} + i', '\\sqrt{3} - i', '2i', '-2'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Đổi DEG, tính căn 1 (2∠30°) rồi xoay 120° sang căn 2', en: 'Set DEG, evaluate root 1 (2∠30°) then rotate 120° to root 2' },
        explanation: {
          vi: 'Bấm `DEG`, mở `CMPLX`, bấm `2 ∠ 30 =` (được $\\sqrt{3}+i$), sau đó bấm `Ans × (1 ∠ 120) =` thu ngay căn thứ hai $-\\sqrt{3} + i$!',
          en: 'Set `DEG`, open `CMPLX`, compute `2 ∠ 30 =` ($\\sqrt{3}+i$), then `Ans × (1 ∠ 120) =` for root 2: $-\\sqrt{3}+i$!',
        },
        keys: 'DEG M_CMPLX 2 ANG 30 EXE ANS * ( 1 ANG 120 ) EXE',
        hint: { vi: 'Căn bậc 3 thứ hai: −√3 + i (Đáp án A)', en: 'Second cube root: −√3 + i (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '-\\sqrt{3} + i',
      },
    ],
  },

  'trick-157-cmplx-parallel-impedance-pf': {
    statementLatex: {
      vi: 'Hai nhánh tổng trở $Z_1 = 6 + 8i$ và $Z_2 = 10 - 10i$ mắc song song, nối tiếp với $R = 4$. Lưu `STO A, B` rồi tính $Z_{\\text{td}} = (A^{-1} + B^{-1})^{-1} + 4$ trong CMPLX.',
      en: 'Two parallel impedances $Z_1 = 6 + 8i$ and $Z_2 = 10 - 10i$ in series with $R = 4$. Store into A, B and compute $(A^{-1}+B^{-1})^{-1}+4$.',
    },
    options: ['12.46 + 2.31i', '16.00 - 2.00i', '8.46 + 2.31i', '10.00 + 4.00i'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Lưu Z₁ = 6+8i → A và Z₂ = 10−10i → B trong CMPLX', en: 'Store Z₁ = 6+8i → A and Z₂ = 10−10i → B in CMPLX' },
        explanation: {
          vi: 'Mở `MENU → 2`, nhập `6+8i = STO A`, sau đó `10−10i = STO B`.',
          en: 'Open `MENU → 2`, store `6+8i → A` and `10−10i → B`.',
        },
        keys: 'M_CMPLX 6 + 8 I EXE STO_A 10 - 10 I EXE STO_B',
        hint: { vi: 'A = 6+8i, B = 10−10i', en: 'A = 6+8i, B = 10−10i' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '10 - 10i',
      },
      {
        title: { vi: 'Tính (A⁻¹ + B⁻¹)⁻¹ + 4', en: 'Evaluate (A⁻¹ + B⁻¹)⁻¹ + 4' },
        explanation: {
          vi: 'Bấm `AC`, nhập `(A⁻¹ + B⁻¹)⁻¹ + 4 =`. Tổng trở tương đương là $12.4615 + 2.3077i\\,\\Omega$!',
          en: 'Press `AC` and compute `(A⁻¹ + B⁻¹)⁻¹ + 4 =`. Equivalent impedance is $12.4615 + 2.3077i\\,\\Omega$!',
        },
        keys: 'AC ( A INV + B INV ) INV + 4 EXE',
        hint: { vi: 'Z_td ≈ 12.4615 + 2.3077i (Đáp án A)', en: 'Z_eq ≈ 12.4615 + 2.3077i (Option A)' },
        verifyMode: 'CMPLX',
        verifyOutputContains: '12.461',
      },
    ],
  },

  'trick-158-basen-ipv4-subnet-mixed': {
    statementLatex: {
      vi: 'Tính octet Network ID của IPv4 `195` với subnet mask `/27` (`11100000₂`) bằng tiền tố hỗn hợp `d195 AND b11100000` trong BASE-N.',
      en: 'Compute the IPv4 Network ID octet for `195` with `/27` mask (`11100000₂`) using mixed-prefix `d195 AND b11100000` in BASE-N.',
    },
    options: ['192', '224', '195', '128'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Vào BASE-N tính d195 AND b11100000', en: 'In BASE-N compute d195 AND b11100000' },
        explanation: {
          vi: 'Bấm `MENU → 3`, chèn tiền tố `d` (`OPTN → ▼ → 1`), gõ `195`, bấm `OPTN → 1` (`AND`), chèn tiền tố `b` (`OPTN → ▼ → 3`), gõ `11100000`, rồi `=`.',
          en: 'Open `MENU → 3`, insert `d` (`OPTN → ▼ → 1`), type `195`, `OPTN → 1` (`AND`), insert `b` (`OPTN → ▼ → 3`), type `11100000`, press `=`.',
        },
        keys: 'M_BASEN PRE_D 195 BAND PRE_B 11100000 EXE',
        hint: { vi: 'Network ID = 192 (HEX: C0, Đáp án A)', en: 'Network ID = 192 (HEX: C0, Option A)' },
        verifyMode: 'BASE_N',
        verifyOutputContains: '192 C0',
      },
    ],
  },

  'trick-159-basen-bitmask-xnor-neg': {
    statementLatex: {
      vi: 'Trích bit 1 thấp nhất (lowbit) của số nhị phân `10110100₂` bằng thủ thuật kinh điển `x AND NEG x` trong BASE-N.',
      en: 'Isolate the lowest set bit (lowbit) of `10110100₂` using `x AND NEG x` in BASE-N.',
    },
    options: ['100_2\\; (4_{10})', '10_2\\; (2_{10})', '1000_2\\; (8_{10})', '1_2\\; (1_{10})'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Mở BASE-N → BIN và tính 10110100 AND NEG 10110100', en: 'Open BASE-N → BIN and compute 10110100 AND NEG 10110100' },
        explanation: {
          vi: 'Bấm `MENU → 3`, bấm `logₐ` chọn hệ BIN, nhập `10110100`, `OPTN → 1` (`AND`), `OPTN → 6` (`NEG`), `10110100`, rồi `=`.',
          en: 'Press `MENU → 3`, `logₐ` (BIN), type `10110100`, `OPTN → 1` (`AND`), `OPTN → 6` (`NEG`), `10110100`, and `=`.',
        },
        keys: 'M_BASEN B_BIN 10110100 BAND BNEG 10110100 EXE',
        hint: { vi: 'BIN: 100 · DEC: 4 (Đáp án A)', en: 'BIN: 100 · DEC: 4 (Option A)' },
        verifyMode: 'BASE_N',
        verifyOutputContains: '4 4 100',
      },
    ],
  },

  'trick-160-uni-singular-tanh-sinh': {
    statementLatex: {
      vi: 'Tính tích phân suy rộng kỳ dị biên $I = \\int_0^1 \\frac{1}{\\sqrt{x}} dx$ bằng bấm thẳng cận $0$ nhờ lõi Tanh-Sinh của SC-X1.',
      en: 'Evaluate the endpoint-singular integral $I = \\int_0^1 \\frac{1}{\\sqrt{x}} dx$ directly from $0$ to $1$ using SC-X1 Tanh-Sinh quadrature.',
    },
    options: ['2', '1', '0.5', '\\infty'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm thẳng ∫₀¹ (1 / √X) dx trong COMP', en: 'Evaluate ∫₀¹ (1 / √X) dx directly in COMP' },
        explanation: {
          vi: 'Vào `COMP`, bấm `∫`, nhập $\\frac{1}{\\sqrt{X}}$, cận `0` đến `1`, nhấn `=`. Lõi Tanh-Sinh tự khử kỳ dị tại $0$ và trả đúng $2$!',
          en: 'In `COMP`, compute $\\int_0^1 \\frac{1}{\\sqrt{X}} dx =$. Tanh-Sinh handles the $x=0$ singularity and returns exact $2$!',
        },
        keys: 'M_COMP AC INT FRAC 1 RIGHT SQRT X RIGHT RIGHT RIGHT 0 RIGHT 1 RIGHT EXE',
        hint: { vi: 'I ≈ 2 (1.99999999, Đáp án A)', en: 'I ≈ 2 (1.99999999, Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '1.99999',
      },
    ],
  },

  'trick-161-uni-microecon-elasticity-mrmc': {
    statementLatex: {
      vi: 'Hàm cầu $Q(p) = 100 - 2p^2$. Tính độ co giãn điểm của cầu theo giá tại $p = 5$: $E_d = \\frac{p}{Q(p)}\\cdot \\frac{dQ}{dp}$ bằng phím $d/dx$.',
      en: 'For demand $Q(p) = 100 - 2p^2$, compute point price elasticity $E_d = \\frac{p}{Q(p)}\\cdot Q\'(p)$ at $p = 5$ using $d/dx$.',
    },
    options: ['-2', '-1', '-0.5', '-4'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Bấm (5 / (100 − 2·5²)) × d/dx(100 − 2X², 5)', en: 'Evaluate (5 / (100 − 2·5²)) × d/dx(100 − 2X², 5)' },
        explanation: {
          vi: 'Vào `COMP`, bấm $\\frac{5}{100 - 2\\cdot 5^2} \\times \\frac{d}{dx}(100 - 2X^2)|_{X=5} = -2$ (cầu co giãn mạnh $|E_d| > 1$).',
          en: 'In `COMP`, compute $\\frac{5}{100 - 2\\cdot 5^2} \\times d/dx(100 - 2X^2)|_5 = -2$ (elastic demand!).',
        },
        keys: 'M_COMP AC FRAC 5 RIGHT 100 - 2 * 5 SQR RIGHT * DIFF 100 - 2 X SQR RIGHT 5 RIGHT EXE',
        hint: { vi: 'E_d = −2 (Đáp án A)', en: 'E_d = −2 (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '-2',
      },
    ],
  },

  'trick-162-uni-eng-codata-conv': {
    statementLatex: {
      vi: 'Áp suất $2.5\\text{ atm} = 253312.5\\text{ Pa}$. Bấm phím `ENG` để đọc ngay dưới dạng kPa ($\\times 10^3\\text{ Pa}$).',
      en: 'Pressure $2.5\\text{ atm} = 253312.5\\text{ Pa}$. Press `ENG` to read it directly in kPa ($\\times 10^3\\text{ Pa}$).',
    },
    options: ['253.3125 \\times 10^3\\text{ Pa}', '25.33125 \\times 10^4\\text{ Pa}', '2.533 \\times 10^6\\text{ Pa}', '2533.125 \\times 10^2\\text{ Pa}'],
    correct: 'A',
    steps: [
      {
        title: { vi: 'Tính 2.5 × 101325 = rồi bấm phím ENG', en: 'Compute 2.5 × 101325 = then press ENG' },
        explanation: {
          vi: 'Trong `COMP`, nhập `2.5 × 101325 =`, rồi bấm phím `ENG` (phím `ENG i`). Màn hình nhảy ngay về bội số $10^3$ (kPa)!',
          en: 'In `COMP`, compute `2.5 × 101325 =`, then press `ENG` to display directly in $10^3$ (kPa)!',
        },
        keys: 'M_COMP AC 2.5 * 101325 EXE ENG',
        hint: { vi: '253.3125 × 10³ Pa = 253.3125 kPa (Đáp án A)', en: '253.3125 × 10³ Pa = 253.3125 kPa (Option A)' },
        verifyMode: 'COMP',
        verifyOutputContains: '10^{3}',
      },
    ],
  },
};
