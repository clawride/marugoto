"use client";
import {useEffect,useState} from "react";
import {branches} from "@/lib/fortune/reading";
import {skyAt,direction} from "@/lib/fortune/sky";
import {wheelLabels,distanceKm} from "@/lib/fortune/wheel";

const stems=["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"];
const elements=["Mộc","Hỏa","Thổ","Kim","Thủy"];
const lesson=[
  ["いつも通り、一歩ずつ進みましょう。","Itsumo dōri, ippo zutsu susumimashō."],
  ["小さなことから始めましょう。","Chiisana koto kara hajimemashō."],
  ["準備したことを試してみましょう。","Junbi shita koto o tameshite mimashō."],
  ["急がず、もう一度確かめましょう。","Isogazu, mō ichido tashikamemashō."],
  ["十年を一つの区切りとして考えます。","Jūnen o hitotsu no kugiri to shite kangaemasu."],
  ["難しいときは、助けを求めましょう。","Muzukashii toki wa, tasuke o motomemashō."],
  ["得意なことを生かしましょう。","Tokui na koto o ikashimashō."],
];
function ring(names,radius,size) {
  return names.map((name,i)=>{
    const a=i/names.length*Math.PI*2;
    return <text key={name} x={180+radius*Math.sin(a)} y={180-radius*Math.cos(a)} fontSize={size} textAnchor="middle" dominantBaseline="central">{name}</text>;
  });
}
export function FortuneWheel({outcome,chart}) {
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    if(media.matches){setReady(true);return;}
    const stop=()=>setReady(true),timer=setTimeout(stop,2450);
    media.addEventListener?.("change",stop);
    return ()=>{clearTimeout(timer);media.removeEventListener?.("change",stop);};
  },[]);
  return <section className="ft-wheel"><div className="ft-wheel-dial" style={{"--landing":(outcome.index*360/7)+"deg"}}>
    <svg viewBox="0 0 360 360" role="img" aria-label={"La bàn âm dương ngũ hành, mười can và mười hai chi"+(ready?" · "+outcome.label:"")}>
      <circle cx="180" cy="180" r="176" className="ft-wheel-rim"/>
      {wheelLabels.map((name,i)=>{const a=i*2*Math.PI/7;return <text key={name} x={180+147*Math.sin(a)} y={180-147*Math.cos(a)} textAnchor="middle" dominantBaseline="central" className={ready&&i===outcome.index?"landed":"sector"}>{name}</text>;})}
      <g className="ft-wheel-rotor" onAnimationEnd={()=>setReady(true)}>
        {[119,92,67,40].map(r=><circle key={r} cx="180" cy="180" r={r} className="ft-wheel-ring"/>)}
        {ring(branches,104,12)}{ring(stems,79,11)}{ring(elements,52,12)}
        <text x="180" y="180" dominantBaseline="central" textAnchor="middle" fontSize="52">☯</text>
        <path d="M174 62 L180 43 L186 62 Z" fill="#ffcf74"/>
      </g>
    </svg></div><div className="ft-wheel-caption"><small>La bàn âm dương · {chart.yearLabel} · hành {chart.element}</small>
      <div aria-live="polite" aria-atomic="true">{ready?<><h2>{outcome.label}</h2><p>{outcome.reason}</p><p><b>Hiểu đơn giản.</b> {outcome.action}</p><div className="ft-ja"><span lang="ja">{lesson[outcome.index][0]}</span><small lang="ja-Latn">{lesson[outcome.index][1]}</small></div></>:<h2>La bàn đang quay…</h2>}</div>
      <details><summary>Các ô trên la bàn nghĩa là gì?</summary><p><b>Bình</b> là đều đặn. <b>Cát</b> là thuận lợi. <b>Đại cát</b> là có hai dấu hiệu cùng thuận. <b>Hạn</b> nhắc mình chậm lại.</p><p><b>Đại hạn</b> là tên một chặng mười năm của lá số. <b>Đắc địa</b> là sao ở vị trí dễ phát huy. <b>Hãm địa</b> là vị trí khó phát huy. Một ô trên vòng quay không quyết định chuyện gì sẽ xảy ra.</p></details>
      <details><summary>Lá số của mình đọc ra sao?</summary><p>Hãy tưởng tượng lá số là một tờ giấy có 12 ô. Mỗi ô kể về một phần cuộc sống, như gia đình, bạn bè hay việc học. Ô nói về bản thân bạn gọi là <b>Mệnh</b>. Trên lá số này, ô Mệnh nằm ở <b>{branches[chart.life]}</b>.</p>
      <p>Năm sinh của bạn có tên <b>{chart.yearLabel}</b>. Chữ đầu là “can”, chữ sau là “chi”. Hành <b>{chart.element}</b> là một trong năm hình ảnh dùng để kể chuyện: cây, lửa, đất, kim loại và nước.</p></details></div></section>;
}

export function SimpleSky({person,place,sky,weather,now,live}){
  const origin=person.origin,hasOrigin=Number.isFinite(origin?.lat),star=sky.stars[0],humidity=weather.current?.relative_humidity_2m;
  const homeSky=hasOrigin?skyAt(now,origin.lat,origin.lon):null;
  return <section className="ft-simple"><h2>Nhìn trời hôm nay</h2>
    <p><b>Quê gốc:</b> {origin?.label||"Chưa nhập"}. <b>Nơi xem:</b> {place.label}{person.placeMode==="live"?(live?" (đang theo dõi)":" (tọa độ đã nhận)"):""}.</p>
    {homeSky && <p>Hai điểm cách nhau khoảng {distanceKm(origin,place).toLocaleString("vi-VN")} km theo đường chim bay. Ở quê là {homeSky.phase.toLowerCase()}, còn ở đây là {sky.phase.toLowerCase()}. {homeSky.stars[0] && <>Nhìn từ quê, sao {homeSky.stars[0].name} (chòm {homeSky.stars[0].group}) ở cao nhất trong nhóm sao của bản đồ.</>}</p>}
    <p><b>Mặt Trời:</b> ở hướng {direction(sky.sun.az)}, {sky.sun.alt>=0?"phía trên":"phía dưới"} đường chân trời. {star && <>Trong nhóm sao trên bản đồ, <b>{star.name}</b> của chòm {star.group} ở cao nhất. Trời sáng hoặc nhiều mây thì mắt mình khó thấy sao.</>}</p>
    <p><b>Độ ẩm:</b> {Number.isFinite(humidity)?humidity+"%. "+(humidity>=80?"Không khí khá ẩm.":humidity<40?"Không khí khá khô.":"Không khí có độ ẩm vừa phải."):"Chưa có số đo từ mô hình thời tiết."} Độ ẩm cho biết không khí có nhiều hay ít hơi nước so với mức nó có thể giữ ở nhiệt độ hiện tại.</p>
    <small>Ngày giờ sinh dùng để lập lá số. Bầu trời và thời tiết cho biết điều kiện ở nơi đang xem.</small></section>;
}
