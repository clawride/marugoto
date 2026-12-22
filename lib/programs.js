// Danh sách chương trình học — MỘT nguồn duy nhất cho menu và trang chủ, xếp từ cấp thấp đến cấp cao
import { ASSET } from "@/lib/genshin";
import { booksIn } from "@/lib/library";
const examProgress = (S) => { const v = Object.values(S.exam || {}); return { text: v.length ? `${v.length} đề · đỗ ${v.filter((x) => x.passed).length}` : "" }; };
const catProgress = (S, cat) => { const B = booksIn(cat); return { text: `${B.reduce((a, b) => a + Object.keys(S.lib?.[b.id] || {}).length, 0)}/${B.reduce((a, b) => a + b.lessons.length, 0)} bài` }; };
const AV = (icon) => `${ASSET}UI_AvatarIcon_${icon}.png`;
const starsIn = (p) => Object.values(p || {}).reduce((a, x) => a + (x?.stars || 0), 0);
const passed = (ex) => Object.values(ex || {}).filter((e) => e?.passed).length;

// progress(S) → { stars?, certs?, certMax?, text? }
export const PROGRAMS = [
  // ===== Bắt đầu =====
  { id: "kana", group: "start", href: "/kana", ico: "あ", lv: "Bước đầu", jp: "かな", name: "Bảng Chữ Cái", host: "Klee", avatar: AV("Klee"), color: "255,150,110",
    desc: "Chữ mềm & chữ cứng: luyện viết có sửa nét, âm đục, âm ghép, trường âm, âm ngắt", progress: (S) => ({ stars: starsIn(S.kana?.p) }) },
  // ===== Lộ trình Marugoto theo cấp =====
  { id: "a1", group: "path", href: "/a1", ico: "🍃", lv: "A1", jp: "入門", name: "Marugoto A1", host: "Venti", avatar: AV("Venti"), color: "110,220,190",
    desc: "18 bài nhập môn · từ vựng, nghe, chữ, đọc, ngữ pháp · boss mỗi Topic", progress: (S) => ({ stars: starsIn(S.a1?.p), certs: passed(S.a1?.ex), certMax: 2 }) },
  { id: "a21", group: "path", href: "/a21", ico: "⚡", lv: "A2-1", jp: "初級1", name: "Marugoto A2-1", host: "Raiden Shogun", avatar: AV("Shougun"), color: "170,130,240",
    desc: "18 bài sơ cấp 1 · nghe hội thoại, kanji, đọc, ngữ pháp · boss mỗi Topic", progress: (S) => ({ stars: starsIn(S.a21?.p), certs: passed(S.a21?.ex), certMax: 2 }) },
  { id: "a22", group: "path", href: "/a22", ico: "🌱", lv: "A2-2", jp: "初級2", name: "Marugoto A2-2", host: "Nahida", avatar: AV("Nahida"), color: "126,200,90",
    desc: "18 bài sơ cấp 2 · nghe hội thoại, kanji, đọc, ngữ pháp · boss mỗi Topic", progress: (S) => ({ stars: starsIn(S.a22?.p), certs: passed(S.a22?.ex), certMax: 2 }) },
  { id: "ab1", group: "path", href: "/ab1", ico: "🌊", lv: "A2/B1", jp: "初中級", name: "Marugoto A2/B1", host: "Furina", avatar: AV("Furina"), color: "110,170,240",
    desc: "9 Topic sơ trung cấp · nghe hội thoại, kanji, đọc, ngữ pháp · boss mỗi Topic", progress: (S) => ({ stars: starsIn(S.ab1?.p), certs: passed(S.ab1?.ex), certMax: 2 }) },
  { id: "b1", group: "path", href: "/b1", ico: "🎓", lv: "B1-1", jp: "中級1", name: "Học Viện B1-1", host: "Zhongli", avatar: AV("Zhongli"), color: "240,185,60",
    desc: "9 Topic trung cấp 1 · ngữ pháp, bài đọc dài, bài nghe · thi kiểu JLPT", progress: (S) => ({ certs: passed(S.b1?.ex), certMax: 3 }) },
  { id: "b12", group: "path", href: "/b12", ico: "🔥", lv: "B1-2", jp: "中級2", name: "Marugoto B1-2", host: "Mavuika", avatar: AV("Mavuika"), color: "255,120,70",
    desc: "18 bài trung cấp 2 · từ vựng từng Part, nghe, kanji, đọc, ngữ pháp · 3 kỳ thi", progress: (S) => ({ stars: starsIn(S.b12?.p), certs: passed(S.b12?.ex), certMax: 3 }) },
  { id: "mn1", group: "minna", href: "/mn1", ico: "🔥", lv: "Sơ cấp 1", jp: "初級1", name: "Minna - Genshin Sơ cấp 1", host: "Amber", avatar: AV("Ambor"), color: "240,120,80",
    desc: "Bài 1–25 · từ vựng, nghe hội thoại, kanji, đọc, ngữ pháp · sắp xếp câu thay bài viết · boss mỗi Topic", progress: (S) => ({ stars: starsIn(S.mn1?.p), certs: passed(S.mn1?.ex), certMax: 3 }) },
  { id: "mn2", group: "minna", href: "/mn2", ico: "❄️", lv: "Sơ cấp 2", jp: "初級2", name: "Minna - Genshin Sơ cấp 2", host: "Ganyu", avatar: AV("Ganyu"), color: "120,190,240",
    desc: "Bài 26–50 · từ vựng, nghe hội thoại, kanji, đọc, ngữ pháp · sắp xếp câu thay bài viết · boss mỗi Topic", progress: (S) => ({ stars: starsIn(S.mn2?.p), certs: passed(S.mn2?.ex), certMax: 3 }) },
  { id: "mnc1", group: "minna", href: "/mnc1", ico: "🌹", lv: "Trung cấp 1", jp: "中級I", name: "Minna - Genshin Trung cấp 1", host: "Navia", avatar: AV("Navia"), color: "230,170,70",
    desc: "Bài 1–12 · ngữ pháp, nói – nghe, đọc – viết, 問題 theo sách · từ vựng, kanji, boss mỗi Topic", progress: (S) => ({ stars: starsIn(S.mnc1?.p), certs: passed(S.mnc1?.ex), certMax: 3 }) },
  { id: "mnc2", group: "minna", href: "/mnc2", ico: "⚖️", lv: "Trung cấp 2", jp: "中級II", name: "Minna - Genshin Trung cấp 2", host: "Neuvillette", avatar: AV("Neuvillette"), color: "130,140,240",
    desc: "Bài 13–24 · đọc – viết, nói – nghe, ngữ pháp, 問題 theo sách · từ vựng, kanji, boss mỗi Topic", progress: (S) => ({ stars: starsIn(S.mnc2?.p), certs: passed(S.mnc2?.ex), certMax: 3 }) },
  // ===== Luyện chuyên sâu =====
  { id: "kanji", group: "extra", href: "/kanji", ico: "漢", lv: "A1 → B1-2", jp: "漢字", name: "Chữ Hán", host: "Kazuha", avatar: AV("Kazuha"), color: "224,106,80",
    desc: "1.303 chữ theo cấp: cấu tạo, mẹo nhớ, tập viết có sửa nét, đọc, đặt câu, đoán chữ", progress: (S) => ({ stars: starsIn(S.kanji?.p) }) },
  { id: "boss", game: true, group: "extra", href: "/boss", ico: "⚔️", lv: "A2-1 → A2/B1", jp: "ボス", name: "Thử Thách Boss", host: "Yae Miko", avatar: `${ASSET}monster/UI_MonsterIcon_Shougun_Mitakenarukami.png`, color: "211,188,142",
    desc: "9 boss tổng hợp まとめ A2-1, A2-2, A2/B1 + 18 boss theo bài A2-1: trợ từ, chia động từ, hội thoại, xếp câu, đọc hiểu", progress: (S) => ({ text: `${Object.values(S.boss || {}).filter((b) => b?.cleared).length + Object.values(S.matome || {}).filter((b) => b?.cleared).length}/27 boss` }) },
  { id: "nghe", game: true, group: "extra", href: "/nghe", ico: "🎧", lv: "A2-1", jp: "聴解", name: "Thử Thách Nghe", host: "Băng Thần", avatar: `${ASSET}monster/UI_MonsterIcon_HerraFrost.png`, color: "160,215,255",
    desc: "18 boss nghe theo audio sách A2-1 và boss cuối Ronova", progress: (S) => ({ stars: Object.values(S.listen || {}).reduce((a, b) => a + (b?.best || 0), 0) }) },
  // ===== Thư viện sách =====
  { id: "thuvien", group: "library", href: "/thu-vien/it", ico: "💻", lv: "IT · N3–N2", jp: "ITの日本語", name: "Tiếng Nhật IT", host: "Lisa", avatar: AV("Lisa"), color: "100,170,230",
    desc: "Sách ITの日本語: hội thoại dự án phần mềm, thuật ngữ IT · mẫu câu, furigana, Latinh, dịch, tách từ", progress: (S) => catProgress(S, "it") },
  { id: "dieuduong", group: "library", href: "/thu-vien/dieu-duong", ico: "🩺", lv: "Điều dưỡng", jp: "介護の日本語", name: "Tiếng Nhật Điều Dưỡng", host: "Barbara", avatar: AV("Barbara"), color: "235,130,90",
    desc: "Sách tiếng Nhật chăm sóc – điều dưỡng (介護) và chương trình Hộ lý: câu nói với người được chăm sóc, thuật ngữ y tế, cơ thể, bệnh, dụng cụ", progress: (S) => catProgress(S, "dieu-duong") },
  { id: "antoan", group: "library", href: "/thu-vien/an-toan", ico: "🦺", lv: "An toàn lao động", jp: "安全衛生の日本語", name: "Tiếng Nhật An Toàn Lao Động", host: "Noelle", avatar: AV("Noelle"), color: "225,170,40",
    desc: "Sách an toàn làm việc trên cao (高所作業) & phòng chống điện giật (感電防止): giàn giáo, dây an toàn, dụng cụ điện, khóa an toàn, ví dụ tai nạn, sơ cứu", progress: (S) => catProgress(S, "an-toan") },
  { id: "phantich", group: "library", href: "/thu-vien/phan-tich", ico: "🔍", lv: "Mọi cấp", jp: "文章分析", name: "Đọc & Phân Tích", host: "Alhaitham", avatar: AV("Alhatham"), color: "120,200,190", online: true,
    desc: "Dán đoạn tiếng Nhật bất kỳ → furigana, phiên âm Latinh, dịch tiếng Việt, tách từ, ngữ pháp" },
  // ===== Luyện đề thi =====
  { id: "dejlpt", group: "exam", href: "/de-thi/jlpt", ico: "🎌", lv: "N5 → N1", jp: "日本語能力試験", name: "Luyện Đề JLPT", host: "Yae Miko", avatar: AV("Yae"), color: "220,90,100",
    desc: "Đề JLPT đủ 言語知識・読解・聴解, có giờ; chọn là biết đáp án + lời giải; chấm thang JLPT & CEFR", progress: (S) => examProgress(S) },
  { id: "dekyu", group: "exam", href: "/de-thi/kyu", ico: "🏅", lv: "4級 → 1級", jp: "旧日本語能力試験", name: "Đề JLPT Cũ 1級–4級", host: "Ningguang", avatar: AV("Ningguang"), color: "90,140,220",
    desc: "Đề JLPT kiểu cũ (trước 2010): 文字・語彙 · 聴解 · 読解・文法, tổng 400 điểm, đỗ 70%/60%" },
  { id: "denghe", group: "exam", href: "/de-thi/nghe", ico: "🧰", lv: "Chăm sóc · An toàn · IT", jp: "専門職の試験対策", name: "Đề Chuyên Môn", host: "Baizhu", avatar: AV("Baizhuer"), color: "120,180,120",
    desc: "Đề tình huống theo nghề, dựa trên cấu trúc đề 特定技能: dịch, Latinh, tách từ, ngữ pháp và lý do đúng/sai của từng đáp án", progress: (S) => { const v = Object.entries(S.exam || {}).filter(([k]) => k.startsWith("nghe-")); return { text: v.length ? `${v.length} đề · đỗ ${v.filter(([, x]) => x.passed).length}` : "" }; } },
  { id: "onthi", group: "exam", href: "/de-thi/on-thi", ico: "📘", lv: "Trước kỳ thi", jp: "試験対策", name: "Ôn Thi", host: "Zhongli", avatar: AV("Zhongli"), color: "120,200,150",
    desc: "Chuẩn bị trước thi: cấu trúc đề, cách chấm, mẹo làm từng dạng câu, mẫu ngữ pháp & từ vựng hay ra" },
];

