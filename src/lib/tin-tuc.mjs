// Mục Tin tức (/blog/) đăng hai loại bài: tin thường và chương trình ưu đãi.
// Bài ưu đãi có ngày bắt đầu, ngày kết thúc (khai trong frontmatter: loai, batDau,
// ketThuc). Mọi phép tính ngày ở đây theo giờ Việt Nam và theo chuỗi "YYYY-MM-DD",
// không so Date trực tiếp, để 23h đêm ở Hà Nội không bị tính sang ngày hôm sau.
//
// Trang web dựng sẵn lúc đưa lên, nên nhãn "Đang diễn ra / Đã kết thúc" ngoài trang
// do public/assets/js/site.js tính lại theo ngày thật của khách. Hàm trangThaiUuDai
// dưới đây và đoạn "Ưu đãi" trong site.js phải cùng một cách tính.

export const LOAI_BAI = { 'tin-tuc': 'Tin tức', 'khuyen-mai': 'Ưu đãi' };

export const NHAN_TRANG_THAI = {
	'sap-dien-ra': 'Sắp diễn ra',
	'dang-dien-ra': 'Đang diễn ra',
	'da-ket-thuc': 'Đã kết thúc',
};

/** Ngày dạng "YYYY-MM-DD". Ngày trong frontmatter được đọc thành 0 giờ UTC của chính ngày đó. */
export const ngayISO = (d) => (typeof d === 'string' ? d.slice(0, 10) : d.toISOString().slice(0, 10));

/** Hôm nay ở Việt Nam, dạng "YYYY-MM-DD". */
export const homNayVN = (bayGio = Date.now()) => new Date(bayGio + 7 * 3600e3).toISOString().slice(0, 10);

/** Trạng thái một chương trình: tính cả ngày bắt đầu và ngày kết thúc. */
export function trangThaiUuDai(batDau, ketThuc, homNay = homNayVN()) {
	if (homNay < ngayISO(batDau)) return 'sap-dien-ra';
	if (homNay > ngayISO(ketThuc)) return 'da-ket-thuc';
	return 'dang-dien-ra';
}

/** "10 - 20/12/2026", "25/11 - 5/12/2026", "28/12/2026 - 3/1/2027", một ngày thì "24/12/2026". */
export function khoangNgay(batDau, ketThuc) {
	const [y1, m1, d1] = ngayISO(batDau).split('-').map(Number);
	const [y2, m2, d2] = ngayISO(ketThuc).split('-').map(Number);
	const cuoi = `${d2}/${m2}/${y2}`;
	if (y1 === y2 && m1 === m2) return d1 === d2 ? cuoi : `${d1} - ${cuoi}`;
	if (y1 === y2) return `${d1}/${m1} - ${cuoi}`;
	return `${d1}/${m1}/${y1} - ${cuoi}`;
}

/** Bài ưu đãi chưa kết thúc tính tới hôm nay, chương trình bắt đầu sớm hơn đứng trước. */
export function uuDaiConHan(bai, homNay = homNayVN()) {
	return bai
		.filter((b) => b.data.loai === 'khuyen-mai' && ngayISO(b.data.ketThuc) >= homNay)
		.sort((a, b) => a.data.batDau.valueOf() - b.data.batDau.valueOf());
}

/** Link đặt bàn kèm sẵn ghi chú tên chương trình, để nhân viên biết khách đến vì ưu đãi nào. */
export const linkDatBanUuDai = (tieuDe) => '/dat-ban/?ghi_chu=' + encodeURIComponent('Ưu đãi: ' + tieuDe);
