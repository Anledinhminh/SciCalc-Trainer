# Chuẩn Hóa Repository Công Nghiệp & Kiến Trúc Deploy Production

> **Dự án:** `SciCalc-Trainer` (`SC-X1 SCIENTIFIC`) — 100% Clean-Room Open-Source (MIT)  
> **Phạm vi tài liệu:** Nghiên cứu, kiểm toán hiện trạng (tại commit `0c9f3db`) và đề xuất phương án chuẩn hóa repo lên mức **Production-Ready** trước khi triển khai thực tế.  
> **Nguyên tắc bất biến:** Giữ nguyên clean-room 100% (không nhãn hiệu độc quyền), giữ **44/44 Vitest PASS** (`npm test`) và **`tsc -b && vite build` 0 lỗi, 0 cảnh báo**.

---

## 1. Kiểm Toán Hiện Trạng Repository (Baseline Audit)

Trước khi đề xuất giải pháp, các thông số thực tế dưới đây được đo trực tiếp từ mã nguồn và bản build `dist/` tại commit `0c9f3db`:

### 1.1. Stack & Môi trường thực tế
- **Runtime / Package Manager:** `package.json` chưa khai báo `engines` và chưa có `.nvmrc`. `.github/workflows/deploy.yml` đang chạy Node `22` (máy local chạy Node `24.14.0`).
- **Core Dependencies:** React `^18.3.1`, TypeScript `^5.7.2`, Vite `^6.1.0`, Tailwind CSS `^4.0.9`, Zustand `^5.0.2`, KaTeX `^0.16.11`, `mathjs` `^14.0.1`, `fraction.js` `^5.2.0`, `jstat` `^1.9.6`.
- **Phát hiện sai lệch & dư thừa cần xử lý:**
  1. **Dependency không sử dụng:** `decimal.js` (`^10.4.3`) có mặt trong `package.json`, `vite.config.ts` (`vendor-math`) và `LegalFooter.tsx`, nhưng **không được import ở bất kỳ file nào** trong `src/` hay `tests/`.
  2. **Sai lệch tài liệu:** Badge tại `README.md` đang ghi `React 19`, trong khi `package.json` dùng `react@^18.3.1`.
  3. **Base path mặc định:** `vite.config.ts` đang đặt `base: process.env.VITE_BASE_PATH || './'`. Khi deploy ở root domain (`/` trên Vercel / Cloudflare), nên chuyển mặc định sang `'/'` và chỉ override `VITE_BASE_PATH="/SciCalc-Trainer/"` cho GitHub Pages để tránh lỗi đường dẫn asset trên sub-route và OpenGraph.
  4. **Chưa có công cụ chất lượng mã nguồn:** Chưa có ESLint, Prettier, `.editorconfig`, CI kiểm tra PR (`ci.yml`), `ErrorBoundary`, headers bảo mật production, SEO OpenGraph/PWA hay template quản trị OSS.
  5. **TypeScript config:** `tsconfig.app.json` bật `strict: true` nhưng đang tắt `noUnusedLocals: false` và `noUnusedParameters: false`.

### 1.2. Đo đạc kích thước Bundle hiện tại (`dist/assets/`)