export const TEYVAT = [
  { id: "wish", game: true, href: "/wish", ico: "✨", name: "Cầu Nguyện", desc: "Dùng Nguyên Thạch kiếm được để cầu nguyện nhân vật" },
  { id: "lab", game: true, href: "/thu-nghiem", ico: "🧪", name: "Khu Thử Nghiệm", desc: "Bói toán phương Đông theo ngày và đấu thẻ Genshin Impact trên bàn 3×3" },
  { id: "characters", game: true, href: "/characters", ico: "👥", name: "Nhân Vật", desc: "Bộ sưu tập nhân vật và cung mệnh" },
  { id: "inventory", game: true, href: "/inventory", ico: "🎒", name: "Túi Đồ", desc: "Vũ khí và vật phẩm đã nhận" },
  { id: "rank", href: "/rank", ico: "🏆", name: "Xếp Hạng", desc: "Hồ sơ, chứng chỉ và bảng xếp hạng" },
];

// đường dẫn chỉ có ở giao diện game (giao diện cơ bản ẩn đi)
export const GAME_PATHS = ["/thu-nghiem", "/wish", "/characters", "/inventory", "/boss", "/nghe", "/genshin-vocab"];
export const isGamePath = (p) => GAME_PATHS.some((g) => p === g || p?.startsWith(g + "/"))
  || /^\/\w+\/boss(\/|$)/.test(p || "") // boss Topic của từng khóa (/a1/boss/1…)
  || /^\/topic\/gi-/.test(p || ""); // Sổ tay Genshin (/topic/gi-…)

