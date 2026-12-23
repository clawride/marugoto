// 🎯 Chương trình học theo chuyên môn: xếp bài của các sách trong Thư viện thành từng chặng theo công việc thực tế.
// Mỗi bài của khu sách nằm trong đúng một chặng (kiểm tra: node scripts/check-chuyenmon.mjs).
// Bài thi nằm ở khu Luyện đề thi: T.exams là id đề ở /de-thi (kết quả S.exam[id]).
// Tiến độ: S.lib (bài đã học) · S.prof.p["sách:bài"] (luyện tập) · S.prof.s["chương trình:chặng"] (kiểm tra), mỗi mục { pct, t }
import { bookById } from "@/lib/library";

export const PASS = 80; // % để đạt
const L = (book, ...ns) => ns.map((n) => ({ book, n }));

export const TRACKS = [
  {
    id: "ho-ly", cat: "dieu-duong", ico: "🩺", name: "Hộ lý – Điều dưỡng", jp: "介護・看護補助", color: "235,120,70",
    desc: "Từ chào hỏi, chăm sóc hằng ngày đến báo cáo sự cố, thuật ngữ theo khoa và ôn thi 介護福祉士.",
    exams: ["nghe-kaigo-01", "nghe-kaigo-nihongo-01", "nghe-kaigo-kokka-a-01", "nghe-kaigo-kokka-b-01", "nghe-kaigo-kokka-c-01", "nghe-kaigo-doc-01"],
    jlpt: { lv: ["N4"], why: "Tư cách 特定技能１号 còn cần JLPT N4 hoặc JFT-Basic:" },
    stages: [
      { jp: "仕事の基本", vi: "Nghề chăm sóc và nơi làm việc", goal: "Giới thiệu được nơi mình làm, vai trò của đồng nghiệp và bắt chuyện lịch sự với người được chăm sóc.", items: [...L("kaigo-1", 1, 2, 6), ...L("holy-1", 2)], extras: [["kaigo-1", "kt-nen-tang"]] },
      { jp: "体と症状", vi: "Cơ thể, bệnh viện và triệu chứng", goal: "Hỏi được đau ở đâu, từ khi nào, và nói lại đúng cho điều dưỡng.", items: [...L("holy-1", 1, 3), ...L("kaigo-1", 8, 12)], extras: [["kaigo-1", "kt-co-the"], ["holy-1", "co-the"], ["holy-1", "hoi-thoai"]] },
      { jp: "日常の介助", vi: "Ăn, tắm, thay đồ, bài tiết, ngủ", goal: "Báo trước từng động tác, hỏi ý và khích lệ khi giúp sinh hoạt hằng ngày.", items: [...L("holy-1", 4), ...L("kaigo-1", 13, 14, 15, 17, 18)], extras: [["kaigo-1", "kt-tam-thay-do"], ["holy-1", "muc-cham-soc"]] },
      { jp: "移動と事故予防", vi: "Di chuyển và phòng ngừa tai nạn", goal: "Hướng dẫn di chuyển an toàn, nhận ra tình huống suýt xảy ra tai nạn và báo ngay.", items: [...L("kaigo-1", 16, 3), ...L("kaigo-jiko", 1, 2, 3)], extras: [["kaigo-1", "kt-di-chuyen"], ["kaigo-1", "xe-lan"]] },
      { jp: "認知症と尊厳", vi: "Sa sút trí tuệ, khuyết tật và lời nói tôn trọng", goal: "Đổi câu ra lệnh thành lời mời và nói chuyện được với gia đình.", items: [...L("kaigo-1", 9, 10, 11), ...L("kaigo-jiko", 9, 7)] },
      { jp: "記録・報告・申し送り", vi: "Ghi chép, báo cáo và bàn giao ca", goal: "Viết được ghi chép khách quan và bàn giao ca ngắn gọn.", items: [...L("kaigo-1", 7), ...L("kaigo-jiko", 5, 6, 10)], extras: [["kaigo-1", "kt-giao-tiep"], ["kaigo-1", "ghi-chep"], ["kaigo-jiko", "mau-bao-cao"]] },
      { jp: "診療科別の用語", vi: "Thuật ngữ theo từng khoa", goal: "Nghe hiểu tên bệnh, bộ phận và triệu chứng hay gặp ở mỗi khoa.", items: L("holy-1", 5, 6, 7, 8, 9, 10, 11, 12) },
      { jp: "緊急・検査・薬", vi: "Khẩn cấp, xét nghiệm và thuốc", goal: "Gọi hỗ trợ khẩn cấp, chuẩn bị xét nghiệm và hiểu giới hạn của hành vi y tế.", items: [...L("kaigo-jiko", 4, 11), ...L("holy-1", 13, 14), ...L("kaigo-1", 5)], extras: [["kaigo-1", "kt-an-toan-cs"], ["kaigo-jiko", "the-bo-tui"], ["kaigo-1", "thuoc"]] },
      { jp: "制度と国家試験", vi: "Chế độ, sức khỏe bản thân và ôn thi", goal: "Hiểu thủ tục nhập viện, bảo hiểm và luyện dạng câu tình huống của kỳ thi quốc gia.", items: [...L("kaigo-1", 4), ...L("holy-1", 15), ...L("kaigo-jiko", 8, 12)] },
    ],
  },
  {
    id: "an-toan", cat: "an-toan", ico: "🦺", name: "An toàn lao động", jp: "安全衛生", color: "225,170,40",
    desc: "Làm việc trên cao và làm việc với điện: hiểu chỉ dẫn, kiểm tra trước khi làm, nhắc nhau và báo sự cố.",
    exams: ["nghe-an-toan-01", "nghe-xay-dung-hoc-01", "nghe-xay-dung-thuc-01", "nghe-an-toan-doc-01"],
    jlpt: { lv: ["N4"], why: "Tư cách 特定技能１号 còn cần JLPT N4 hoặc JFT-Basic:" },
    stages: [
      { jp: "高所作業の基本", vi: "Nguyên tắc làm việc trên cao", goal: "Hiểu chỉ thị của người phụ trách và nói được những điều phải xác nhận trước khi lên cao.", items: L("kosho-1", 1, 2, 3), extras: [["kosho-1", "kt-an-toan"], ["kosho-1", "kt-luat"]] },
      { jp: "墜落事例と足場", vi: "Tai nạn rơi ngã và giàn giáo", goal: "Đọc được các con số của giàn giáo và báo chỗ không đạt.", items: L("kosho-1", 4, 5, 6, 7, 9), extras: [["kosho-1", "con-so"], ["kosho-1", "kt-thi-cong"]] },
      { jp: "はしご・脚立・作業車", vi: "Thang, bục, xe nâng và tháp lăn", goal: "Chọn đúng thiết bị và nhắc đồng nghiệp dùng sai.", items: L("kosho-1", 8, 10, 11, 12), extras: [["kosho-1", "thiet-bi"], ["kosho-1", "kt-may-dung-cu"]] },
      { jp: "保護具と救命", vi: "Dây an toàn, mũ bảo hộ và sơ cứu", goal: "Kiểm tra được đồ bảo hộ của mình và gọi cấp cứu khi có người ngã.", items: L("kosho-1", 13, 14, 15, 16), extras: [["kosho-1", "kt-cong-trinh"], ["kosho-1", "kt-vat-lieu"]] },
      { jp: "電気の基礎", vi: "Điện cơ bản và nguy cơ điện giật", goal: "Giải thích được vì sao tay ướt, đồ ướt làm tăng nguy hiểm.", items: L("kanden-1", 1, 2, 3) },
      { jp: "感電事例と保護装置", vi: "Tai nạn điện giật, nối đất và cầu dao chống rò", goal: "Kể lại nguyên nhân tai nạn và biện pháp phòng ngừa.", items: L("kanden-1", 4, 5, 6, 7), extras: [["kanden-1", "con-so"]] },
      { jp: "工具と点検", vi: "Dụng cụ điện và kiểm tra định kỳ", goal: "Kiểm tra dụng cụ, đọc tem và báo dụng cụ hỏng.", items: L("kanden-1", 8, 9, 10, 11, 12), extras: [["kanden-1", "thiet-bi"]] },
      { jp: "検電・ロックアウト・救命", vi: "Thử điện, khóa an toàn và cấp cứu", goal: "Xác nhận đã cắt điện trước khi làm và biết các bước cứu người bị điện giật.", items: L("kanden-1", 13, 14) },
    ],
  },
  {
    id: "it", cat: "it", ico: "💻", name: "Kỹ sư IT – BrSE", jp: "ソフトウェア開発", color: "80,130,220",
    desc: "Đi trọn một dự án phần mềm với khách Nhật, từ buổi gặp đầu tiên đến khi bàn giao.",
    exams: ["nghe-it-01", "nghe-it-doc-01"],
    jlpt: { lv: ["N3", "N2"], why: "Luyện thêm tiếng Nhật chung:" },
    stages: [
      { jp: "初回訪問とキックオフ", vi: "Gặp khách và khởi động dự án", goal: "Chào hỏi, giới thiệu đội dự án và trình bày kế hoạch.", items: [...L("it-b2", 1, 2, 3, 4), ...L("it-c1", 1)], extras: [["it-b2", "kinh-ngu"]] },
      { jp: "オンサイトと準備", vi: "Onsite, báo giá và môi trường làm việc", goal: "Hỏi quy định công ty khách, trao đổi báo giá và viết biên bản họp.", items: [...L("it-b2", 5, 6), ...L("it-c1", 2, 3, 4)] },
      { jp: "要件と設計", vi: "Yêu cầu và thiết kế", goal: "Xác nhận yêu cầu, xử lý thay đổi và giải thích thiết kế.", items: [...L("it-b2", 7), ...L("it-c1", 5, 6, 7, 8)] },
      { jp: "進捗と課題の報告", vi: "Báo cáo tiến độ và vấn đề", goal: "Báo cáo chậm tiến độ kèm nguyên nhân và cách khắc phục.", items: [...L("it-b2", 8, 9, 10), ...L("it-c1", 9)] },
      { jp: "開発・品質", vi: "Bảo mật, lập trình, kiểm thử và chất lượng", goal: "Trao đổi về lỗi, kết quả kiểm thử và phương án xử lý.", items: [...L("it-c1", 10, 11, 12, 13), ...L("it-b2", 12)], extras: [["it-c1", "kt-du-an"], ["it-c1", "viet-tat"]] },
      { jp: "納品と振り返り", vi: "Demo, bàn giao và kết thúc dự án", goal: "Demo sản phẩm, giải thích release note và chào kết thúc onsite.", items: [...L("it-b2", 11, 13, 14, 15), ...L("it-c1", 14, 15)] },
    ],
  },
];