| Tệp đầu ra | Raw (KiB) | Gzip (KiB) | Phân tích nguyên nhân |
| :--- | ---: | ---: | :--- |
| `vendor-math-*.js` | **685.56** | **200.63** | `src/engine/evaluator.ts` và `src/engine/complex.ts` đều dùng `import { create, all } from 'mathjs'` — kéo toàn bộ ~250 hàm, Units, BigNumber, SparseMatrix không dùng + gộp chung `jstat` (chỉ dùng cho MODE 7 `DIST`). |
| `index-*.js` | **427.94** | **121.26** | Gộp tĩnh `TrickVault.tsx` (18 kB) + 7 module `src/data/tricks/part1..7` (**~172 kB** raw TS) + 26 bài JSON (~84 kB) ngay ở First Load dù màn hình mặc định là `Guided Trainer`. |
| `vendor-katex-*.js` | **254.96** | **75.37** | Thư viện render toán học cốt lõi, đã tách chunk tốt. |
| `vendor-react-*.js` | **149.46** | **47.26** | React 18 + ReactDOM + Zustand + Lucide icons. |
| `index-*.css` | **67.17** | **16.54** | Tailwind CSS v4 + `katex.min.css`. |
| **Tổng Initial Payload** | **1,585.09** | **461.06** | Toàn bộ 461 KiB gzip tải ngay lần mở trang đầu tiên (chưa tính các file font `.woff2` của KaTeX & Google Fonts). |

---

## 2. So Sánh Nền Tảng Deploy: Vercel vs Cloudflare Pages (và Cloudflare Workers Static Assets)

`SciCalc-Trainer` là **SPA tĩnh 100% không backend**, đối tượng sử dụng trọng tâm là **học sinh THPT & sinh viên Đại học tại Việt Nam** (đặc biệt dễ bùng nổ truy cập theo mùa thi THPT Quốc gia & giữa/cuối kỳ đại học).

### 2.1. Bảng so sánh chi tiết

| Tiêu chí | Vercel (Hobby — Free) | Cloudflare Pages (Free) | Cloudflare Workers Static Assets (Free)* |
| :--- | :--- | :--- | :--- |
| **Băng thông (Bandwidth)** | **100 GB / tháng** (Fast Data Transfer). Vượt giới hạn sẽ **tạm ngưng site** tới chu kỳ sau (không cho mua thêm trên Hobby). | **Không giới hạn (Unlimited)** băng thông & static requests. | **Không giới hạn (Unlimited)** băng thông & static requests (asset tĩnh không tốn quota Worker). |
| **Giới hạn Requests** | 1,000,000 CDN requests / tháng. | Không giới hạn cho tệp tĩnh. | Không giới hạn cho tệp tĩnh (100k req/ngày nếu có dynamic Worker). |
| **Giới hạn Build / Deploy** | 100 deploys / ngày, 10 GB storage preview. | 500 builds / tháng (1 concurrent, tối đa 20 phút/build), tối đa 20,000 files, 25 MiB/file. | **3,000 phút build / tháng** (Workers Builds). |
| **Điều khoản thương mại (Free)** | **Cấm tuyệt đối mục đích thương mại** (nếu nhận tài trợ/gắn dịch vụ thương mại bắt buộc lên Pro \$20/seat/tháng). | **Cho phép sử dụng thương mại** ngay trên gói Free. | **Cho phép sử dụng thương mại** ngay trên gói Free. |
| **Edge PoPs tại Việt Nam** | **Không có PoP tại VN.** Traffic đi Anycast tới **Singapore (`sin1`)** hoặc Hong Kong (`hkg1`). | **Có 2 PoP trực tiếp tại Việt Nam: Hà Nội (HAN) & TP.HCM (SGN)**, peering trực tiếp Viettel, VNPT, FPT. | **Có 2 PoP trực tiếp tại Việt Nam: Hà Nội (HAN) & TP.HCM (SGN)**, cùng mạng Anycast toàn cầu. |
| **Độ trễ thực tế tại VN (TTFB)** | ~25–55 ms lúc mạng ổn; tăng lên **150–300+ ms** khi đứt cáp quang biển đi Singapore. | **~10–35 ms** phục vụ trực tiếp từ biên trong nước; ổn định cao kể cả khi cáp biển quốc tế trục trặc. | **~10–35 ms** phục vụ trực tiếp từ biên trong nước. |
| **Preview Deployments** | Tự động tạo URL preview cho mỗi PR + bot comment trên GitHub rất trực quan, Instant Rollback. | Tự động tạo URL preview cho mỗi nhánh/PR (`*.pages.dev`) + GitHub Check Runs, Instant Rollback. | Hỗ trợ Preview URLs theo branch/PR (Workers Builds), Instant Rollback & Gradual Deployments. |
| **Cấu hình Headers & SPA Routing** | 1 tệp `vercel.json` ở root (`headers`, `rewrites`, `cleanUrls`). | `public/_headers` (CSP + Cache) + `public/_redirects` (`/* /index.html 200`). | `wrangler.jsonc` (`not_found_handling: "single-page-application"`) + vẫn hỗ trợ `public/_headers`. |
| **Analytics miễn phí** | Web Analytics miễn phí có giới hạn quota. | Cloudflare Web Analytics miễn phí không giới hạn, không dùng cookie (chuẩn privacy). | Cloudflare Web Analytics + Workers Observability miễn phí. |
| **Lộ trình nền tảng** | Chủ lực (tối ưu sâu cho Next.js & Full-stack). | Duy trì ổn định (maintenance mode cho tính năng mới, phù hợp SPA tĩnh truyền thống). | **Định hướng chủ lực của Cloudflare** cho cả static SPA và full-stack từ 2025–2026. |

