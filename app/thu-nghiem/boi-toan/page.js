"use client";

import {useEffect,useRef,useState} from "react";
import {FortuneWheel,SimpleSky} from "./FortuneWheel";
import useLivePlace from "./useLivePlace";
import {wheelReading} from "@/lib/fortune/wheel";
import {dailyAdvice} from "@/lib/fortune/dailyAdvice";
import BirthForm from "./BirthForm";
import LifeReading from "./LifeReading";
import {Observation,useWeather} from "./Observation";
import {localDay,skyAt,soundSpeed} from "@/lib/fortune/sky";
import {branches,reading} from "@/lib/fortune/reading";
import {lifeLines,topics,verdicts,vocabulary} from "@/lib/fortune/language";
import "./fortune.css";

function Japanese({text,rom}) {
  return <div className="ft-ja"><span lang="ja">{text}</span><small lang="ja-Latn">{rom}</small></div>;
}
const chartCells=[[3,4],[2,4],[1,4],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[4,2],[4,3],[4,4]];

function NatalChart({chart}) {
  const [active,select]=useState(chart.life),cell=chart.chart[active];
  return <section><h2>Tinh bàn ngày sinh</h2><p>Chạm một cung để xem các chính tinh tọa thủ.</p>
    <div className="ft-chart">{chart.chart.map((c,i)=><button key={c.branch} type="button" aria-pressed={active===i} onClick={()=>select(i)}
      style={{gridColumn:chartCells[i][0],gridRow:chartCells[i][1]}}><small>{c.branch}</small><strong>{c.palace}</strong></button>)}
    <div className="ft-chart-core" aria-live="polite"><small>{cell.branch} · Cung {cell.palace}</small><b>{cell.stars.join(" · ") || "Vô chính diệu"}</b><span>{cell.stars.length?"Chính tinh tọa thủ":"Cung này không có chính tinh tọa thủ."}</span></div></div>
    <p>Ngày sinh âm lịch <b>{chart.lunar.day}/{chart.lunar.month}{chart.lunar.leap?" nhuận":""}/{chart.lunar.year}</b> · năm {chart.yearLabel}, ngày {chart.dayLabel}, giờ {chart.hourLabel}. Năm sinh thuộc {chart.polarity}, nạp âm hành {chart.element}. Cung Mệnh an tại {branches[chart.life]}, {chart.cycle} {chart.cycleNumber} cục.</p></section>;
}
function environment(weather,sky) {
  if(weather.current?.weather_code>=95)return [1,"Mô hình khí tượng báo dông tại điểm xem. Hãy đối chiếu bản tin địa phương trước khi sắp lịch ngoài trời.","雷雨の予報です。外出の前に地域の気象情報を確認しましょう。","Raiu no yohō desu. Gaishutsu no mae ni chiiki no kishō jōhō o kakunin shimashō."];
  if(weather.current?.cloud_cover>=75)return [2,"Mây phủ nhiều. Khi đọc tinh bàn, hãy dùng la bàn mô phỏng để đối chiếu hướng sao.","雲が多いので、星の方角は星図で確かめましょう。","Kumo ga ōi node, hoshi no hōgaku wa seizu de tashikamemashō."];
  if(sky.sun.alt>=0)return [3,"Mặt Trời đang ở trên chân trời. Có thể đối chiếu hướng nắng rồi trở lại xem các sao sau hoàng hôn.","今は昼です。太陽の方角を確かめ、日没後に星図を見直しましょう。","Ima wa hiru desu. Taiyō no hōgaku o tashikame, nichibotsugo ni seizu o minaoshimashō."];
  return [3,"Mặt Trời đã xuống dưới chân trời. Dùng tên sao trên la bàn làm từ khóa để tập nhận diện chòm sao.","太陽は地平線の下にあります。星の名前を手がかりに星座を探してみましょう。","Taiyō wa chiheisen no shita ni arimasu. Hoshi no namae o tegakari ni seiza o sagashite mimashō."];
}
function Result({person,live}) {
  const [now,tick]=useState(()=>Date.now());
  useEffect(()=>{const t=setInterval(()=>tick(Date.now()),60000);return ()=>clearInterval(t);},[]);
  const tracked=person.placeMode==="live";
  const place=(tracked && live.fix)||person.place;
  const [weather,retry]=useWeather(place);
  const zone=(tracked && weather.zone)||place.zone;
  const day=localDay(now,zone),r=reading(person,day,place),advice=dailyAdvice(r,day);
  const outcome=wheelReading(r,day);
  const sky=skyAt(now,place.lat,place.lon);
  const [priority,...observation]=environment(weather,sky),life=lifeLines[r.chart.element];
  const notices=[
    [priority,"Điều kiện tại nơi xem",...observation],
    [r.type==="hung"?2:3,"Lưu ý cho "+person.name,...advice.checkpoint],
  ].sort((a,b)=>a[0]-b[0]);
  const speed=soundSpeed(weather.current?.temperature_2m);
  const quiet=speed!==null && (sky.sun.alt<0 || weather.current.cloud_cover>=75);
  return <div className="ft-result" data-no-text-edit>
    <FortuneWheel key={day+"-"+outcome.index} outcome={outcome} chart={r.chart} advice={advice}/>
    <SimpleSky person={person} place={place} sky={sky} weather={weather} now={now} live={live.enabled}/>
    <section className={"ft-verdict ft-"+r.type}><div><small>Quẻ ngày {day.split("-").reverse().join("/")} · {place.label}</small><h2>{r.hex}</h2>
    <p>{person.name} · {r.age} tuổi · {r.chart.polarity} {r.chart.element} · {verdicts[r.type][0]}</p>
    <p>Ngày xem là {r.todayLabel}. Trên lá số của {person.name}, chi {advice.house.branch} nằm ở cung <b>{advice.house.palace}</b>. Đó là chủ đề cho lời khuyên hôm nay.</p></div>
    <figure className="ft-hex" aria-label={`Sáu hào của quẻ ${r.hex}`}>{r.lines.map((solid,i)=><i key={i} className={solid?"solid":"broken"}/>)}<figcaption>{r.upper} trên · {r.lower} dưới</figcaption></figure></section>
    <div className="ft-pair"><NatalChart chart={r.chart}/><Observation place={place} ms={now} zone={zone} sky={sky} weather={weather} retry={retry}/></div>
    <section><h2>Điều cần lưu ý hôm nay</h2><ol className="ft-notices">{notices.map(([p,title,line,jp,rom])=><li key={title}><b>Ưu tiên {p}</b><div><strong>{title}</strong><p>{line}</p><Japanese text={jp} rom={rom}/></div></li>)}</ol>
    <p className="ft-key">Mức 1 cần xem trước khi lên lịch, mức 2 cần cân nhắc, mức 3 là gợi ý. Cát chỉ nét thuận, hung chỉ điểm cần thận trọng, bình chỉ thế cân bằng.</p></section>
    <section><h2>Tình duyên, sự nghiệp và gia đình hôm nay</h2><div className="ft-topics">{topics.map(t=>{
      const {house,tone,example,star,borrowed}=advice.topics[t.palace];
      const [vi,jp,rom]=t.lines[tone].map((line,i)=>line+" "+example[i]);
      return <article key={t.palace}><small>{t.jp} · {t.rom}</small><h3>{t.title}</h3><b>{verdicts[tone][0]} · {house.branch}</b>
        <p>{vi}</p><Japanese text={jp} rom={rom}/><small>Cung {t.palace} · {borrowed?"Mượn sao "+star+" từ cung đối diện":house.stars.join(", ")}</small></article>;
    })}</div></section>
    <section className="ft-life"><h2>Ngũ hành và gợi ý trong ngày</h2><p>{life[0]}</p><Japanese text={life[1]} rom={life[2]}/>
    <p>Điểm tựa của {person.name} là hành {r.chart.element}. Hôm nay mang can chi {r.todayLabel}, thiên can hành {r.todayElement}. {sky.stars[0] && <>Tại {place.label}, sao {sky.stars[0].name} đang ở cao trong nhóm sao tham chiếu. </>}
    {speed!==null && <>Ở nhiệt độ mô hình hiện tại, một âm 440 Hz có bước sóng khoảng {(speed/440).toLocaleString("vi-VN",{maximumFractionDigits:2})} m. {quiet?"Trời tối hoặc nhiều mây, hãy chọn một phút luyện nghe rồi đọc lại câu tiếng Nhật của quẻ.":"Trong ánh ngày, hãy tìm hướng Mặt Trời trên la bàn rồi đọc thành tiếng một từ chỉ phương hướng."}</>}</p>
    {speed!==null && (quiet?<Japanese text="静かに耳を傾けてから、今日の言葉を読みましょう。" rom="Shizuka ni mimi o katamukete kara, kyō no kotoba o yomimashō."/>:<Japanese text="太陽の方角を確かめて、その方角を日本語で言ってみましょう。" rom="Taiyō no hōgaku o tashikamete, sono hōgaku o nihongo de itte mimashō."/>)}</section>
    {person.birth<=day && <LifeReading person={person} day={day} chart={r.chart}/>}
    <section><h2>Từ vựng cần chú ý</h2><dl className="ft-words">{[...vocabulary,["転機","てんき","tenki","bước ngoặt"],["挫折","ざせつ","zasetsu","vấp ngã, thất bại"],["成果","せいか","seika","thành quả"],["出来事","できごと","dekigoto","sự kiện"]].map(([jp,kana,rom,vi])=><div key={jp}><dt lang="ja">{jp} <small>{kana}</small></dt><dd><i lang="ja-Latn">{rom}</i> · {vi}</dd></div>)}</dl></section>
    <details className="ft-method"><summary>Quẻ được tính như thế nào?</summary>
    <p>Ngày dương đã nhập được tra theo âm lịch Việt Nam UTC+7. Giờ sinh dùng giờ dân sự đã nhập, giờ Tý từ 23:00 đến 00:59, ngày đổi lúc 00:00. Tháng nhuận dùng cùng số tháng. Cung Mệnh tính từ tháng âm và giờ sinh, cục lấy theo nạp âm của cung Mệnh. Ngày âm và số cục xác định vị trí 14 chính tinh.</p>
    <p>Phép lập quẻ của trang ghép hai quái từ tên, tuổi, ngày sinh âm, giờ sinh, ngày xem và tọa độ làm tròn. Ngày xem theo múi giờ của điểm quan sát. Nhãn cát, bình, hung dựa trên quan hệ ngũ hành của can ngày với nạp âm năm sinh. Từng cung xét thêm địa chi ngày đồng cung, tam hợp hoặc xung chiếu.</p>
    <p>Để viết lời khuyên riêng, trang tìm cung nằm ở chi của ngày xem trên lá số của bạn. Cung gợi ý một việc để làm. Chính tinh đầu tiên ở cung đó gợi ý cách bắt đầu. Nếu cung trống chính tinh, trang đọc sao ở cung đối diện. Lưu ý cá nhân xét thêm hành của can ngày sinh ({r.birthDayElement}) và ngày xem ({r.todayElement}).</p>
    <p>Vòng quay chọn một chủ đề theo thứ tự: năm mở đại hạn gặp ngày chi Mệnh, ngày gặp sao Thái Dương đắc hoặc hãm, rồi mới xét quan hệ ngũ hành và nhóm tam hợp của chi ngày. Thời tiết được đọc riêng để bạn biết khi nào dễ quan sát sao.</p>
    <p>La bàn tính hướng và độ cao từ thời gian, vĩ độ, kinh độ và tọa độ sao danh mục gần đúng. La bàn cập nhật mỗi phút. Ảnh vệ tinh chụp mặt đất theo ngày; khí tượng và chu kỳ ngày đêm tạo lời nhắc quan sát. Mô hình âm học dùng nhiệt độ để tính vận tốc và bước sóng. Đây là trải nghiệm văn hóa và học tiếng Nhật; phần luận là diễn giải biểu tượng.</p>
    <p className="ft-links"><a href="https://aa.usno.navy.mil/faq/alt_az">Thiên văn USNO</a><a href="https://open-meteo.com/">Khí tượng Open-Meteo</a><a href="https://www.geonames.org/">Địa danh GeoNames</a><a href="https://nasa-gibs.github.io/gibs-api-docs/">Ảnh NASA GIBS</a><a href="https://www.tuvianmenh.vn/phuong-phap-an-sao">Phép an sao</a><a href="https://ephongthuy.net/tra-cuu-sao-tu-vi-14-chinh-tinh.html">Bảng thế sao Thái Dương</a></p></details>
  </div>;
}
export default function FortunePage() {
  const live=useLivePlace();
  const [person,set]=useState(null),[edition,next]=useState(0),result=useRef(null);
  useEffect(()=>{if(edition)result.current?.focus();},[edition]);
  return <div className="fortune"><a className="ft-back" href="/thu-nghiem">‹ Khu thử nghiệm</a>
    <header className="ft-hero"><div><small lang="ja">東洋の占い <i lang="ja-Latn">Tōyō no uranai</i></small><h1>Bói toán phương Đông</h1><p>Lập tinh bàn từ ngày giờ sinh, đối chiếu bầu trời tại nơi bạn đứng và đọc quẻ hôm nay bằng tiếng Việt, tiếng Nhật.</p></div><div className="ft-seal" aria-hidden="true">☯</div></header>
    <BirthForm live={live} submit={p=>{set(p);next(n=>n+1);}}/>
    {person && <div ref={result} tabIndex={-1} aria-label="Kết quả lập quẻ"><Result key={edition} person={person} live={live}/></div>}
  </div>;
}
