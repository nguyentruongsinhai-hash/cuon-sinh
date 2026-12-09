import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Mục Tin tức (/blog/): mỗi file .md trong src/content/blog/ là một bài.
// Bài ưu đãi thêm ba dòng: loai: 'khuyen-mai', batDau và ketThuc (ngày, tính cả hai đầu).
// Có hai ngày đó thì trang chủ tự hiện thẻ ưu đãi tới hết ngày kết thúc rồi tự ẩn.
const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z
			.object({
				title: z.string(),
				description: z.string(),
				pubDate: z.coerce.date(),
				updatedDate: z.coerce.date().optional(),
				heroImage: z.optional(image()),
				/** Chữ mô tả ảnh đầu bài cho người dùng trình đọc màn hình */
				heroAlt: z.string().optional(),
				loai: z.enum(['tin-tuc', 'khuyen-mai']).default('tin-tuc'),
				batDau: z.coerce.date().optional(),
				ketThuc: z.coerce.date().optional(),
				/** Điều kiện tóm tắt một dòng, hiện trên thẻ ưu đãi ở trang chủ (chi tiết viết trong bài) */
				dieuKien: z.string().optional(),
			})
			.refine((d) => d.loai !== 'khuyen-mai' || (d.batDau && d.ketThuc), {
				message: "Bài ưu đãi (loai: 'khuyen-mai') phải có batDau và ketThuc",
			})
			.refine((d) => !d.batDau || !d.ketThuc || d.batDau <= d.ketThuc, {
				message: 'Ngày kết thúc ưu đãi đang trước ngày bắt đầu',
			}),
});

export const collections = { blog };