> *Ghi chú về hệ sinh thái Cloudflare:* Hiện Cloudflare khuyến nghị dự án mới cân nhắc **Cloudflare Workers Static Assets** thay cho Pages truyền thống vì hạn mức build rộng hơn (3,000 phút/tháng) và cùng hỗ trợ `public/_headers`. Tuy nhiên, **Cloudflare Pages** vẫn hoạt động hoàn hảo, thiết lập 0-code trên giao diện web (chỉ cần kết nối GitHub repo, build command `npm run build`, output `dist`, không bắt buộc cài `wrangler`).

### 2.2. Bảo mật CSP với KaTeX, Tailwind CSS v4 & Google Fonts (Chung cho cả 2 nền tảng)

Phân tích mã nguồn thực tế (`src/components/common/KatexMath.tsx`, `src/App.tsx`, `src/index.css`, `index.html`):
- **Scripts:** Toàn bộ mã JS chạy qua Vite ES modules (`'self'`). Không dùng `eval()`, `new Function()` hay inline `<script>` → có thể khóa chặt **`script-src 'self'`** (không cần `'unsafe-inline'`, không `'unsafe-eval'`).
  - *Lưu ý thiết kế:* Không chèn inline `<script>` chống FOUC vào `index.html` (sẽ phá vỡ `script-src 'self'`); giữ mặc định `class="dark"` trên `<html>` và đồng bộ qua JS module.
- **Styles:** KaTeX (`katex.renderToString`) và React inline style (`style={{ color: 'var(--accent)' }}`) sinh thuộc tính `style="..."` trên DOM, đồng thời tải stylesheet từ Google Fonts → cần **`style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`**.
- **Fonts:** KaTeX fonts nằm ở `/assets/*.woff2` (`'self'`), Google Fonts nằm ở `https://fonts.gstatic.com` → **`font-src 'self' https://fonts.gstatic.com data:`**.
- **Images & Media:** Chỉ dùng SVG local (`'self'`) và `data:` URI; âm phím dùng Web Audio API (không tải file âm thanh ngoài) → **`img-src 'self' data:`**.
- **Network (`connect-src`):** Ứng dụng chạy 100% client-side, không gọi API bên ngoài → khóa chặt **`connect-src 'self'`**.
- **Chống Clickjacking & Injection:** `default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`.

### 2.3. Khuyến nghị triển khai

