// Published records contain only changes to the original catalog.
const course = "(?:a1|a21|a22|ab1|b1|b12|mn1|mn2|mnc1|mnc2)";
export const courseRoot = new RegExp("^/" + course + "$");
export const lessonPath = new RegExp("^/" + course + "/\\d+$");
const coursePage = new RegExp("^/" + course + "(?:/(?:\\d+|(?:boss|exam|test|rtest|review)/\\d+|nihongo-check|kiroku))?$");
const specialPage = /^\/(?:nghe(?:\/(?:\d+|final))?|boss(?:\/(?:\d+|m\/[a-z0-9-]+|them-[a-f0-9-]+))?|de-thi\/bai\/[a-z0-9-]+)$/;
export const managedPath = (p) => typeof p === "string" && p.length <= 120 && (coursePage.test(p) || specialPage.test(p));
export const customBossPath = (p) => /^\/boss\/them-[a-f0-9-]+$/.test(p);
export const EMPTY_CONTENT = {};
const object = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const string = (v, max, empty = false) => typeof v === "string" && v.length <= max && (empty || v.trim().length > 0);
const textKey = /^(?:(?:title|titleVi|name|desc)|cando\.\d+|(?:reading|grammar|vocab|grammarQ|order|fill|kanji)\.\d+(?:\.(?:questions|examples|glossary)\.\d+)?\.(?:title|text|vi|jp|kana|point|explain|hint|q|genre|r|example|meaning))$/;
const check = (ok, message) => { if (!ok) throw new Error(message); };
export function validateRecord(path, v) {
  check(managedPath(path) && object(v), "Đường dẫn hoặc bản ghi không hợp lệ.");
  const keys = ["hidden", "note", "html", "height"];
  if (courseRoot.test(path) || lessonPath.test(path)) keys.push("fields");
  if (lessonPath.test(path) || /^\/nghe\/(?:\d+|final)$/.test(path)) keys.push("listening");
  if (customBossPath(path)) keys.push("boss");
  check(Object.keys(v).every(k => keys.includes(k)), "Có thuộc tính không được hỗ trợ trên trang này.");
  if ("hidden" in v) check(typeof v.hidden === "boolean", "hidden phải là true hoặc false.");
  if ("note" in v) check(string(v.note, 12000, true), "Ghi chú tối đa 12.000 ký tự.");
  if ("html" in v) check(string(v.html,40000,true), "Khối HTML tối đa 40.000 ký tự.");
  if ("height" in v) check(Number.isInteger(v.height) && v.height>=100 && v.height<=900,"Chiều cao khối HTML từ 100 đến 900 px.");
  if ("fields" in v) {
    check(object(v.fields) && Object.entries(v.fields).every(([k,t]) => (courseRoot.test(path) ? ["name","desc"].includes(k) : textKey.test(k)) && string(t, 20000)), "Trường văn bản hoặc giá trị không hợp lệ.");
  }
  if ("listening" in v) {
    check(Array.isArray(v.listening) && v.listening.length <= 150, "Danh sách nghe tối đa 150 mục.");
    const ids = new Set();
    for (const [i,it] of v.listening.entries()) {
      const ref = Number.isInteger(it) ? it : it?.id;
      check((Number.isInteger(ref) && ref >= 0 && ref < 1000 || typeof ref === "string" && /^new-[a-z0-9-]{1,60}$/.test(ref)) && !ids.has(ref), "Mã bài nghe bị trùng hoặc không hợp lệ ở mục " + (i+1));
      ids.add(ref);
      if (Number.isInteger(it)) continue;
      check(object(it) && string(it.title,300) && string(it.situation,3000,true), "Điền tên và tình huống cho bài nghe " + (i+1));
      check(string(it.file,800,true) && (!it.file || /^https:\/\/[^\s"'<>]+$/i.test(it.file) || /^[\p{L}\p{N} _./()[\]#^\x60-]+\.mp3$/iu.test(it.file) && !it.file.includes("..")), "Nhập URL HTTPS hoặc tên tệp MP3 trong thư mục sách.");
      check(Array.isArray(it.lines) && it.lines.length <= 180 && (it.lines.length || it.file) && it.lines.every(l=>object(l) && string(l.t,3000) && string(l.sp,100,true) && (l.vi == null || string(l.vi,3000,true)) && (l.g == null || ["m","f"].includes(l.g))), "Mỗi dòng thoại cần có nội dung; có thể dùng tệp âm thanh thay lời thoại.");
      check(Array.isArray(it.questions) && it.questions.length > 0 && it.questions.length <= 80 && it.questions.every(q=>object(q) && string(q.q,3000) && Array.isArray(q.opts) && q.opts.length>=2 && q.opts.length<=10 && q.opts.every(o=>string(o,1800)) && Number.isInteger(q.a) && q.a>=0 && q.a<q.opts.length && (q.explain == null || string(q.explain,6000,true))), "Mỗi câu hỏi cần ít nhất hai lựa chọn và một đáp án đúng hợp lệ.");
      if (path.startsWith("/nghe/")) check(it.questions.length === 1, "Mỗi lượt thử thách nghe dùng một câu hỏi. Thêm lượt mới nếu cần thêm câu.");
    }
  }
  if (customBossPath(path)) check(object(v.boss) && string(v.boss.name,120) && Number.isInteger(v.boss.lesson) && v.boss.lesson>=1 && v.boss.lesson<=18 && Number.isInteger(v.boss.hp) && v.boss.hp>=1 && v.boss.hp<=10000000, "Boss cần tên, bộ câu hỏi bài 1–18 và HP từ 1 đến 10.000.000.");
}
export function hiddenPage(pages, path) {
  const parts = path.split("/").filter(Boolean);
  return parts.some((_,i) => pages["/" + parts.slice(0,i+1).join("/")]?.hidden);
}
export function textFields(source, prefix = "", result = {}) {
  if (!source || typeof source !== "object") return result;
  for (const [key,value] of Object.entries(source)) {
    const path = prefix ? prefix+"."+key : key;
    if (typeof value === "string" && textKey.test(path)) result[path] = value;
    else if (typeof value === "object" && /^(reading|vocab|grammar|grammarQ|order|fill|kanji|cando)(\.|$)/.test(path)) textFields(value,path,result);
  }
  return result;
}
export function editTrack(original, id) {
  return { id, title:original.title || original.q || "", situation:original.situation || "", file:original.file || (original.track ? (original.src === "R" ? "Rikai/" : "Katsudou/")+original.track+".mp3" : ""),
    lines:original.tts || original.lines || [], questions:original.questions || [{q:original.q,opts:original.opts,a:original.a,explain:original.explain || ""}] };
}
export function resolveTracks(original, entries) {
  if (!entries) return original;
  return entries.flatMap(it => {
    if (Number.isInteger(it)) return original[it] ? [{...original[it], contentId:it}] : [];
    const base = original[it.id] || {};
    return [{ ...base, title:it.title, situation:it.situation, file:it.file, track:it.file === base.file ? base.track : "", tts:it.lines, lines:it.lines, questions:it.questions, contentId:it.id,
      ...(base.q || !base.questions ? {...it.questions[0],type:base.type || "mc"} : {}) }];
  });
}
export function editedLesson(source, record) {
  if (!source || !record) return source;
  const out = record.fields ? structuredClone(source) : {...source};
  for (const [path,value] of Object.entries(record.fields || {})) {
    if (!textKey.test(path)) continue;
    const keys=path.split("."), last=keys.pop();
    const obj=keys.reduce((o,k)=>o?.[k],out);
    if (obj && Object.hasOwn(obj,last) && typeof obj[last]==="string") obj[last]=value;
  }
  if (record.listening) out.listening=resolveTracks(source.listening || [],record.listening);
  return out;
}
