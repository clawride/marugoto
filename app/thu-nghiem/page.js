"use client";
// 🧪 Khu thử nghiệm chức năng mới — các trò/chức năng đang thử, có thể thay đổi hoặc xóa
import Link from "next/link";
import { sfx } from "@/lib/sfx";

const LAB = [
  { href: "/thu-nghiem/boi-toan", ico: "☯", name: "Bói toán phương Đông", sub: "Lập tinh bàn theo ngày giờ sinh, xem bầu trời địa phương và đọc quẻ bằng tiếng Nhật có phiên âm.", tag: "Mới" },
  { href: "/thu-nghiem/the-bai", ico: "🎴", name: "Đấu thẻ Genshin Impact", sub: "Bàn 3×3, mỗi bên 5 thẻ, so 4 cạnh để lật thẻ đối thủ · luật Bằng nhau, Cộng, Liên hoàn, Nguyên tố", tag: "Mới" },
];

export default function LabPage() {
  return (
    <>
      <div className="pagehead">
        <h1>🧪 Khu Thử Nghiệm</h1>
        <p>Chức năng mới đang thử nghiệm — có thể còn lỗi và sẽ thay đổi theo góp ý.</p>
        <div className="orn"><span /></div>
      </div>
      <div className="progrid teyvat">
        {LAB.map((x) => {
          // Geolocation is allowed only on the fortune document.
          const Entry = x.href === "/thu-nghiem/boi-toan" ? "a" : Link;
          return (
            <Entry key={x.href} href={x.href} className="panel procard mini" onClick={() => sfx.page()}>
              <span className="proico" aria-hidden="true">{x.ico}</span>
              <div className="protxt"><h3>{x.name} {x.tag && <small className="labtag">{x.tag}</small>}</h3><p>{x.sub}</p></div>
            </Entry>
          );
        })}
      </div>
    </>
  );
}
