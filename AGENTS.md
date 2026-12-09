## Đưa web lên: quy định của chủ quán (anh Sinh chốt 9/12/2026)

Nguyên văn: "Repo cuon-sinh: khi tôi yêu cầu sửa web, nếu kiểm tra đều qua thì tự tạo PR,
merge vào main và kiểm tra web đã lên, không cần hỏi lại. Riêng thay đổi giá, khuyến mãi,
điều khoản thì gửi link xem thử để tôi duyệt trước."

Cloudflare Workers Builds nối sẵn với GitHub: có code mới vào `main` là tự build và đưa lên
cuonsinh.com sau khoảng 1 phút. Mỗi nhánh có link xem thử riêng, nằm trong bình luận của bot
Cloudflare trên PR.

Làm theo thứ tự, bước nào hỏng thì dừng lại, sửa cho xong rồi mới đi tiếp:

1. Sửa code, chạy `npm run lint`, `npm test`, `npm run build`. Cả ba phải qua.
2. Đổi giao diện thì chụp màn hình máy tính và điện thoại, tự xem lại trước khi đi tiếp.
3. Push nhánh làm việc, tạo PR vào `main`.
4. Chờ hai bước kiểm tra trên PR xong và đều xanh: `Kiểm tra` (GitHub Actions, file
   `.github/workflows/kiem-tra.yml`) và `Workers Builds: cuon-sinh` (Cloudflare). Mở link xem
   thử, kiểm đúng chỗ vừa sửa.
5. Merge PR, rồi mở cuonsinh.com kiểm chỗ vừa sửa đã lên. Báo anh Sinh kèm link.

Ngoại lệ, KHÔNG tự merge: thay đổi **giá** (giá món, combo), **khuyến mãi** (bài ưu đãi,
điều kiện, ngày áp dụng) và **điều khoản** (điều khoản dịch vụ, chính sách bảo mật, xoá dữ
liệu). Làm tới bước 4, gửi anh link xem thử và link PR, chờ anh duyệt mới merge.

Web lên mà hỏng: báo ngay, rồi sửa bằng một PR mới hoặc quay về bản trước trong Cloudflare
(Workers, mục Deployments, nút Rollback).

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