- **Khuyến nghị #1 (Ưu tiên cao nhất): Cloudflare Pages** *(hoặc Cloudflare Workers Static Assets nếu muốn đồng bộ chuẩn mới nhất của Cloudflare).*
  - **Lý do quyết định:**
    1. **Băng thông miễn phí không giới hạn** — với một ứng dụng giáo dục miễn phí cho học sinh Việt Nam, tránh hoàn toàn rủi ro bị "tắt đèn" khi bài chia sẻ viral trên mạng xã hội hoặc vào cao điểm ôn thi.
    2. **2 PoP tại Hà Nội & TP.HCM** — tải `vendor-math` + KaTeX fonts gần như tức thì (~10–35 ms), không bị ảnh hưởng nặng khi đứt cáp quang biển.
    3. **An toàn pháp lý & mở rộng lâu dài** — không vướng giới hạn "strictly non-commercial" của Vercel Hobby nếu sau này cộng đồng nhận tài trợ (GitHub Sponsors) hay gắn tên miền tổ chức giáo dục.
    4. **Cấu hình siêu sạch:** Chỉ cần `public/_headers` + `public/_redirects` (nếu dùng Pages) hoặc thêm `wrangler.jsonc` ~12 dòng (nếu dùng Workers Static Assets).
- **Khuyến nghị #2 (Thay thế): Vercel** — chọn nếu bạn đã dùng quen Vercel cho các dự án khác, muốn tận hưởng PR comment bot & DX nhanh nhất và xác định dự án thuần cá nhân phi thương mại dưới 100 GB/tháng. Cấu hình chỉ cần 1 tệp `vercel.json` gọn gàng ở root.
- **Cách tổ chức cấu hình sạch trong Repo:** Sau khi bạn chốt 1 nền tảng, ta chỉ commit bộ cấu hình chính thức của nền tảng đó (tránh chồng chéo giữa `vercel.json` và `_headers`/`_redirects`), đồng thời chuyển `.github/workflows/deploy.yml` (GitHub Pages) sang chế độ chạy thủ công (`workflow_dispatch`) hoặc gỡ bỏ theo ý bạn để tránh 2 luồng deploy song song.

---

## 3. Kế Hoạch Chuẩn Hóa Kỹ Thuật Theo Chuẩn Công Nghiệp (6 Trụ Cột)

### Trụ cột 1 — Lint, Format, Runtime Pinning & Git Hooks

| Hạng mục | Công cụ / Tệp đề xuất | Mục đích & Chuẩn áp dụng |
| :--- | :--- | :--- |
| **ESLint 9 (Flat Config)** | `eslint.config.js` | Dùng `@eslint/js`, `typescript-eslint` (`recommended`), `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-jsx-a11y`, `eslint-config-prettier`. Quét toàn bộ `src/` và `tests/`. |
| **Prettier** | `.prettierrc`, `.prettierignore` | Thống nhất format (`singleQuote: true`, `semi: true`, `printWidth: 100`, `trailingComma: "es5"`), khớp phong cách mã nguồn hiện tại để không tạo diff ồn. |
| **EditorConfig** | `.editorconfig` | Khóa `utf-8`, `lf`, `indent_size = 2`, `trim_trailing_whitespace = true`, `insert_final_newline = true` cho mọi IDE (VS Code, WebStorm, Neovim). |
| **Node Version Pinning** | `.nvmrc` + `package.json#engines` | Ghim Node `22` (LTS) trong `.nvmrc` và `"engines": { "node": ">=20.19.0", "npm": ">=10.0.0" }` khớp yêu cầu Vite 6. |
| **Scripts chuẩn hóa** | `package.json#scripts` | Bổ sung `typecheck` (`tsc -b --noEmit`), `lint`, `lint:fix`, `format`, `format:check`, `check` (chạy nối tiếp `lint` → `typecheck` → `test` → `build`). |
| **Git Hooks *(tùy chọn)*** | `husky` + `lint-staged` | Tự động chạy `eslint --fix` và `prettier --write` chỉ trên các file staged trước khi commit (< 2 giây). |
| **Siết TypeScript *(tùy chọn)*** | `tsconfig.app.json` | Bật `noUnusedLocals: true` và `noUnusedParameters: true` sau khi dọn sạch biến thừa. |

