import { A1C } from "@/lib/a1";
import { A21C } from "@/lib/a21";
import { A22 } from "@/lib/a22";
import { AB1 } from "@/lib/ab1";
import { B12 } from "@/lib/b12";
import { b1Topic } from "@/lib/b1";
import { MN1 } from "@/lib/mn1";
import { MN2 } from "@/lib/mn2";
import { MNC1 } from "@/lib/mnc1";
import { MNC2 } from "@/lib/mnc2";
import { LISTEN_FINAL, listenOf } from "@/lib/listenBosses";
import { courseRoot, textFields } from "@/lib/content";

const courses = {a1:A1C, a21:A21C, a22:A22, ab1:AB1, b12:B12, mn1:MN1, mn2:MN2, mnc1:MNC1, mnc2:MNC2};
export function checkSourceReferences(path, record) {
  if (courseRoot.test(path)) return;
  const [,course,id] = path.split("/");
  const lesson = course === "b1" ? b1Topic(+id) : courses[course]?.lessonOf(+id);
  const tracks = course === "nghe" ? (id === "final" ? LISTEN_FINAL : listenOf(+id)?.items) : lesson?.listening;
  if (record.fields) {
    const fields = textFields(lesson);
    if (Object.keys(record.fields).some(key => !Object.hasOwn(fields,key))) throw Error("Đoạn văn bản đã chọn không tồn tại trong bài gốc.");
  }
  if (record.listening && (!tracks || record.listening.some(item => {
    const ref = typeof item === "number" ? item : item.id;
    return typeof ref === "number" && !tracks[ref];
  }))) throw Error("Không tìm thấy bài nghe gốc. Hãy chọn lại bài trong danh mục.");
}
