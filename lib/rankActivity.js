import { examRankOf } from "@/lib/rewards";

const courses = {
  b1:"Marugoto B1-1", a22:"Marugoto A2-2", ab1:"Marugoto A2/B1", a1:"Marugoto A1",
  a21:"Marugoto A2-1", b12:"Marugoto B1-2", mn1:"Minna sơ cấp 1", mn2:"Minna sơ cấp 2",
  mnc1:"Minna trung cấp 1", mnc2:"Minna trung cấp 2",
};

export const sources = {
  vocab:"Luyện từ vựng", lessons:"Các phần bài học", boss:"Thử thách boss",
  listen:"Thử thách nghe", script:"Kana và Kanji", cert:"Thi chứng chỉ",
  exam:"Luyện đề thi", correct:"Câu trả lời đúng",
};

export const rankLabels = {
  vocab:"Bài luyện từ vựng", boss:"Boss từng bài A2-1", listen:"Bài nghe A2-1", final:"Ronova · sao nhân ba",
  kana:"Hiragana và Katakana", kanji:"Luyện Kanji", correct:"Câu đúng tích lũy", jlpt:"Đề JLPT", kyu:"Đề thi hệ 級",
  ...courses,
};

// A record predating the counter proves at least one completion.
export function recordRankRun(current, previous) {
  current.minimumRuns = previous ? (previous.minimumRuns || previous.runs == null) : false;
  current.runs = (previous?.runs ?? (previous ? 1 : 0)) + 1;
}

const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
export const activityTotal = rows => rows.reduce((sum,r) => sum + r.points, 0);
export function rankActivity(S) {
  const rows = [];
  function add(group, key, records, getStars, counter = "runs") {
    let items=0, runs=0, points=0, minimum=false;
    for (const [id,r] of Object.entries(records || {})) {
      if (!r || typeof r !== "object") continue;
      if (counter === "tries" && r.tries === 0 && !r.last && !r.passed) continue;
      items++;
      points += 100 * count(getStars(r,id));
      runs += count(r[counter] ?? 1);
      if (r[counter] == null || (counter === "runs" && r.minimumRuns)) minimum = true;
    }
    if (items) rows.push({group,key,items,runs,points,minimum});
  }
  add("vocab","vocab",S.best,r=>r.pct>=95?3:r.pct>=80?2:r.pct>=60?1:0);
  add("boss","boss",S.boss,r=>r.best);
  const {final,...lessons} = S.listen || {};
  add("listen","listen",lessons,r=>r.best);
  if (final) add("listen","final",{final},r=>r.best*3);
  add("script","kana",S.kana?.p,r=>r.stars);
  add("script","kanji",S.kanji?.p,r=>r.stars);
  for (const key of Object.keys(courses)) {
    const course = S[key];
    if (!course) continue;
    add(key==="b1"?"script":"lessons",key,course.p,r=>r.stars);
    if (key!=="b1") add("boss",key,course.boss,r=>r.best);
    add("cert",key,course.ex,r=>(r.passed?5:0)+(r.excellent?5:0),"attempts");
  }
  const exams = Object.entries(S.exam || {});
  for (const key of ["jlpt","kyu"]) {
    const records = exams.filter(([id])=>id.startsWith("kyu") === (key==="kyu"));
    add("exam",key,Object.fromEntries(records),(r,id)=>r.passed?examRankOf(id)+(r.great?5:0):0,"tries");
  }
  const right = count(S.total);
  if (right) rows.push({group:"correct",key:"correct",items:right,runs:0,points:Math.min(99999,right),minimum:false});
  return rows;
}

// Only predefined labels and aggregate numbers can be published.
export function validActivity(rows,score) {
  if (!Array.isArray(rows) || rows.length > 50) return false;
  const seen = new Set();
  for (const r of rows) {
    if (!r || typeof r.group !== "string" || typeof r.key !== "string" || !Object.hasOwn(sources,r.group) || !Object.hasOwn(rankLabels,r.key) ||
        Object.keys(r).some(k=>!["group","key","points","items","runs","minimum"].includes(k)) ||
        ![r.points,r.items,r.runs].every(n=>Number.isSafeInteger(n) && n>=0 && n<=100000000) ||
        typeof r.minimum !== "boolean" || seen.has(r.group+"/"+r.key)) return false;
    seen.add(r.group+"/"+r.key);
  }
  return activityTotal(rows)===score;
}
