import type { CalculatorTrick } from './types';

export const TRICKS_UNI_STATS_ECON_STEM: CalculatorTrick[] = [
  {
    id: 'trick-194-uni-stat-capm-beta',
    code: '194',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Kinh tế lượng', en: 'Stats & Econometrics' },
    modeFocus: 'STAT',
    speedTag: 'uni',
    title: {
      vi: 'Tài chính & Kinh tế lượng: Tính Hiệp phương sai & Hệ số Beta chứng khoán (β = b) trong STAT',
      en: 'Finance & Econometrics: Sample Covariance & CAPM Stock Beta (β = b) in STAT',
    },
    trigger: {
      vi: 'Cho chuỗi lợi suất thị trường $R_m$ (`X`) và cổ phiếu $R_i$ (`Y`), tính hệ số rủi ro hệ thống $\\beta_{\\text{CAPM}} = \\frac{\\text{Cov}(R_m, R_i)}{\\text{Var}(R_m)}$ và $R^2$.',
      en: 'Compute CAPM systematic risk $\\beta$, correlation $r$, and $R^2$ from paired asset-market returns.',
    },
    magicNumbers: {
      vi: ['STAT → 2 (y = a + bx)', 'OPTN → 2 đọc b = β_CAPM', 'Cov(X,Y) = b · s_x²'],
      en: ['STAT → 2 (y = a + bx)', 'OPTN → 2 read b = β_CAPM', 'Cov(X,Y) = b · s_x²'],
    },
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_2', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Vào `MENU → 6 → 2 (y = a+bx)`, nhập lợi suất thị trường vào `X` (`0.02, -0.01, 0.04, 0.01, 0.03`) và cổ phiếu vào `Y` (`0.03, -0.02, 0.05, 0.015, 0.04`). Bấm `OPTN → 2`: độ dốc **`b = 1.4054`** chính là $\\beta_{\\text{CAPM}}$ và `r = 0.9904`! Muốn lấy hiệp phương sai mẫu, chỉ việc nhân `b * s_x^2`.',
      en: 'In `STAT → 2 (y = a+bx)`, enter market returns in `X` and stock returns in `Y`. Press `OPTN → 2`: slope **`b = 1.4054`** is exact $\\beta_{\\text{CAPM}}$ (`r = 0.9904`), and sample covariance is `b * s_x^2`.',
    },
    trapWarning: {
      vi: 'Không nhập đảo ngược cột `X` (thị trường) và `Y` (cổ phiếu) — đổi chỗ hai cột sẽ cho ra $1/\\beta$ sai hoàn toàn!',
      en: 'Put market returns in `X` and asset returns in `Y` — swapping columns gives the wrong slope.',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-195-uni-stat-weighted-2var',
    code: '195',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Kinh tế lượng', en: 'Stats & Econometrics' },
    modeFocus: 'STAT',
    speedTag: 'uni',
    title: {
      vi: 'Hồi quy 2 biến có trọng số (Freq ON) cho bảng tương quan có tần số lặp trong STAT',
      en: 'Weighted 2-Variable Regression (Freq ON) for Frequency Tables in STAT',
    },
    trigger: {
      vi: 'Bảng dữ liệu cặp $(x_i, y_i)$ đi kèm cột số lần lặp/trọng số $n_i$ (WLS hoặc bảng tương quan XSTK), không muốn nhập trùng nhiều dòng giống nhau.',
      en: 'Fit weighted least squares or grouped 2-variable frequency tables without duplicating identical $(x_i, y_i)$ rows.',
    },
    magicNumbers: {
      vi: ['STAT → 2 (2-Var)', 'OPTN → 4 bật Freq ON', 'Cột X, Y, Freq → OPTN → 2'],
      en: ['STAT → 2 (2-Var)', 'OPTN → 4 set Freq ON', 'Col X, Y, Freq → OPTN → 2'],
    },
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_2', 'KEY_OPTN', 'KEY_4', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Trong `STAT → 2`, bấm `OPTN → 4` đảm bảo `Freq ON` (hiện 3 cột `X | Y | Freq`). Nhập `(1, 3, f=2)`, `(2, 5, f=5)`, `(3, 8, f=3)`, bấm `OPTN → 2` $\\Rightarrow$ máy tính đúng tổng trọng số **`n = 10`**, đường hồi quy **`y = 0.1429 + 2.5510x`**, **`r = 0.9905`**!',
      en: 'Ensure `Freq ON` (`OPTN → 4`) in `STAT → 2` to display `X | Y | Freq`. Entering `(1,3,f=2), (2,5,f=5), (3,8,f=3)` yields weighted **`n = 10`**, `y = 0.1429 + 2.5510x`, and `r = 0.9905`.',
    },
    trapWarning: {
      vi: 'Nếu trước đó vừa tắt `Freq` khi làm bài 1 biến, nhớ bấm `OPTN → 4` bật lại `Freq ON` trước khi nhập bảng 2 chiều có tần số!',
      en: 'If you turned `Freq OFF` earlier, toggle it back `ON` via `OPTN → 4` before entering weighted pairs.',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-196-uni-stat-quad-vertex',
    code: '196',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Phân phối ĐH', en: 'University Stats & Distributions' },
    modeFocus: 'STAT',
    speedTag: 'uni',
    title: {
      vi: 'Hồi quy Parabol (STAT → 3: y = a + bx + cx²) tìm điểm tối ưu thực nghiệm −b/(2c) & ŷ(x)',
      en: 'Quadratic Regression (STAT → 3) for Empirical Optimum −b/(2c) & ŷ(x) Forecast',
    },
    trigger: {
      vi: 'Dữ liệu thực nghiệm có dạng cong parabol (năng suất theo liều lượng, lợi nhuận theo giá bán), cần khớp $y = a + bx + cx^2$ và tìm đỉnh tối ưu.',
      en: 'Fit quadratic response curves $y = a + bx + cx^2$ to experimental data and locate the empirical extremum.',
    },
    magicNumbers: {
      vi: ['MENU → 6 → 3 (y = a+bx+cx²)', 'Đỉnh x* = −b / (2c)', 'Dự báo ŷ(x)'],
      en: ['MENU → 6 → 3 (y = a+bx+cx²)', 'Vertex x* = −b / (2c)', 'Forecast ŷ(x)'],
    },
    keySequence: ['KEY_MODE', 'KEY_6', 'KEY_3', 'KEY_OPTN', 'KEY_2'],
    procedure: {
      vi: 'Vào `MENU → 6 → 3 (Quadratic)`, nhập `(1,8), (2,14), (3,16), (4,14), (5,8)`, bấm `OPTN → 2` đọc ngay `a = -2`, `b = 12`, `c = -2`. Tính hoành độ đỉnh tối ưu $x^* = -b/(2c) = 3$, và bấm dự báo `ŷ(3.5) = 15.5` ngay trên màn hình kết quả!',
      en: 'Select `STAT → 3 (Quadratic)`, enter `(1,8)..(5,8)`, and press `OPTN → 2` to get `a = -2, b = 12, c = -2`. The empirical optimum is $x^* = -b/(2c) = 3$ and forecast `ŷ(3.5) = 15.5`.',
    },
    trapWarning: {
      vi: 'Chú ý thứ tự hệ số trên máy là **`a + bx + cx²`** ($c$ là hệ số của $x^2$, ngược ký hiệu $ax^2+bx+c$ phổ thông nên đỉnh là **$-b/(2c)$**)!',
      en: 'Notice the regression convention **`y = a + bx + cx²`**: the quadratic term coefficient is **$c$**, so the vertex is **$-b/(2c)$**!',
    },
    linkedProblemId: 'hs-15-stat-grouped-ct2018',
  },
  {
    id: 'trick-197-uni-dist-sample-size',
    code: '197',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Phân phối ĐH', en: 'University Stats & Distributions' },
    modeFocus: 'DIST',
    speedTag: 'uni',
    title: {
      vi: 'Tính Cỡ mẫu tối thiểu n = ⌈(z_(α/2)·σ / E)²⌉ bằng Inv Normal (CENTER) + Ans',
      en: 'Minimum Sample Size n = ⌈(z_(α/2)·σ / E)²⌉ via Inv Normal + Ans',
    },
    trigger: {
      vi: 'Thiết kế khảo sát XSTK cần ước lượng trung bình (hoặc tỉ lệ $p$) với độ tin cậy $1-\\alpha$ và sai số biên không quá $E$: hỏi cỡ mẫu tối thiểu $n$.',
      en: 'Determine minimum survey sample size $n$ for a target confidence level and margin of error $E$.',
    },
    magicNumbers: {
      vi: ['DIST → 3 (CENTER, Area=0.95)', 'COMP: (Ans·σ / E)²', 'Làm tròn LÊN ⌈n⌉'],
      en: ['DIST → 3 (CENTER, Area=0.95)', 'COMP: (Ans·σ / E)²', 'Round UP ⌈n⌉'],
    },
    keySequence: ['KEY_MODE', 'KEY_7', 'KEY_3', 'KEY_EXE', 'KEY_MODE', 'KEY_1', 'KEY_LPAREN', 'KEY_ANS', 'KEY_MUL', 'KEY_1', 'KEY_2', 'KEY_DIV', 'KEY_3', 'KEY_RPAREN', 'KEY_SQR', 'KEY_EXE'],
    procedure: {
      vi: 'Cần KTC $95\\%$, $\\sigma = 12$, sai số $E \\le 3$: vào `MENU → 7 → 3 (Inv Normal)` chọn `Tail: CENTER, Area = 0.95, σ = 1, μ = 0` $\\Rightarrow z = 1.95996$ (tự lưu vào `Ans`). Chuyển về `COMP` (`MENU → 1`), bấm `(Ans * 12 / 3)^2 = 61.463` $\\Rightarrow$ làm tròn lên **`n = 62`**!',
      en: 'In `DIST → 3 (Inv Normal, Tail: CENTER, Area=0.95)`, obtain $z = 1.95996$ (stored in `Ans`). Switch to `COMP` and evaluate `(Ans*12/3)^2 = 61.463` $\\Rightarrow$ round up to **`n = 62`**.',
    },
    trapWarning: {
      vi: 'Luôn **làm tròn LÊN** số nguyên kế tiếp (`61.01 → 62`, không làm tròn xuống `61`!), và với bài toán tỉ lệ chưa biết $p$, dùng giá trị an toàn $p(1-p) = 0.25$ (`0.25*(Ans/E)^2`)!',
      en: 'Always **round UP** to the next integer; for unknown proportions use conservative $p(1-p) = 0.25$.',
    },
    linkedProblemId: 'uni-04-dist-normal',
  },
  {
    id: 'trick-198-uni-dist-poisson-rare',
    code: '198',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Phân phối ĐH', en: 'University Stats & Distributions' },
    modeFocus: 'DIST',
    speedTag: 'uni',
    title: {
      vi: 'Xấp xỉ Nhị thức B(n, p) sang Poisson P(λ = np) & kiểm sai số trực tiếp trên DIST',
      en: 'Poisson Rare-Event Approximation to B(n, p) & Live Error Check in DIST',
    },
    trigger: {
      vi: 'Khi $n$ rất lớn ($n \\ge 50$) và $p$ rất nhỏ ($np \\le 5$), cần xấp xỉ $B(n, p) \\approx P(\\lambda = np)$ hoặc đối chiếu sai số giữa phân phối gốc và Poisson.',
      en: 'Approximate rare-event Binomial probabilities with Poisson($\\lambda = np$) and compare exact discrepancy in `DIST`.',
    },
    magicNumbers: {
      vi: ['λ = n·p', 'Binomial CD vs Poisson CD (Trang 2)', 'P(X ≥ 1) = 1 − PoissonPD(0, λ)'],
      en: ['λ = n·p', 'Binomial CD vs Poisson CD (Page 2)', 'P(X ≥ 1) = 1 − PoissonPD(0, λ)'],
    },
    keySequence: ['KEY_MODE', 'KEY_7', 'KEY_DOWN', 'KEY_3', 'KEY_EXE'],
    procedure: {
      vi: 'Với $n=500, p=0.004 \\Rightarrow \\lambda = 500\\times 0.004 = 2$: bấm `DIST → ▼ → 1 (Binomial CD)` cho `k=3` ra **`0.85749`**, đối chiếu `DIST → ▼ → 3 (Poisson CD)` với `k=3, λ=2` ra **`0.85712`** (lệch chỉ $0.00037$!). Tính nhanh biến cố "có ít nhất 1 lỗi": `1 - PoissonPD(0, 2) = 0.86466`.',
      en: 'With $n=500, p=0.004$ ($\\lambda=2$): `Binomial CD(3) = 0.85749` closely matches `Poisson CD(3, λ=2) = 0.85712` (error `0.00037`). For $P(X \\ge 1)$, compute `1 - PoissonPD(0, 2) = 0.86466`.',
    },
    trapWarning: {
      vi: 'Xấp xỉ Poisson chỉ chính xác khi $n$ lớn và $p$ nhỏ ($np \\le 5$); nếu $p$ cỡ $0.4$ thì phải chuyển sang xấp xỉ Chuẩn!',
      en: 'Poisson approximation requires rare events (small $p$, moderate $np \\le 5$); use Normal approximation when $np, nq \\ge 5$.',
    },
    linkedProblemId: 'uni-04-dist-normal',
  },
  {
    id: 'trick-199-uni-dist-normal-cc',
    code: '199',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Phân phối ĐH', en: 'University Stats & Distributions' },
    modeFocus: 'DIST',
    speedTag: 'uni',
    title: {
      vi: 'Xấp xỉ Chuẩn cho Nhị thức (Hiệu chỉnh liên tục ±0.5) & đối chiếu Binomial CD thật',
      en: 'Normal Approximation to Binomial with ±0.5 Continuity Correction in DIST',
    },
    trigger: {
      vi: 'Tính $P(a \\le X \\le b)$ cho $X \\sim B(n, p)$ theo định lý De Moivre–Laplace dùng phân phối chuẩn kèm **hiệu chỉnh liên tục** trong bài thi XSTK ĐH.',
      en: 'Apply De Moivre–Laplace Normal approximation with $\\pm 0.5$ continuity correction and cross-check against exact `Binomial CD`.',
    },
    magicNumbers: {
      vi: ['μ = n·p, σ = √(n·p·(1−p))', 'Lower = a − 0.5, Upper = b + 0.5', 'Normal CD (DIST → 2)'],
      en: ['μ = n·p, σ = √(n·p·(1−p))', 'Lower = a − 0.5, Upper = b + 0.5', 'Normal CD (DIST → 2)'],
    },
    keySequence: ['KEY_MODE', 'KEY_7', 'KEY_2', 'KEY_3', 'KEY_4', 'KEY_DOT', 'KEY_5', 'KEY_EXE', 'KEY_4', 'KEY_5', 'KEY_DOT', 'KEY_5', 'KEY_EXE'],
    procedure: {
      vi: 'Với $B(100, 0.4)$, có $\\mu = 40, \\sigma = \\sqrt{24}$. Tính $P(35 \\le X \\le 45)$: vào `MENU → 7 → 2 (Normal CD)`, nới biên thành **`Lower = 34.5`**, **`Upper = 45.5`**, `σ = sqrt(24)`, `μ = 40` $\\Rightarrow$ **`0.73843`** (khớp sát nút giá trị thật `BinomialCD(45) - BinomialCD(34) = 0.73857`!).',
      en: 'For $B(100, 0.4)$ ($\\mu=40, \\sigma=\\sqrt{24}$), approximate $P(35 \\le X \\le 45)$ via `Normal CD` using **`Lower=34.5`**, **`Upper=45.5`** $\\Rightarrow$ `0.73843` (vs exact `Binomial CD` difference `0.73857`).',
    },
    trapWarning: {
      vi: 'Cẩn thận dấu ngặt vs dấu bằng: $P(35 < X < 45)$ tương đương $36 \\le X \\le 44 \\Rightarrow$ hiệu chỉnh thành **`[35.5; 44.5]`**, KHÔNG phải `[34.5; 45.5]`!',
      en: 'For strict inequalities $P(a < X < b)$, rewrite as $a+1 \\le X \\le b-1$ first so the corrected bounds are $[a+0.5, b-0.5]$.',
    },
    linkedProblemId: 'uni-04-dist-normal',
  },
  {
    id: 'trick-200-uni-finance-ear-verify',
    code: '200',
    level: 'university',
    categoryKey: 'econ_finance',
    category: { vi: 'Kinh tế học & Tài chính ĐH', en: 'Economics & Finance (Uni)' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Lãi suất thực hiệu dụng (EAR) vs Ghép lãi liên tục eʳ − 1 & so sánh kèo vay bằng VERIFY',
      en: 'Effective Annual Rate (EAR) vs Continuous Compounding eʳ − 1 + VERIFY Check',
    },
    trigger: {
      vi: 'So sánh 2 gói lãi suất danh nghĩa khác kỳ ghép lãi (ghép tháng, ghép quý, ghép ngày, hay liên tục) để chọn lãi suất thực hiệu dụng (EAR) tốt hơn.',
      en: 'Convert nominal APR across compounding frequencies to EAR and compare offers cleanly via `VERIFY`.',
    },
    magicNumbers: {
      vi: ['EAR = (1 + r/m)^m − 1', 'Liên tục: e^r − 1', 'VERIFY đối chiếu 2 vế'],
      en: ['EAR = (1 + r/m)^m − 1', 'Continuous: e^r − 1', 'VERIFY compare both sides'],
    },
    keySequence: ['KEY_LPAREN', 'KEY_1', 'KEY_ADD', 'KEY_0', 'KEY_DOT', 'KEY_1', 'KEY_2', 'KEY_DIV', 'KEY_1', 'KEY_2', 'KEY_RPAREN', 'KEY_POW', 'KEY_1', 'KEY_2', 'KEY_RIGHT', 'KEY_SUB', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Gói A: `12%/năm` ghép lãi tháng $\\Rightarrow$ bấm `(1 + 0.12/12)^12 - 1` = **`0.126825`** (`12.6825%`). Gói liên tục: `e^0.12 - 1` = **`0.127497`** (`12.7497%`). Để chốt nhanh hơn gói C `12.6%/năm`, vào `MENU → D (VERIFY)` kiểm `(1+0.12/12)^12 - 1 > 0.126` $\\Rightarrow$ **`TRUE`**!',
      en: 'For 12% nominal compounded monthly, `(1+0.12/12)^12 - 1 = 12.6825%` (continuous: `e^0.12 - 1 = 12.7497%`). Verify against a `12.6%` annual quote in `VERIFY` (`> 0.126` $\\Rightarrow$ `TRUE`).',
    },
    trapWarning: {
      vi: 'Khi **đi vay** chọn EAR **thấp hơn**, còn khi **gửi tiết kiệm** chọn EAR **cao hơn** — đừng nhìn nhầm góc độ người vay vs người gửi!',
      en: 'Borrowers prefer lower EAR while savers prefer higher EAR — check the contract side carefully.',
    },
    linkedProblemId: 'uni-10-ratio-verify',
  },
  {
    id: 'trick-201-uni-finance-bond-duration',
    code: '201',
    level: 'university',
    categoryKey: 'econ_finance',
    category: { vi: 'Kinh tế học & Tài chính ĐH', en: 'Economics & Finance (Uni)' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Trái phiếu: Tìm Lợi suất đáo hạn (YTM) bằng SOLVE & Độ nhạy giá (Modified Duration) bằng d/dx',
      en: 'Bond Valuation: Yield to Maturity (YTM) via SOLVE & Modified Duration via d/dx',
    },
    trigger: {
      vi: 'Cho mệnh giá $F$, coupon $C$, kỳ hạn $n$ và giá thị trường $P_0$, tính lợi suất đáo hạn YTM và thời gian đáo hạn bình quân điều chỉnh $D_{\\text{mod}} = -\\frac{1}{P}\\frac{dP}{dy}$.',
      en: 'Solve exact bond Yield to Maturity (YTM) and compute Modified Duration without building cash-flow tables.',
    },
    magicNumbers: {
      vi: ['P(y) = C·(1−(1+y)⁻ⁿ)/y + F/(1+y)ⁿ', 'SOLVE P(X)=P₀ → STO A', 'D_mod = −(1/P₀)·diff(P(X), A)'],
      en: ['P(y) = C·(1−(1+y)⁻ⁿ)/y + F/(1+y)ⁿ', 'SOLVE P(X)=P₀ → STO A', 'D_mod = −(1/P₀)·diff(P(X), A)'],
    },
    keySequence: ['KEY_NEG', 'KEY_LPAREN', 'KEY_1', 'KEY_DIV', 'KEY_9', 'KEY_5', 'KEY_8', 'KEY_RPAREN', 'KEY_SHIFT', 'KEY_INT', 'KEY_6', 'KEY_0', 'KEY_MUL', 'KEY_LPAREN', 'KEY_1', 'KEY_SUB', 'KEY_LPAREN', 'KEY_1', 'KEY_ADD', 'KEY_X', 'KEY_RPAREN', 'KEY_POW', 'KEY_NEG', 'KEY_5', 'KEY_RPAREN', 'KEY_RPAREN', 'KEY_DIV', 'KEY_X', 'KEY_ADD', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_0', 'KEY_DIV', 'KEY_LPAREN', 'KEY_1', 'KEY_ADD', 'KEY_X', 'KEY_RPAREN', 'KEY_POW', 'KEY_5', 'KEY_RPAREN', 'KEY_COMMA', 'KEY_ALPHA', 'KEY_NEG', 'KEY_RPAREN', 'KEY_EXE'],
    procedure: {
      vi: 'Trái phiếu 5 năm, coupon $60$, mệnh giá $1000$, giá $958$: chạy `SOLVE` cho `60*(1-(1+X)^(-5))/X + 1000/(1+X)^5 = 958` từ `X = 0.07` $\\Rightarrow$ **`YTM = 0.07025`** (`7.025% → STO A`). Bấm tiếp `-(1/958)*diff(P(X), A)` ra ngay Modified Duration **`4.1597` năm** (và Macaulay Duration $= D_{\\text{mod}}(1+A) = 4.452$ năm)!',
      en: 'For a 5-year 6% bond (`F=1000`, price `958`): `SOLVE` `60*(1-(1+X)^(-5))/X + 1000/(1+X)^5 = 958` (`0.07025 → A`), then evaluate `-(1/958)*diff(P(X), A)` for Modified Duration `4.1597` years.',
    },
    trapWarning: {
      vi: 'Nếu trái phiếu trả coupon **nửa năm một lần** (semi-annual), chia đôi coupon $C/2$, nhân đôi số kỳ $2n$, rồi nhân `2` vào YTM (và chia `2` cho Duration quy đổi năm)!',
      en: 'For semi-annual coupons, use $2n$ periods and $C/2$, then convert semi-annual YTM and duration back to annual units.',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-202-uni-econ-surplus',
    code: '202',
    level: 'university',
    categoryKey: 'econ_finance',
    category: { vi: 'Kinh tế học & Tài chính ĐH', en: 'Economics & Finance (Uni)' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Kinh tế học: Điểm cân bằng thị trường (Pd = Ps) bằng SOLVE & Thặng dư CS / PS bằng ∫',
      en: 'Market Equilibrium (Pd = Ps) via SOLVE & Consumer/Producer Surplus via ∫',
    },
    trigger: {
      vi: 'Cho hàm cầu ngược $P_d(Q)$ và hàm cung ngược $P_s(Q)$ (kể cả phi tuyến bậc 2, căn, mũ), tìm điểm cân bằng $(Q^*, P^*)$, thặng dư tiêu dùng $CS$ và sản xuất $PS$.',
      en: 'Find market equilibrium $(Q^*, P^*)$ and evaluate Consumer and Producer Surplus for linear or nonlinear curves.',
    },
    magicNumbers: {
      vi: ['SOLVE Pd(X) = Ps(X) → STO A (Q*)', 'Ps(A) → STO B (P*)', 'CS = ∫₀ᴬ (Pd−B), PS = ∫₀ᴬ (B−Ps)'],
      en: ['SOLVE Pd(X) = Ps(X) → STO A (Q*)', 'Ps(A) → STO B (P*)', 'CS = ∫₀ᴬ (Pd−B), PS = ∫₀ᴬ (B−Ps)'],
    },
    keySequence: ['KEY_INT', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_SUB', 'KEY_2', 'KEY_X', 'KEY_SUB', 'KEY_ALPHA', 'KEY_ABS', 'KEY_RIGHT', 'KEY_0', 'KEY_RIGHT', 'KEY_ALPHA', 'KEY_NEG', 'KEY_EXE'],
    procedure: {
      vi: 'Với $P_d = 100 - 2Q$, $P_s = 10 + Q$: chạy `SOLVE` cho `100 - 2X = 10 + X` $\\Rightarrow$ **`Q* = 30`** (`STO A`), tính `10 + A` = **`P* = 40`** (`STO B`). Bấm `int(100 - 2X - B, 0, A)` = **`900`** ($CS$) và `int(B - (10 + X), 0, A)` = **`450`** ($PS$)!',
      en: 'With $P_d=100-2Q, P_s=10+Q$: `SOLVE` gives `Q*=30 → A`, `P*=40 → B`. Evaluate `int(100-2X-B, 0, A) = 900` ($CS$) and `int(B-(10+X), 0, A) = 450` ($PS$).',
    },
    trapWarning: {
      vi: 'Cận tích phân `0 → Q*` chỉ áp dụng đúng khi hàm đã viết dưới dạng **hàm giá theo lượng $P(Q)$**; nếu đề cho $Q(P)$ thì tích phân theo trục $P$ từ $P^*$ tới giá chặn!',
      en: 'Integrate over `0..Q*` when curves are given as inverse demand/supply $P(Q)$; otherwise integrate along $P$.',
    },
    linkedProblemId: 'hs-05-integral-params',
  },
  {
    id: 'trick-203-uni-sheet-chi2-gof',
    code: '203',
    level: 'university',
    categoryKey: 'stats_dist',
    category: { vi: 'XSTK & Phân phối ĐH', en: 'University Stats & Distributions' },
    modeFocus: 'SPREADSHEET',
    speedTag: 'uni',
    title: {
      vi: 'Tính nhanh thống kê kiểm định Chi-bình phương χ² = ∑(O_i − E_i)²/E_i trên SPREADSHEET',
      en: 'Chi-Square Goodness-of-Fit Statistic χ² = ∑(O_i − E_i)²/E_i in SPREADSHEET',
    },
    trigger: {
      vi: 'Kiểm định độ phù hợp phân phối (XSTK, Di truyền Sinh học, Kinh tế) với bảng tần số quan sát $O_i$ và kỳ vọng $E_i$ qua nhiều nhóm.',
      en: 'Compute multi-category Pearson $\\chi^2$ test statistics cleanly without summing $k$ fractions by hand.',
    },
    magicNumbers: {
      vi: ['Cột A: O_i, Cột B: E_i', 'C1:Ck = (A1−B1)² / B1', 'SUM(C1:Ck)'],
      en: ['Col A: O_i, Col B: E_i', 'C1:Ck = (A1−B1)² / B1', 'SUM(C1:Ck)'],
    },
    keySequence: ['KEY_MODE', 'KEY_ABS', 'KEY_OPTN', 'KEY_1', 'KEY_EXE'],
    procedure: {
      vi: 'Kiểm định xúc xắc tung 120 lần: nhập quan sát `O = [15, 22, 18, 25, 19, 21]` vào `A1:A6`, nhập kỳ vọng `20` vào `B1:B6` (dùng nhanh `OPTN → 2 Fill Value`). Dùng `OPTN → 1 (Fill Formula)` điền `C1:C6` bằng `=(A1-B1)^2/B1`, rồi gõ `C7 = =SUM(C1:C6)` $\\Rightarrow$ đọc ngay **`χ² = 3`**!',
      en: 'Enter observed counts `[15,22,18,25,19,21]` in `A1:A6` and expected `20` in `B1:B6` (`OPTN → 2 Fill Value`). Fill `C1:C6` with `=(A1-B1)^2/B1` (`OPTN → 1`) and `C7==SUM(C1:C6)` to read **`χ² = 3`**.',
    },
    trapWarning: {
      vi: 'Tổng các tần số kỳ vọng $\\sum E_i$ bắt buộc phải bằng tổng $\\sum O_i$, và mọi $E_i$ nên $\\ge 5$ để phép kiểm định $\\chi^2$ hợp lệ!',
      en: 'Ensure $\\sum E_i = \\sum O_i$ and verify expected counts $E_i \\ge 5$ before concluding.',
    },
    linkedProblemId: 'uni-03-sigma-series',
  },
  {
    id: 'trick-204-uni-basen-rgb-pack',
    code: '204',
    level: 'university',
    categoryKey: 'cs_basen',
    category: { vi: 'Toán rời rạc & Tin học', en: 'Discrete Math & CS' },
    modeFocus: 'BASE_N',
    speedTag: 'uni',
    title: {
      vi: 'Giải mã kênh màu RGB 24-bit #RRGGBB & trường bit thanh ghi bằng AND + chia h100',
      en: 'Unpack 24-Bit #RRGGBB Color Channels & Register Bitfields via AND & / h100',
    },
    trigger: {
      vi: 'Tách nhanh giá trị thập phân 3 kênh R, G, B từ mã màu HEX `#3A7FD2`, hoặc trích các trường bit 8-bit nằm ở giữa thanh ghi 32-bit.',
      en: 'Extract R/G/B bytes from 24-bit hex colors or isolate middle bitfields using integer division as right-shift.',
    },
    magicNumbers: {
      vi: ['/ h100 (tương đương >> 8)', '/ h10000 (tương đương >> 16)', 'AND hFF (lọc 8 bit)'],
      en: ['/ h100 (equals >> 8)', '/ h10000 (equals >> 16)', 'AND hFF (mask 8 bits)'],
    },
    keySequence: ['KEY_MODE', 'KEY_3', 'KEY_SQR', 'KEY_LPAREN', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_3', 'KEY_NEG', 'KEY_7', 'KEY_TAN', 'KEY_SIN', 'KEY_2', 'KEY_DIV', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_RPAREN', 'KEY_OPTN', 'KEY_1', 'KEY_OPTN', 'KEY_DOWN', 'KEY_2', 'KEY_TAN', 'KEY_TAN', 'KEY_EXE'],
    procedure: {
      vi: 'Trong `BASE-N` (`DEC`), dùng phép chia nguyên cho `h100` ($2^8$) hoặc `h10000` ($2^{16}$) thay cho phép dịch phải `>>`. Với `#3A7FD2`: `R = (h3A7FD2 / h10000) AND hFF` = **`58`**; `G = (h3A7FD2 / h100) AND hFF` = **`127`**; `B = h3A7FD2 AND hFF` = **`210`**!',
      en: 'In `BASE-N` (`DEC`), integer division by `h100` ($2^8$) or `h10000` ($2^{16}$) acts as a right-shift. For `#3A7FD2`: `(h3A7FD2 / h10000) AND hFF = 58` (`R`), `(h3A7FD2 / h100) AND hFF = 127` (`G`), and `h3A7FD2 AND hFF = 210` (`B`).',
    },
    trapWarning: {
      vi: 'Mẹo chia `/ h100` chỉ dùng cho số **không âm** (nếu bit dấu MSB = 1 trong số 32-bit có dấu, phép chia nguyên có dấu sẽ giữ dấu âm khác với dịch bit logic `>>>`)!',
      en: 'Integer division mimics logical right-shift only for nonnegative 32-bit values (MSB = 0).',
    },
    linkedProblemId: 'uni-08-base-n-hex-bit',
  },
  {
    id: 'trick-205-uni-basen-xor-checksum',
    code: '205',
    level: 'university',
    categoryKey: 'cs_basen',
    category: { vi: 'Toán rời rạc & Tin học', en: 'Discrete Math & CS' },
    modeFocus: 'BASE_N',
    speedTag: 'uni',
    title: {
      vi: 'Tính mã kiểm tra XOR Checksum (UART / NMEA / RAID) & xác minh khung dữ liệu bằng BASE-N',
      en: 'Compute & Verify XOR Checksums (UART / NMEA / RAID Parity) in BASE-N',
    },
    trigger: {
      vi: 'Tính byte checksum LRC/XOR cho chuỗi dữ liệu HEX truyền nối tiếp, hoặc khôi phục đĩa/byte bị mất trong hệ thống chẵn lẻ XOR.',
      en: 'Compute longitudinal XOR checksums across hex frames or recover a missing RAID/packet byte.',
    },
    magicNumbers: {
      vi: ['HEX (x^□)', 'OPTN → 3 (XOR)', 'Kiểm khung hợp lệ: tổng XOR = 0'],
      en: ['HEX (x^□)', 'OPTN → 3 (XOR)', 'Valid frame check: total XOR = 0'],
    },
    keySequence: ['KEY_MODE', 'KEY_3', 'KEY_POW', 'KEY_4', 'KEY_NEG', 'KEY_OPTN', 'KEY_3', 'KEY_3', 'KEY_LOGBASE', 'KEY_OPTN', 'KEY_3', 'KEY_1', 'KEY_TAN', 'KEY_OPTN', 'KEY_3', 'KEY_8', 'KEY_0', 'KEY_EXE'],
    procedure: {
      vi: 'Chuyển `BASE-N` sang **`HEX`** (`x^□`). Nhập chuỗi gói 4 byte `4A XOR 3C XOR 1F XOR 80` (`OPTN → 3` chèn `XOR`) $\\Rightarrow$ máy xuất ngay checksum **`E9`**. Phía nhận chỉ cần lấy cả chuỗi `... XOR E9`: kết quả bằng **`0`** chứng tỏ gói tin không lỗi bit đơn!',
      en: 'Switch `BASE-N` to **`HEX`** (`x^□`), evaluate `4A XOR 3C XOR 1F XOR 80` (`OPTN → 3`) to obtain checksum **`E9`**. At the receiver, XORing the frame with `E9` yields **`0`** if uncorrupted.',
    },
    trapWarning: {
      vi: 'Trong chế độ `HEX`, các chữ cái `A–F` nhập trực tiếp bằng hàng phím `(-)`, `Abs`, `logₐ`, `sin`, `cos`, `tan` — không nhấn `ALPHA`!',
      en: 'In `HEX`, enter digits `A–F` directly using the `(-)`, `Abs`, `logₐ`, `sin`, `cos`, `tan` keys without pressing `ALPHA`.',
    },
    linkedProblemId: 'uni-08-base-n-hex-bit',
  },
  {
    id: 'trick-206-uni-cmplx-bode-filter',
    code: '206',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý & Kỹ thuật điện', en: 'Physics & Electrical Engineering' },
    modeFocus: 'CMPLX',
    speedTag: 'uni',
    title: {
      vi: 'Đáp ứng tần số mạch lọc H(jω): Đọc Độ lợi (dB) & Pha ∠H tại tần số cắt trong CMPLX',
      en: 'Filter Transfer Function H(jω): Magnitude (dB) & Phase ∠H in CMPLX',
    },
    trigger: {
      vi: 'Phân tích hàm truyền phức $H(j\\omega)$ của mạch lọc RC/RLC bậc 1–2 (Điện tử / Điều khiển tự động) để vẽ điểm biên độ dB và góc pha Bode.',
      en: 'Evaluate complex frequency response $H(j\\omega)$, decibel gain $20\\log_{10}|H|$, and phase lag directly.',
    },
    magicNumbers: {
      vi: ['CMPLX: H(jω) → OPTN → 5 (r∠θ)', 'COMP: 20*log(Ans) (dB)'],
      en: ['CMPLX: H(jω) → OPTN → 5 (r∠θ)', 'COMP: 20*log(Ans) (dB)'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_FRAC', 'KEY_1', 'KEY_RIGHT', 'KEY_1', 'KEY_ADD', 'KEY_I', 'KEY_EXE', 'KEY_OPTN', 'KEY_5'],
    procedure: {
      vi: 'Bật `DEG` trong `CMPLX`. Với mạch lọc thông thấp RC $H(j\\omega) = \\frac{1}{1 + j\\omega RC}$ tại tần số cắt $\\omega = \\omega_c$: bấm `1/(1+i) =` rồi `OPTN → 5 (▶r∠θ)` đọc ngay **`√2/2 ∠ -45°`** (`0.7071 ∠ -45°`). Chuyển sang `COMP` (`MENU → 1`) hoặc bấm `20*log(sqrt(0.5))` đọc ngay **`-3.0103 dB`**!',
      en: 'In `CMPLX` (`DEG`), compute `1/(1+i)` at cutoff frequency $\\omega_c$ and press `OPTN → 5` to read **`√2/2 ∠ -45°`** (`0.7071 ∠ -45°`). Evaluate `20*log(sqrt(0.5))` in `COMP` to get exact **`-3.0103 dB`** gain.',
    },
    trapWarning: {
      vi: 'Công thức dB cho biên độ điện áp/hàm truyền là **`20·log₁₀|H|`** (không dùng `10·log` vốn dành cho tỷ số công suất, và dùng `log` cơ số 10 thay vì `ln`)!',
      en: 'Voltage/transfer magnitude gain uses **`20·log₁₀|H|`** (base-10 `log`), whereas power ratios use `10·log₁₀`.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
  {
    id: 'trick-207-uni-cmplx-rf-vswr',
    code: '207',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý & Kỹ thuật điện', en: 'Physics & Electrical Engineering' },
    modeFocus: 'CMPLX',
    speedTag: 'uni',
    title: {
      vi: 'Kỹ thuật Cao tần / Đường dây: Hệ số phản xạ phức Γ = (Z_L−Z₀)/(Z_L+Z₀) & Tỷ số sóng đứng VSWR',
      en: 'RF Transmission Lines: Complex Reflection Γ = (Z_L−Z₀)/(Z_L+Z₀) & VSWR in CMPLX',
    },
    trigger: {
      vi: 'Bài toán đường dây truyền sóng (Kỹ thuật Siêu cao tần / Anten): cho trở kháng tải $Z_L$ và trở kháng đặc tính $Z_0$, tìm $\\Gamma$ và $\\text{VSWR} = \\frac{1+|\\Gamma|}{1-|\\Gamma|}$.',
      en: 'Compute complex reflection coefficient $\\Gamma$ and standing-wave ratio VSWR for mismatched RF loads.',
    },
    magicNumbers: {
      vi: ['Z_L → STO A, Z₀ → STO B', 'Γ = (A−B)/(A+B) → STO C', 'VSWR = (1+Abs(C))/(1−Abs(C))'],
      en: ['Z_L → STO A, Z₀ → STO B', 'Γ = (A−B)/(A+B) → STO C', 'VSWR = (1+Abs(C))/(1−Abs(C))'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_FRAC', 'KEY_ALPHA', 'KEY_NEG', 'KEY_SUB', 'KEY_ALPHA', 'KEY_ABS', 'KEY_RIGHT', 'KEY_ALPHA', 'KEY_NEG', 'KEY_ADD', 'KEY_ALPHA', 'KEY_ABS', 'KEY_EXE', 'KEY_OPTN', 'KEY_5'],
    procedure: {
      vi: 'Trong `CMPLX` (`DEG`), lưu $Z_L = 75 + 25i \\to A$, $Z_0 = 50 \\to B$. Bấm `(A-B)/(A+B) =` (`STO C`) rồi `OPTN → 5` đọc **`Γ = √13/13 ∠ 33.69°`** (`0.27735 ∠ 33.69°`). Tính tiếp ngay trong `CMPLX`: `(1+Abs(C))/(1-Abs(C)) =` ra **`VSWR = 1.7676`**!',
      en: 'In `CMPLX` (`DEG`), store `ZL=75+25i → A` and `Z0=50 → B`. Evaluate `(A-B)/(A+B)` (`STO C`) and toggle `OPTN → 5` for `Γ = √13/13 ∠ 33.69°` (`0.27735 ∠ 33.69°`), then `(1+Abs(C))/(1-Abs(C))` for `VSWR = 1.7676`.',
    },
    trapWarning: {
      vi: 'Nhớ kiểm tra luôn $|\\Gamma| \\le 1$ (mạng thụ động) — nếu ra $|\\Gamma| > 1$ là bạn đã gõ ngược dấu hoặc sai thứ tự tử số `Z₀ - Z_L` khi cần $\\Gamma$ tại tải!',
      en: 'For passive loads $|\\Gamma| \\le 1$ always holds; check load sign convention $(Z_L - Z_0)/(Z_L + Z_0)$.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
  {
    id: 'trick-208-uni-cmplx-transcendental',
    code: '208',
    level: 'university',
    categoryKey: 'complex',
    category: { vi: 'Số phức & Giải tích Phức ĐH', en: 'Complex Analysis (Uni)' },
    modeFocus: 'CMPLX',
    speedTag: 'uni',
    title: {
      vi: 'Giải tích Phức: Tính giá trị chính hàm siêu việt phức e^z, ln(z), sin(z), z^w (như i^i) trong CMPLX',
      en: 'Complex Analysis: Principal Values of e^z, ln(z), sin(z), z^w (e.g. i^i) in CMPLX',
    },
    trigger: {
      vi: 'Tính giá trị chính của lũy thừa phức $i^i$, logarit phức $\\ln(-1)$, hoặc hàm lượng giác biến phức $\\sin(1+i), \\cos(2i)$ môn Giải tích phức.',
      en: 'Compute principal values of $i^i$, $\\ln(-1)$, $e^{z}$, and complex trig $\\sin(z), \\cos(z)$ directly.',
    },
    magicNumbers: {
      vi: ['Bắt buộc bật RAD!', 'i^i = 0.20788 (e^(−π/2))', 'ln(-1) = πi, sin(1+i)'],
      en: ['Must use RAD mode!', 'i^i = 0.20788 (e^(−π/2))', 'ln(-1) = πi, sin(1+i)'],
    },
    keySequence: ['KEY_MODE', 'KEY_2', 'KEY_I', 'KEY_POW', 'KEY_I', 'KEY_EXE'],
    procedure: {
      vi: 'Chuyển sang **`RAD`** (`SHIFT + MENU → 2`). Trong `CMPLX`, gõ thẳng `i^i =` $\\Rightarrow$ **`0.207879576`** (chính xác $e^{-\\pi/2}$); gõ `ln(-1) =` $\\Rightarrow$ **`3.14159265i`** ($\\pi i$); gõ `sin(1+i) =` $\\Rightarrow$ **`1.29846 + 0.63496i`**!',
      en: 'Switch to **`RAD`** (`SHIFT + MENU → 2`). In `CMPLX`, evaluate `i^i = 0.20788` ($e^{-\\pi/2}$), `ln(-1) = 3.14159i` ($\\pi i$), and `sin(1+i) = 1.29846 + 0.63496i`.',
    },
    trapWarning: {
      vi: 'Giá trị trả về là **nhánh chính (Principal Value)** với $\\text{Arg}(z) \\in (-\\pi; \\pi]$ — để lấy mọi nhánh của $\\ln(z)$ hoặc $i^i$, nhớ cộng thêm $2k\\pi i$ vào $\\ln(z)$!',
      en: 'Outputs represent the **principal branch** ($\\text{Arg}(z) \\in (-\\pi, \\pi]$); add $+2k\\pi i$ inside $\\ln$ for multivalued branches.',
    },
    linkedProblemId: 'hs-06-complex-modulus',
  },
  {
    id: 'trick-209-uni-phys-reciprocal-xinv',
    code: '209',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý & Kỹ thuật điện', en: 'Physics & Electrical Engineering' },
    modeFocus: 'COMP',
    speedTag: 'fast',
    title: {
      vi: 'Phím nghịch đảo x⁻¹ (SHIFT + x^□): Tiêu cự thấu kính, Điện trở song song & Khối lượng rút gọn',
      en: 'Reciprocal Key x⁻¹: Thin Lens Formula, Parallel Resistors & Reduced Mass in 1 Line',
    },
    trigger: {
      vi: 'Tính công thức dạng tổng nghịch đảo $\\frac{1}{X} = \\frac{1}{A} + \\frac{1}{B} + \\frac{1}{C}$ (điện trở mắc song song, tụ nối tiếp, tiêu cự thấu kính, khối lượng rút gọn $\\mu$).',
      en: 'Evaluate harmonic/reciprocal combinations $(A^{-1} + B^{-1} + C^{-1})^{-1}$ in one keystroke sequence without fractions.',
    },
    magicNumbers: {
      vi: ['SHIFT + x^□ (tức ^(-1))', '(20⁻¹ + 30⁻¹)⁻¹ = 12', '(100⁻¹ + 150⁻¹ + 300⁻¹)⁻¹ = 50'],
      en: ['SHIFT + x^□ (i.e. ^(-1))', '(20⁻¹ + 30⁻¹)⁻¹ = 12', '(100⁻¹ + 150⁻¹ + 300⁻¹)⁻¹ = 50'],
    },
    keySequence: ['KEY_LPAREN', 'KEY_2', 'KEY_0', 'KEY_SHIFT', 'KEY_POW', 'KEY_ADD', 'KEY_3', 'KEY_0', 'KEY_SHIFT', 'KEY_POW', 'KEY_RPAREN', 'KEY_SHIFT', 'KEY_POW', 'KEY_EXE'],
    procedure: {
      vi: 'Thay vì gõ nhiều tầng phân số $\\frac{1}{\\frac{1}{A}+\\frac{1}{B}}$, dùng phím `SHIFT + x^□` (`^(-1)`): thấu kính $d=20, d\'=30 \\Rightarrow$ gõ `(20^(-1)+30^(-1))^(-1)` = **`12`**; 3 điện trở `100, 150, 300 Ω` mắc song song $\\Rightarrow$ `(100^(-1)+150^(-1)+300^(-1))^(-1)` = **`50 Ω`**!',
      en: 'Replace nested fractions with `SHIFT + x^□` (`^(-1)`): thin lens `(20^(-1)+30^(-1))^(-1) = 12`, and parallel resistors `(100^(-1)+150^(-1)+300^(-1))^(-1) = 50 Ω`.',
    },
    trapWarning: {
      vi: 'Rất hay quên bấm dấu **`^(-1)` ngoài ngoặc** cuối cùng khiến kết quả ra $1/R_{\\text{eq}}$ thay vì $R_{\\text{eq}}$!',
      en: 'Do not forget the outer **`^(-1)`** after the closing parenthesis!',
    },
    linkedProblemId: 'hs-01-calc-log',
  },
  {
    id: 'trick-210-uni-phys-relativity-lorentz',
    code: '210',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý & Kỹ thuật điện', en: 'Physics & Electrical Engineering' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Vật lý Hiện đại: Hệ số Lorentz γ = (1−β²)⁻¹/² & Động năng tương đối tính (MeV) với CODATA',
      en: 'Modern Physics: Lorentz Factor γ & Relativistic Kinetic Energy (MeV) via CODATA',
    },
    trigger: {
      vi: 'Bài toán Thuyết tương đối hẹp: tính hệ số Lorentz $\\gamma$, giãn nở thời gian, co độ dài, hoặc động năng $E_k = (\\gamma - 1)m_0 c^2$ theo MeV.',
      en: 'Compute Lorentz factor $\\gamma$ and relativistic kinetic energy in MeV using exact CODATA constants.',
    },
    magicNumbers: {
      vi: ['γ = 1/√(1 − β²) → STO A', 'SHIFT + 7 (m_e, c₀, eV)', '(A−1)·m_e·c₀² / (10⁶·eV)'],
      en: ['γ = 1/√(1 − β²) → STO A', 'SHIFT + 7 (m_e, c₀, eV)', '(A−1)·m_e·c₀² / (10⁶·eV)'],
    },
    keySequence: ['KEY_FRAC', 'KEY_1', 'KEY_RIGHT', 'KEY_SQRT', 'KEY_1', 'KEY_SUB', 'KEY_0', 'KEY_DOT', 'KEY_8', 'KEY_SQR', 'KEY_EXE', 'KEY_STO', 'KEY_NEG'],
    procedure: {
      vi: 'Với electron chuyển động ở $v = 0.8c$: bấm `1/sqrt(1 - 0.8^2) =` **`5/3`** (`STO A`). Mở `SHIFT + 7 (CODATA)` chèn `me`, `c0`, `eV`, bấm `(A - 1) * me * c0^2 / (10^6 * eV) =` ra ngay động năng **`0.3407 MeV`**!',
      en: 'For an electron at $v = 0.8c$, compute $\\gamma = 1/\\sqrt{1-0.8^2} = 5/3$ (`STO A`). Insert `me, c0, eV` via `SHIFT + 7` and evaluate `(A-1)*me*c0^2 / (10^6*eV) = 0.3407 MeV`.',
    },
    trapWarning: {
      vi: 'Đừng nhầm năng lượng **toàn phần** $E = \\gamma m_0 c^2$ với **động năng** $E_k = (\\gamma - 1)m_0 c^2$ — luôn kiểm xem đề hỏi $E$ hay $E_k$!',
      en: 'Distinguish **total energy** $\\gamma m_0 c^2$ from **kinetic energy** $(\\gamma - 1) m_0 c^2$.',
    },
    linkedProblemId: 'uni-09-pol-rec-phasor',
  },
  {
    id: 'trick-211-uni-chem-nernst-arrhenius',
    code: '211',
    level: 'university',
    categoryKey: 'physics_ee',
    category: { vi: 'Vật lý, Hóa & Kỹ thuật', en: 'Physics, Chem & Engineering' },
    modeFocus: 'COMP',
    speedTag: 'uni',
    title: {
      vi: 'Hóa lý: Phương trình Nernst điện hóa & Arrhenius (k = Ae^(−Ea/RT)) dùng R, F (SHIFT+7)',
      en: 'Physical Chemistry: Nernst Cell Potential & Arrhenius Equation via Exact CODATA R, F',
    },
    trigger: {
      vi: 'Tính thế điện cực / sức điện động pin theo phương trình Nernst ở nhiệt độ $T$ bất kỳ ($\\ne 298\\text{ K}$) hoặc năng lượng hoạt hóa $E_a$ trong động hóa học.',
      en: 'Evaluate electrochemical Nernst potentials at arbitrary $T \\ne 298\\text{ K}$ or Arrhenius activation energies using exact `R` and `F`.',
    },
    magicNumbers: {
      vi: ['SHIFT + 7 → R, F', 'E = E° − (R·T/(n·F))·ln(Q)', 'Dùng ln (tự nhiên), T tính theo K'],
      en: ['SHIFT + 7 → R, F', 'E = E° − (R·T/(n·F))·ln(Q)', 'Use natural ln, T in Kelvin'],
    },
    keySequence: ['KEY_1', 'KEY_DOT', 'KEY_1', 'KEY_SUB', 'KEY_SHIFT', 'KEY_7'],
    procedure: {
      vi: 'Pin có $E^\\circ = 1.10\\text{ V}, n = 2, Q = 10$ hoạt động ở $T = 310\\text{ K}$ ($37^\\circ\\text{C}$): gọi `R` (`8.31446`) và `F` (`96485.33`) từ `SHIFT + 7 (CODATA)`, bấm `1.10 - (R * 310 / (2 * F)) * ln(10) =` **`1.0692 V`** (sạch sai số thay vì dùng công thức rút gọn `0.0592` chỉ đúng ở $298\\text{ K}$)!',
      en: 'For $E^\\circ=1.10\\text{ V}, n=2, Q=10$ at $T=310\\text{ K}$ ($\\ne 298\\text{ K}$), insert `R` and `F` via `SHIFT + 7` and evaluate `1.10 - (R*310/(2*F))*ln(10) = 1.0692 V`.',
    },
    trapWarning: {
      vi: 'Công thức chuẩn dùng **`ln(Q)`** đi với `RT/(nF)`; nếu đổi sang `log₁₀(Q)` phải nhân thêm $\\ln(10) \\approx 2.3026$, và luôn đổi nhiệt độ từ `°C` sang **Kelvin** (`+ 273.15`)!',
      en: 'Pair `RT/(nF)` with natural **`ln(Q)`** (not `log10`), and always convert Celsius to **Kelvin** (`+ 273.15`).',
    },
    linkedProblemId: 'hs-04-solve-sto',
  },
  {
    id: 'trick-212-uni-cs-bigo-crossover',
    code: '212',
    level: 'university',
    categoryKey: 'cs_basen',
    category: { vi: 'Toán rời rạc & Tin học', en: 'Discrete Math & CS' },
    modeFocus: 'TABLE',
    speedTag: 'uni',
    title: {
      vi: 'Phân tích thuật toán (DSA): Tìm điểm cắt độ phức tạp n₀ (O(n log₂ n) vs O(n²)) bằng TABLE + SOLVE',
      en: 'Algorithm Analysis (DSA): Find Asymptotic Crossover n₀ via Dual TABLE + SOLVE',
    },
    trigger: {
      vi: 'So sánh hai thuật toán có số phép toán $T_1(n)$ và $T_2(n)$ (như $100n\\log_2 n$ vs $n^2$ hay $8n^2$ vs $64n\\log_2 n$), hỏi từ kích thước dữ liệu $n_0$ nào thì thuật toán 1 nhanh hơn.',
      en: 'Locate the crossover input size $n_0$ where an $O(n\\log_2 n)$ algorithm outperforms an $O(n^2)$ algorithm.',
    },
    magicNumbers: {
      vi: ['TABLE f(X) & g(X) định vị miền', 'SOLVE với đoán x₀ LỚN (1000)', 'Tránh nghiệm tầm thường n ≈ 1'],
      en: ['TABLE f(X) & g(X) locate interval', 'SOLVE with LARGE seed x₀ (1000)', 'Avoid trivial root n ≈ 1'],
    },
    keySequence: ['KEY_MODE', 'KEY_8', 'KEY_1', 'KEY_0', 'KEY_0', 'KEY_X', 'KEY_LOGBASE', 'KEY_2', 'KEY_RIGHT', 'KEY_X', 'KEY_EXE', 'KEY_X', 'KEY_SQR', 'KEY_EXE'],
    procedure: {
      vi: 'Quét song song trong `TABLE`: `f(X) = 100*X*logBase(2, X)` và `g(X) = X^2` từ `100` đến `1200` (`Step = 100`) thấy hai cột đảo chiều ngay sát `1000` (`996578 < 1000000`). Sang `COMP`, chạy `SOLVE` cho `100*X*logBase(2, X) = X^2` với đoán **`X₀ = 1000`** $\\Rightarrow$ **`n₀ = 996.0002`**, tức là từ **`n ≥ 997`** thuật toán $O(n\\log_2 n)$ nhanh hơn!',
      en: 'Scan `f(X)=100*X*logBase(2,X)` vs `g(X)=X^2` in `TABLE` (`100..1200, Step=100`) to spot the flip near `1000`, then run `SOLVE` from large guess **`X₀ = 1000`** to get **`n₀ = 996.0002`** (so $n \\ge 997$ is faster).',
    },
    trapWarning: {
      vi: 'Bẫy `SOLVE` rất hay gặp: nếu đoán nhỏ `X₀ = 1` hoặc `5`, máy sẽ hội tụ vào nghiệm tầm thường bên trái **`n ≈ 1.007`** thay vì ngưỡng tiệm cận `n₀ = 996`!',
      en: 'Starting `SOLVE` near `X₀ = 1` traps convergence on the trivial left crossing `n ≈ 1.007` — always locate the asymptotic crossover in `TABLE` first!',
    },
    linkedProblemId: 'hs-14-table-dual-fg',
  },
];
