# cuon-sinh

Website nhà hàng Cuốn Sinh - món cuốn & lẩu, Thanh Xuân, Hà Nội (cuonsinh.com)

Dựng bằng [Astro](https://astro.build) (mẫu blog) và chạy trên Cloudflare Workers qua adapter `@astrojs/cloudflare`.

## Lệnh thường dùng

| Lệnh | Việc làm |
| :-- | :-- |
| `npm install` | Cài thư viện |
| `npm run dev` | Chạy thử ở `localhost:4321` |
| `npm run build` | Build bản chính thức vào `./dist/` |
| `npm run preview` | Xem thử bản build trước khi đưa lên |
| `npm run deploy` | Build rồi đưa lên Cloudflare (`wrangler deploy`) |
| `npm run generate-types` | Sinh kiểu TypeScript cho binding Cloudflare |

## Cấu trúc

- `src/pages/` - các trang (trang chủ, giới thiệu, blog)
- `src/content/blog/` - bài viết dạng Markdown / MDX
- `src/components/`, `src/layouts/` - khối giao diện dùng lại
- `src/consts.ts` - tên và mô tả website
- `public/` - file tĩnh (favicon, ảnh)
- `astro.config.mjs` - cấu hình Astro và adapter Cloudflare
- `wrangler.jsonc` - cấu hình Worker trên Cloudflare

## Đăng tin, ưu đãi

Mỗi bài là một file `.md` trong `src/content/blog/`, hiện ở mục Tin tức (`/blog/`).
Ảnh bài (poster) để trong `src/assets/tin-tuc/`. Bài ưu đãi thêm các dòng sau vào phần đầu file:

```yaml
loai: 'khuyen-mai'
batDau: '2026-12-10'   # ngày bắt đầu, tính cả ngày này
ketThuc: '2026-12-20'  # ngày kết thúc, tính cả ngày này
dieuKien: 'Ăn tại quán, không cộng dồn ưu đãi khác.'  # không bắt buộc, hiện trên thẻ trang chủ
```

Có hai ngày đó thì trang chủ tự hiện thẻ ưu đãi (nút "Đặt bàn nhận ưu đãi" ghi sẵn tên
chương trình vào ghi chú đặt bàn), tự đổi nhãn Sắp diễn ra / Đang diễn ra / Đã kết thúc
và tự ẩn thẻ sau ngày kết thúc. Mẫu: `src/content/blog/goi-lau-lon-tang-ga-chien-mam.md`.

## Yêu cầu

Node.js từ 22.23.4 trở lên.
