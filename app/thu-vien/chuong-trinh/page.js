import Tracks from "@/components/library/Tracks";
import Link from "next/link";
export const metadata = { title: "Chương trình học theo chuyên môn", description: "Lộ trình tiếng Nhật theo nghề: hộ lý – điều dưỡng, an toàn lao động, kỹ sư IT. Có bài luyện, kiểm tra từng chặng và bài thi cuối." };
export default function Page() {
  return (
    <>
      <Link href="/thu-vien" className="back">‹ Thư viện sách</Link>
      <div className="pagehead" style={{ marginTop: 10 }}>
        <h1>🎯 Chương trình học theo chuyên môn</h1>
        <p>Bài của các sách được xếp lại theo công việc thực tế. Mỗi chặng có bài học, bài luyện và một bài kiểm tra.</p>
        <div className="orn"><span /></div>
      </div>
      <Tracks />
    </>
  );
}