export const GROUPS = [
  { id: "start", name: "Bắt đầu", sub: "Làm quen chữ viết" },
  { id: "path", name: "Lộ trình Marugoto", sub: "Từ cấp thấp đến cấp cao" },
  { id: "minna", name: "Lộ trình Minna - Genshin", sub: "みんなの日本語 · Sơ cấp 1 → Trung cấp 2" },
  { id: "extra", name: "Luyện chuyên sâu", sub: "Chữ Hán, boss, nghe", plainSub: "Chữ Hán, phiếu luyện viết" },
  { id: "exam", name: "Luyện đề thi", sub: "Đề JLPT mới & cũ, chấm như thi thật · Ôn thi trước kỳ thi" },
  { id: "library", name: "Thư viện sách", sub: "Sách tiếng Nhật chuyên ngành: IT, điều dưỡng" },
];
const OFFLINE = process.env.NEXT_PUBLIC_OFFLINE === "1";
export const programsIn = (g) => PROGRAMS.filter((p) => p.group === g && !(OFFLINE && p.online)); // bản offline: ẩn mục cần máy chủ trực tuyến
// nhãn tiến độ ngắn: "★ 12 · 🎓 1/2"
export function progressLabel(p, S) {
  if (!S) return "";
  const r = p.progress?.(S) || {};
  return [r.stars != null ? `★ ${r.stars}` : null, r.certMax ? `🎓 ${r.certs || 0}/${r.certMax}` : null, r.text || null].filter(Boolean).join(" · ");
}
