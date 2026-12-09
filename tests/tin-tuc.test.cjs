"use strict";

// Mục Tin tức đăng được chương trình ưu đãi (chủ quán giao 9/12/2026, bài đầu tiên:
// "Gọi lẩu lớn, tặng gà chiên mắm", 10 - 20/12/2026). Bài ưu đãi có ngày bắt đầu và
// kết thúc; trang chủ hiện thẻ ưu đãi tới hết ngày kết thúc rồi tự ẩn.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const lib = () => import("../src/lib/tin-tuc.mjs");

// Frontmatter đơn giản (khoá: 'giá trị') của một bài trong src/content/blog/
function frontmatter(file) {
  const m = read("src", "content", "blog", file).match(/^---\n([\s\S]*?)\n---/);
  assert.ok(m, file + " thiếu frontmatter");
  return Object.fromEntries(
    m[1].split("\n").map((d) => d.match(/^(\w+):\s*'?(.*?)'?$/)).filter(Boolean).map((x) => [x[1], x[2]]),
  );
}

test("trạng thái ưu đãi tính theo ngày Việt Nam, gồm cả ngày đầu và ngày cuối", async () => {
  const { trangThaiUuDai, homNayVN } = await lib();
  const bd = new Date("2026-12-10"), kt = new Date("2026-12-20");
  assert.equal(trangThaiUuDai(bd, kt, "2026-12-09"), "sap-dien-ra");
  assert.equal(trangThaiUuDai(bd, kt, "2026-12-10"), "dang-dien-ra");
  assert.equal(trangThaiUuDai(bd, kt, "2026-12-20"), "dang-dien-ra");
  assert.equal(trangThaiUuDai(bd, kt, "2026-12-21"), "da-ket-thuc");
  // 23h30 ngày 20/12 ở Hà Nội là 16h30 UTC: vẫn còn ưu đãi. 0h05 ngày 21/12 là hết.
  assert.equal(homNayVN(Date.parse("2026-12-20T16:30:00Z")), "2026-12-20");
  assert.equal(homNayVN(Date.parse("2026-12-20T17:05:00Z")), "2026-12-21");
});

test("khoảng ngày ghi gọn như trên poster", async () => {
  const { khoangNgay } = await lib();
  assert.equal(khoangNgay(new Date("2026-12-10"), new Date("2026-12-20")), "10 - 20/12/2026");
  assert.equal(khoangNgay(new Date("2026-11-25"), new Date("2026-12-05")), "25/11 - 5/12/2026");
  assert.equal(khoangNgay(new Date("2026-12-28"), new Date("2027-01-03")), "28/12/2026 - 3/1/2027");
  assert.equal(khoangNgay(new Date("2026-12-24"), new Date("2026-12-24")), "24/12/2026");
});

test("thẻ trang chủ chỉ lấy ưu đãi còn hạn, link đặt bàn ghi sẵn tên chương trình", async () => {
  const { uuDaiConHan, linkDatBanUuDai } = await lib();
  const bai = (loai, batDau, ketThuc) => ({ data: { loai, batDau: new Date(batDau), ketThuc: new Date(ketThuc) } });
  const ds = [bai("khuyen-mai", "2026-12-24", "2026-12-25"), bai("khuyen-mai", "2026-12-01", "2026-12-08"), bai("khuyen-mai", "2026-12-10", "2026-12-20"), bai("tin-tuc", "2026-12-01", "2026-12-31")];
  assert.deepEqual(uuDaiConHan(ds, "2026-12-09").map((b) => b.data.batDau.toISOString().slice(0, 10)), ["2026-12-10", "2026-12-24"]);
  assert.equal(decodeURIComponent(linkDatBanUuDai("Gọi lẩu lớn").split("ghi_chu=")[1]), "Ưu đãi: Gọi lẩu lớn");
});