export const trackById = (id) => TRACKS.find((t) => t.id === id);
export const trackOf = (cat) => TRACKS.find((t) => t.cat === cat);
export const lessonsOf = (T) => T.stages.flatMap((s) => s.items);
export const lessonMeta = ({ book, n }) => bookById(book)?.lessons.find((l) => l.n === n);
export const isDone = (S, { book, n }) => !!S?.lib?.[book]?.[n];
export const practiceOf = (S, { book, n }) => S?.prof?.p?.[`${book}:${n}`];
export const testOf = (S, T, key) => S?.prof?.s?.[`${T.id}:${key}`]; // key = số chặng (1…)
export const passed = (r) => (r?.pct || 0) >= PASS;
// bài nên học tiếp: bài chưa học đầu tiên, hoặc bài kiểm tra chặng chưa đạt
export function nextStep(S, T) {
  for (let i = 0; i < T.stages.length; i++) {
    const it = T.stages[i].items.find((x) => !isDone(S, x));
    if (it) return { href: `/thu-vien/${it.book}/${it.n}`, label: `Học tiếp: ${lessonMeta(it)?.vi}` };
    if (!passed(testOf(S, T, i + 1))) return { href: `/thu-vien/chuong-trinh/${T.id}/${i + 1}`, label: `Làm bài kiểm tra chặng ${i + 1}` };
  }
  const ex = T.exams.find((id) => !S?.exam?.[id]?.passed);
  return ex ? { href: `/de-thi/bai/${ex}`, label: "Sang Luyện đề thi" } : null;
}
// [sách, số bài hoặc id trang] → tên và đường dẫn trong Thư viện (dùng ở lời giải và trang đề thi)
export function refsOf(refs) {
  return (refs || []).map(([b, i]) => {
    const B = bookById(b), m = typeof i === "number" ? B?.lessons.find((l) => l.n === i) : B?.extras.find((x) => x.id === i);
    return m && { href: `/thu-vien/${b}/${i}`, name: typeof i === "number" ? `Bài ${i}: ${m.vi}` : m.vi, ico: m.kt ? "📖" : m.ico || "📗" };
  }).filter(Boolean);
}
// lưu điểm cao nhất
export function saveScore(s, group, key, pct) {
  s.prof ||= {}; s.prof[group] ||= {};
  if (pct >= (s.prof[group][key]?.pct ?? -1)) s.prof[group][key] = { pct, t: Date.now() };
}