---

### Trụ cột 2 — CI/CD Chuẩn Hóa (`.github/workflows/ci.yml`)

Tách riêng quy trình **Kiểm định chất lượng (CI)** khỏi quy trình **Deploy**, chạy tự động trên mọi `push` vào `main` và mọi `pull_request`:

```text
PR / Push to main
  ├── Job 1: lint        → npm run lint && npm run format:check
  ├── Job 2: typecheck   → npm run typecheck (tsc -b)
  ├── Job 3: test        → npm test (44/44 Vitest: 13 modes + 26 replay + 108 tricks KaTeX)
  └── Job 4: build       → npm run build + Bundle Size Budget Check (Node script kiểm tra gzip limit)
```

- Bật `concurrency` với `cancel-in-progress: true` cho PR để tiết kiệm phút GitHub Actions.
- Pin quyền tối thiểu (`permissions: contents: read`) theo nguyên tắc **Least Privilege**.
- **Bundle Size Guard (không cần thêm dependency ngoài):** Script nhỏ (`scripts/check-bundle-size.mjs`) đọc trực tiếp thư mục `dist/assets/`, in bảng Raw + Gzip vào `GITHUB_STEP_SUMMARY` và báo lỗi nếu `index-*.js` hoặc `vendor-math-*.js` vượt ngưỡng ngân sách định trước.

---

### Trụ cột 3 — Tối Ưu Hiệu Năng, Bundle & Độ Bền Runtime (Mục tiêu Lighthouse ≥ 95)

| Hạng mục tối ưu | Hiện trạng | Giải pháp kỹ thuật | Tác động ước tính |
| :--- | :--- | :--- | :--- |
| **1. Lazy-load `TrickVault` + 7 module Trick** | Gộp tĩnh ~190 kB raw vào `index-*.js` | Dùng `React.lazy(() => import('./components/tricks/TrickVault'))` + `<Suspense fallback={<TrickVaultSkeleton />}>` trong `App.tsx`. Giữ nguyên `src/data/tricks.ts` để Vitest import bình thường. | Giảm `index-*.js` từ **428 KiB → ~235 KiB raw** (**-45%**, tiết kiệm ~55 KiB gzip ở First Load). |
| **2. Tối ưu `vendor-math` & dọn `decimal.js`** | `685.56 KiB` raw (`200.63 KiB` gzip), 2 instance `create(all)` + `decimal.js` thừa | (a) Gỡ `decimal.js` không dùng khỏi `package.json`, `vite.config.ts`, `LegalFooter.tsx`, `THIRD_PARTY_NOTICES.md`.<br>(b) Hợp nhất `mathjs` dùng selective factory dependencies (chỉ nạp parser + số thực/số phức cần thiết thay vì `all` 250 hàm) hoặc tách `jstat` thành chunk `vendor-dist`. Kiểm chứng nghiêm ngặt qua 44/44 Vitest. | Giảm `vendor-math` dự kiến **35%–55%** (xuống ~300–430 KiB raw / ~95–130 KiB gzip). |
| **3. Tối ưu tải Google Fonts (LCP / CLS)** | `<link rel="stylesheet">` chặn render (render-blocking) cho 3 họ font | Giữ `preconnect`, nạp stylesheet Google Fonts theo cơ chế non-blocking hoặc tối giản weight thực dùng + `font-display: swap`; định sẵn fallback font metrics để CLS ≈ 0. | Cải thiện **FCP & LCP 200–500 ms** trên mạng 4G/di động. |
| **4. React `ErrorBoundary`** | Chưa có — lỗi runtime bất ngờ gây trắng trang | Thêm `src/components/common/ErrorBoundary.tsx` (hỗ trợ VI/EN, nút "Khôi phục ứng dụng" reset state sạch) bọc `<App />` trong `src/main.tsx`. | Không bao giờ trắng trang trên production. |
| **5. Chuẩn hóa `vite.config.ts`** | `base: process.env.VITE_BASE_PATH \|\| './'` | Đổi mặc định sang `'/'` (vẫn hỗ trợ `VITE_BASE_PATH` cho subpath), giữ `sourcemap: false` (hoặc `'hidden'` nếu cần debug sau này), cấu hình `chunkSizeWarningLimit: 500` sau khi tách chunk. | Sạch đường dẫn SPA & cảnh báo sớm nếu chunk phình to. |