test("bài ưu đãi gọi lẩu lớn tặng gà chiên mắm: đúng ngày, đúng poster, đúng giá thực đơn", async () => {
  const fm = frontmatter("goi-lau-lon-tang-ga-chien-mam.md");
  assert.equal(fm.loai, "khuyen-mai");
  assert.equal(fm.batDau, "2026-12-10");
  assert.equal(fm.ketThuc, "2026-12-20");
  assert.ok(fm.heroAlt, "poster cần chữ mô tả");
  assert.ok(fs.existsSync(path.join(ROOT, "src", "content", "blog", fm.heroImage)), "không thấy file poster " + fm.heroImage);

  // Tên lẩu và giá trong bài phải khớp thực đơn: đổi giá ở thực đơn mà quên bài là khách cãi nhau ở bàn
  const { NHOM_MON, giaVN } = await import("../src/data/thuc-don.mjs");
  const mon = Object.fromEntries(NHOM_MON.flatMap((n) => n.mon).map((m) => [m.ten, m]));
  const bai = read("src", "content", "blog", "goi-lau-lon-tang-ga-chien-mam.md");
  for (const ten of ["Lẩu tôm bầu A Sinh", "Lẩu cua sông siêu gạch"]) {
    assert.ok(mon[ten], "thực đơn không còn món " + ten);
    assert.match(mon[ten].ghiChu, /Nồi lớn/, ten + " không còn là nồi lớn");
    assert.match(bai, new RegExp("\\| " + ten + "\\s*\\|[^\\n]*\\| " + giaVN(mon[ten].gia).replace(".", "\\.") + " \\|"), "giá " + ten + " trong bài lệch thực đơn");
  }
  // Chủ quán chốt 9/12/2026: món tặng là đúng đĩa Gà ta chiên mắm Sài Gòn trên thực đơn
  const ga = mon["Gà ta chiên mắm Sài Gòn"];
  assert.ok(ga, "thực đơn không còn món Gà ta chiên mắm Sài Gòn");
  const triGia = "Gà ta chiên mắm Sài Gòn trị giá " + giaVN(ga.gia);
  assert.ok(fm.description.includes(triGia), "mô tả bài phải ghi: " + triGia);
  assert.ok(bai.includes("Gà ta chiên mắm Sài Gòn**, trị giá " + giaVN(ga.gia)), "giá trị món tặng trong bài lệch thực đơn");
});

// Chủ quán chốt 9/12/2026: tặng theo từng nồi, không tặng lẩu trong combo,
// không áp dụng mang về, không cộng dồn ưu đãi khác. Thiếu dòng nào là khách cãi ở bàn.
test("bài ưu đãi gà chiên mắm ghi đủ điều kiện chủ quán đã chốt", () => {
  const fm = frontmatter("goi-lau-lon-tang-ga-chien-mam.md");
  const bai = read("src", "content", "blog", "goi-lau-lon-tang-ga-chien-mam.md");
  for (const dong of [
    "Gọi bao nhiêu nồi lớn, quán tặng bấy nhiêu đĩa gà.",
    "Nồi bé và lẩu nằm trong combo không được tặng.",
    "Chỉ áp dụng khi ăn tại quán, không áp dụng đơn mang về.",
    "Không cộng dồn với các ưu đãi khác.",
  ]) assert.ok(bai.includes(dong), "bài thiếu điều kiện: " + dong);
  // Thẻ ở trang chủ (chỗ khách bấm đặt bàn) cũng phải thấy điều kiện chính
  assert.match(fm.dieuKien, /ăn tại quán/i);
  assert.match(fm.dieuKien, /combo/);
  assert.match(fm.dieuKien, /không cộng dồn/);
  assert.match(read("src", "components", "UuDaiTrangChu.astro"), /d\.dieuKien && <p class="uu-dai__dk">/);
});

test("bài ưu đãi bắt buộc có ngày bắt đầu và kết thúc", () => {
  const cfg = read("src", "content.config.ts");
  assert.match(cfg, /loai: z\.enum\(\['tin-tuc', 'khuyen-mai'\]\)\.default\('tin-tuc'\)/);
  assert.match(cfg, /batDau: z\.coerce\.date\(\)\.optional\(\)/);
  assert.match(cfg, /ketThuc: z\.coerce\.date\(\)\.optional\(\)/);
  assert.match(cfg, /d\.loai !== 'khuyen-mai' \|\| \(d\.batDau && d\.ketThuc\)/);
});

test("trang chủ có thẻ ưu đãi, site.js tự ẩn khi hết hạn", () => {
  assert.match(read("src", "pages", "index.astro"), /<UuDaiTrangChu \/>/);
  const the = read("src", "components", "UuDaiTrangChu.astro");
  assert.match(the, /uuDaiConHan\(await getCollection\('blog'\)\)/);
  assert.match(the, /data-an-khi-het/);
  const js = read("public", "assets", "js", "site.js");
  // Phải chạy TRƯỚC dòng "if (!form) return;", không thì trang không có form đặt bàn (Tin tức) không có nhãn
  const i = js.indexOf('$$("[data-uu-dai]")');
  assert.ok(i > 0, "site.js chưa xử lý nhãn ưu đãi");
  assert.ok(i < js.indexOf("if (!form) return;"), "đoạn ưu đãi đang nằm sau chỗ thoát sớm của form");
  // Cùng cách tính với trangThaiUuDai: so chuỗi ngày Việt Nam, tính cả hai đầu
  assert.match(js, /ngayVN < el\.dataset\.batDau \? "sap" : ngayVN > el\.dataset\.ketThuc \? "het" : "dang"/);
});

test("bài ưu đãi lấy poster làm ảnh chia sẻ Facebook, Zalo", () => {
  const layout = read("src", "layouts", "BlogPost.astro");
  assert.match(layout, /getImage\(\{ src: heroImage, width: 1080, format: 'jpg' \}\)/);
  assert.match(layout, /image=\{anhChiaSe\}/);
});
