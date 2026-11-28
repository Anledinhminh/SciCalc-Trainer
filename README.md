# SciCalc-Trainer

> **Tiếng Việt:** Dự án giáo dục mã nguồn mở độc lập (**MIT License**), chạy tĩnh 100% phía trình duyệt, giúp học sinh THPT và sinh viên Đại học luyện tập kỹ năng giải nhanh toán trắc nghiệm bằng máy tính khoa học theo cơ chế **tương tác 2 chiều**.
>
> **English:** An independent, 100% clean-room open-source (**MIT License**) static web application providing a full **13-mode scientific calculator simulator** synchronized two-way with bilingual (**VI / EN**) step-by-step High School & University math walkthroughs.

> **Miễn trừ pháp lý / Legal Disclaimer:** Dự án giáo dục mã nguồn mở độc lập, **không liên kết hay đại diện cho CASIO Computer Co., Ltd.** hay bất kỳ nhà sản xuất thiết bị tính toán vật lý nào. Xem chi tiết tại [LEGAL.md](./LEGAL.md).

---

## Tính năng nổi bật / Key Features

- **13 chế độ máy tính khoa học hoạt động thật (Clean-Room TypeScript Engine):**
  1. `COMP`: Biểu thức tự nhiên (KaTeX), `S⇔D` (phân số/căn/$\pi$), biến nhớ `A–F, X, Y, Ans`, **`CALC`**, **`SOLVE`** (Newton-Raphson + fallback), **$\frac{d}{dx}$**, **$\int_a^b$** (Adaptive Gauss-Legendre), **$\sum$**, **$\prod$**, `FACT`, `GCD/LCM`, `nCr/nPr`, **47 hằng số vật lý** & **40 đổi đơn vị**.
  2. `CMPLX`: Số phức đầy đủ ($a+bi \leftrightarrow r\angle\theta$, `Abs`, `Arg`, `Conjg`, `ReP`, `ImP`).
  3. `BASE_N`: Tính toán & chuyển đổi đồng thời `DEC / HEX / BIN / OCT` + phép toán bit (`AND, OR, XOR, XNOR, NOT, NEG`).
  4. `MATRIX`: Ma trận tới **4×4** (`Det`, `Inv`, `A×B`, `A±B`, `Trn`, `Rank`).
  5. `VECTOR`: Véc-tơ 2D/3D Oxyz (Tích có hướng `Cross`, tích vô hướng `Dot`, `Angle`, `Abs`, `UnitV`).
  6. `STAT`: Thống kê 1 biến, **mẫu số liệu ghép nhóm** ($Q_1, M_e, Q_3, \bar{x}, \sigma, s$), và hồi quy 2 biến (Tuyến tính, Bậc 2, Mũ, Logarit).
  7. `DIST`: Phân phối xác suất chuẩn (`Normal PD/CD/Inv`), Nhị thức (`Binomial`), Poisson, Student-$t$ (dùng `jstat`).
  8. `TABLE`: Bảng giá trị $f(x), g(x)$ tự động đánh dấu **MAX / MIN** và đếm **số lần đổi dấu (nghiệm)**.
  9. `EQN`: Hệ phương trình tuyến tính 2–4 ẩn & Phương trình đa thức bậc 2, 3, 4 (kể cả nghiệm phức và tọa độ cực trị).
  10. `INEQ`: Bất phương trình đa thức bậc 2, 3, 4 biểu diễn khoảng nghiệm KaTeX.
  11. `SPREADSHEET`: Bảng tính mini 5 cột × 45 dòng hỗ trợ công thức truy hồi (`=2*A1+1`, `=SUM(A1:A5)`).
  12. `RATIO` & `VERIFY`: Giải tỉ lệ thức & kiểm chứng Đúng/Sai đẳng thức/bất đẳng thức.
- **Tương tác 2 chiều, Kho Trick Lỏ & Bấm mẫu tự động (Auto-Play):**
  - Tự động phát sáng phím kế tiếp (**Pulse Highlight**) theo `keyId` và chuyển sang phím tiếp theo khi người dùng bấm đúng.
  - Chế độ **Xem máy tự bấm** với 4 mức tốc độ (`0.25×`, `0.5×`, `1×`, `1.5×`) + nút **Đồng bộ về đầu bước** + **Chế độ tự do (Free Sandbox)**.
  - Tab **Kho Tài Liệu Trick Lỏ (108 công thức thực chiến — từ cơ bản 5–10s đến 45+ trick VDC 9+ & Đại học STEM)** đặt cạnh máy tính trực tiếp: bộ lọc theo cấp độ (`VDC 9+`, `Vận dụng 8+`, `Nhanh 5–10s`, `Đại học`), dấu hiệu nhận diện, số thử đặc biệt (`10⁶`, `10⁻⁵`, `1.2`, `100`, `e^A+FACT`, `z = z₀+R∠θ`), chuỗi phím, cảnh báo bẫy đề thi và nút nhảy 1-click vào bài thực hành.
  - Hỗ trợ gõ trực tiếp từ bàn phím vật lý (`0-9`, `+-*/`, `Enter`, `Backspace`, `Esc`, mũi tên).
- **Song ngữ VI / EN & Thiết kế Editorial + Công nghiệp Sạch:**
  - Chuyển đổi tức thì **Tiếng Việt / English**, và chuyển đổi giao diện **Dark Industrial** ↔ **Light Braun**.
  - Kho **26 bài toán mẫu song ngữ sạch** phủ cả **THPT** (16 bài) và **Đại học** (10 bài) trên đủ các chế độ cốt lõi.

---

## Cài đặt & Chạy Local / Local Development

```bash
git clone https://github.com/Anledinhminh/SciCalc-Trainer.git
cd SciCalc-Trainer
npm install
npm run dev
```

### Chạy kiểm thử tự động & Build / Testing & Build

```bash
# Chạy toàn bộ 44 bài kiểm thử (13 chế độ + auto-replay kiểm định chuỗi phím & KaTeX cho cả 26 đề JSON + 108 Trick)
npm test

# Kiểm tra TypeScript và build bản tĩnh cho GitHub Pages
npm run build
```

---

## Đóng góp thêm bài tập bằng file JSON / Contributing Problems

Kho bài tập nằm hoàn toàn ở dạng file JSON tĩnh trong `src/data/problems/`.
1. Đọc kỹ nguyên tắc nguồn đề sạch trong [CONTRIBUTING.md](./CONTRIBUTING.md).
2. Tạo file JSON mới theo schema `src/types/problem.ts` (đầy đủ `vi` và `en`).
3. Đăng ký bài vào `src/data/problems/index.ts`.
4. Chạy `npm test` — bộ test `tests/problems-replay.test.ts` sẽ tự động bấm lại toàn bộ chuỗi `expectedKeys` của bạn trên lõi máy tính thật để kiểm chứng độ chính xác 100%!

---

## Tài liệu Kiến trúc & Pháp lý / Architecture & Legal

- [docs/RESEARCH.md](./docs/RESEARCH.md) — Nghiên cứu tính năng, thư viện mã nguồn mở tái sử dụng và thiết kế UI công nghiệp.
- [LICENSE](./LICENSE) — MIT License.
- [LEGAL.md](./LEGAL.md) — Tuyên bố pháp lý, Trade Dress và miễn trừ trách nhiệm.
- [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) — Danh sách thư viện mã nguồn mở sử dụng.
