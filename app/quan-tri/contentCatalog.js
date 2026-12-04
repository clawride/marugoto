import * as courses from "@/components/courses";
import { PROGRAMS } from "@/lib/programs";
import { B1_TOPICS, EXAMS } from "@/lib/b1";
import { BOSSES, MATOME } from "@/lib/bosses";
import { LISTEN_BOSSES, LISTEN_FINAL, listenOf } from "@/lib/listenBosses";

export const catalog = [];
function row(path, type, label, source = {}, tracks, audio) {
  catalog.push({path,type,label,source,tracks,audio});
}
for (const course of Object.values(courses).filter(c => c?.base)) {
  const {base,C} = course;
  const program = PROGRAMS.find(p=>p.href===base);
  row(base,"Khóa học",course.title,{name:program.name,desc:program.desc});
  for (const l of C ? [...(C.intro ? [C.intro] : []), ...C.lessons] : B1_TOPICS) {
    const n = l.lesson ?? l.topic;
    row(base+"/"+n,"Bài học",course.title+" · Bài "+n+" · "+l.titleVi,l,l.listening,course.audio);
  }
  for (const b of C?.bosses || []) row(base+"/boss/"+b.topic,"Boss",course.title+" · "+b.name);
  for (const e of C?.exams || EXAMS) row(base+"/exam/"+e.n,"Bài thi",e.name);
  for (const [kind,list] of [["test",course.bookTests],["test",course.sampleTests],["rtest",course.rikaiTests],["review",course.reviews]]) {
    for (const t of list || []) row(base+"/"+kind+"/"+t.n,"Bài kiểm tra",course.title+" · "+(t.jp || (kind==="rtest"?"Rikai":kind==="review"?"Ôn tập":"Kiểm tra theo sách"))+" "+t.n);
  }
  if (!C) for (const e of EXAMS) row(base+"/test/"+e.n,"Bài kiểm tra",course.title+" · Đề mẫu "+e.n);
  for (const x of course.extra || []) if (x.href.startsWith(base+"/")) row(x.href,"Bài kiểm tra",course.title+" · "+x.title);
}
row("/boss","Khu thử thách","Sảnh thử thách boss");
row("/nghe","Khu thử thách","Sảnh thử thách nghe");
for (const b of BOSSES) row("/boss/"+b.lesson,"Boss","Boss bài "+b.lesson+" · "+b.name);
for (const b of MATOME) row("/boss/m/"+b.id,"Boss","Boss tổng hợp · "+b.name);
for (const b of LISTEN_BOSSES) row("/nghe/"+b.lesson,"Thử thách nghe","Bài nghe "+b.lesson+" · "+b.name,{},listenOf(b.lesson).items);
row("/nghe/final","Thử thách nghe","Boss nghe cuối · Ronova",{},LISTEN_FINAL);