---

### Trụ cột 4 — Bảo Mật & HTTP Headers Production

Áp dụng đồng nhất qua `public/_headers` (Cloudflare Pages / Workers Static Assets) hoặc `vercel.json` (Vercel):

1. **Security Headers (áp dụng cho `/*`):**
   - `Content-Security-Policy`:
     ```text
     default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
     ```
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`
   - `Cross-Origin-Opener-Policy: same-origin`
2. **Caching Strategy (tối ưu lặp truy cập):**
   - `/assets/*`: `Cache-Control: public, max-age=31536000, immutable` (Vite tạo content-hash tự động)
   - `/index.html`, `/`, `/manifest.webmanifest`: `Cache-Control: public, max-age=0, must-revalidate`
   - `/favicon.svg`, `/logo.svg`, `/og-image.png`: `Cache-Control: public, max-age=86400, stale-while-revalidate=604800`
3. **SPA Routing Fallback:**
   - Mọi đường dẫn không khớp file tĩnh trả về `/index.html` (HTTP `200`) để sẵn sàng cho deep-link/routing về sau.

---

### Trụ cột 5 — SEO, Social Preview & PWA *(Có thể bật/tắt theo nhu cầu)*

- **Meta Tags & OpenGraph / Twitter Card (`index.html`):**
  - Bổ sung `og:type`, `og:title`, `og:description`, `og:image` (ảnh PNG `1200×630` đặt tại `public/og-image.png` — vì Facebook, Zalo, Discord, X không render SVG làm ảnh xem trước), `og:locale` (`vi_VN`), `og:locale:alternate` (`en_US`), `twitter:card` (`summary_large_image`), `<link rel="canonical">`.
  - Bổ sung JSON-LD `WebApplication` / `EducationalApplication` (`applicationCategory: "EducationalApplication"`, `isAccessibleForFree: true`, `license: MIT`).
  - Khắc phục `lang` động khi chuyển VI/EN (`document.documentElement.lang = trainer.locale`) và cập nhật `<meta name="theme-color">` theo Dark/Light theme.
- **Crawler Files:**
  - `public/robots.txt` (cho phép index công khai, trỏ `Sitemap`).
  - `public/sitemap.xml` (URL chuẩn gốc).
- **PWA (Installable Web App):**
  - `public/manifest.webmanifest` (`display: standalone`, `theme_color`, `background_color`, bộ icon clean-room `SC-X1` 192×192 & 512×512 PNG + SVG).
  - *(Tùy chọn nâng cao)* Tích hợp `vite-plugin-pwa` (Workbox precache) để học sinh **mở ứng dụng và bấm máy hoàn toàn offline** sau lần truy cập đầu tiên.

---

### Trụ cột 6 — Quản Trị Repository Chuẩn Open-Source

| Tệp | Nội dung cốt lõi |
| :--- | :--- |
| `.github/ISSUE_TEMPLATE/bug_report.yml` | Form YAML chuẩn GitHub: chế độ máy (`COMP`..`VERIFY`), chuỗi phím tái hiện, kết quả thực tế vs kỳ vọng, trình duyệt/OS. |
| `.github/ISSUE_TEMPLATE/content_proposal.yml` | Form đề xuất bài tập mới hoặc Trick Lỏ mới — **bắt buộc tích cam kết Clean-Room (nguyên bản, không sao chép đề bản quyền, không dùng thương hiệu độc quyền)**. |
| `.github/ISSUE_TEMPLATE/config.yml` | Liên kết nhanh tới `LEGAL.md` và `CONTRIBUTING.md`. |
| `.github/pull_request_template.md` | Checklist bắt buộc trước khi merge: Clean-Room compliance, song ngữ VI/EN, `npm run lint`, `npm run typecheck`, `npm test` (44/44 PASS), `npm run build` (0 cảnh báo). |
| `SECURITY.md` | Quy trình báo cáo lỗ hổng bảo mật có trách nhiệm (XSS từ KaTeX/LaTeX, dependency CVE), phạm vi hỗ trợ. |
| `CHANGELOG.md` | Theo chuẩn *Keep a Changelog* + SemVer, ghi nhận mốc `v1.0.0` (13 chế độ, 26 bài tập, 108 Trick Lỏ) và `[Unreleased]`. |
| `.github/dependabot.yml` | Quét cập nhật tự động hàng tuần cho `npm` (nhóm `minor`/`patch` để tránh spam PR) và `github-actions`. |
| `README.md` *(đồng bộ nhẹ)* | Sửa badge `React 19` → `React 18`, bổ sung CI badge & mục Deploy Production. |

---

## 4. Checklist Xác Nhận Trước Khi Triển Khai (Bước 2)

Trước khi bắt đầu chỉnh sửa mã nguồn, cần xác nhận 3 nhóm lựa chọn:

1. **Nền tảng Deploy Production:**
   - [ ] **Phương án A (Khuyến nghị):** **Cloudflare Pages** (`public/_headers` + `public/_redirects`) — 0-code trên dashboard, băng thông không giới hạn, 2 PoP Hà Nội & TP.HCM.
   - [ ] **Phương án A+:** **Cloudflare Workers Static Assets** (`wrangler.jsonc` + `public/_headers`) — lộ trình mới nhất của Cloudflare, 3,000 phút build/tháng, vẫn unlimited static bandwidth.
   - [ ] **Phương án B:** **Vercel** (`vercel.json`) — DX mượt, giới hạn 100 GB/tháng & phi thương mại trên Hobby.
   - *(Xác nhận thêm: có giữ `.github/workflows/deploy.yml` GitHub Pages ở chế độ chạy tay `workflow_dispatch`, hay gỡ hẳn?)*

2. **Các hạng mục kỹ thuật cần bật:**
   - [x] **Trụ cột 1:** ESLint 9 (flat config + React Hooks + TS + a11y) + Prettier + `.editorconfig` + `.nvmrc` + `engines` *(xác nhận có cài thêm `husky` + `lint-staged` không?)*.
   - [x] **Trụ cột 2:** GitHub Actions `ci.yml` tách 4 job (`lint`, `typecheck`, `test`, `build` + kiểm soát kích thước bundle).
   - [x] **Trụ cột 3:** Lazy-load `TrickVault` + 7 module Trick, gỡ `decimal.js` thừa, tối ưu `vendor-math` (`mathjs` selective / tách `jstat`), tối ưu tải font, thêm `ErrorBoundary` song ngữ.
   - [x] **Trụ cột 4:** Security Headers (CSP chặt không `'unsafe-inline'` cho script) + Immutable Caching cho `/assets/*`.
   - [ ] **Trụ cột 5:** SEO + OpenGraph (`og-image.png` 1200×630) + `robots.txt`/`sitemap.xml` + `manifest.webmanifest` *(xác nhận có bật thêm **Offline PWA Service Worker** qua `vite-plugin-pwa` không? và tên miền dự kiến nếu có)*.
   - [x] **Trụ cột 6:** Bộ quản trị OSS (`.github/ISSUE_TEMPLATE/`, `pull_request_template.md`, `SECURITY.md`, `CHANGELOG.md`, `dependabot.yml`, đồng bộ badge `React 18` trong `README.md`).
