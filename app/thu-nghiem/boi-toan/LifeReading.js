"use client";
import {useMemo,useState} from "react";
import {palaceReadings,lifePeriods,housesForPeriod,yearReading,eventTypes,recordEvent} from "@/lib/fortune/retrospective";
import {periodArcs} from "@/lib/fortune/palaceText";

function Language({jp,rom}) {
  return <div className="ft-ja"><span lang="ja">{jp}</span><small lang="ja-Latn">{rom}</small></div>;
}

function House({h}) {
  return <article className="ft-house" id={"ft-house-"+h.branch}>
    <header><small>{h.branch} · {h.stars.join(" · ") || "Vô chính diệu"}</small><h3>{h.palace}</h3><p>{h.note.title}</p></header>
    {h.stars.length===0 && <p>Cung này vô chính diệu. Đọc cùng {h.opposite.palace} ở {h.opposite.branch}{h.opposite.stars.length?" để tham chiếu "+h.opposite.stars.join(" và "):" để xét bối cảnh đối cung"}.</p>}
    {h.voices.map(v=><p key={v.star}><strong>{v.star}</strong> gợi cách {v.quality}. Ở cung {h.palace}, điều này có thể biểu hiện qua việc {v.approach}. Mặt trái là {v.shadow}.</p>)}
    <details><summary>Liên hệ các cung và dấu mốc để đối chiếu</summary>
      <dl><dt>Hai cung tam hợp</dt><dd>{h.partners.map(p=>p.palace+" ("+p.branch+")").join(" và ")}. Đọc chủ đề {h.note.title.toLocaleLowerCase("vi")} cùng {h.partners.map(p=>p.palace).join(" và ")} để tìm những việc ảnh hưởng lẫn nhau.</dd>
      <dt>Cung đối chiếu</dt><dd>{h.opposite.palace} ở {h.opposite.branch} · {h.opposite.stars.join(", ") || "Vô chính diệu"}.</dd>
      <dt>Thành tựu dễ bỏ sót</dt><dd>{h.note.gain}</dd>
      <dt>Khi gặp trở ngại</dt><dd>{h.note.setback}</dd>
      <dt>Dấu mốc gợi nhớ</dt><dd>{h.note.milestone}.</dd></dl>
    </details>
    <Language jp={h.note.jp} rom={h.note.rom}/>
  </article>;
}

const axes=[
  ["Mệnh","Thiên Di","Bản thân và thế giới bên ngoài","Khi đổi môi trường, bạn giữ được phẩm chất nào và phải học lại điều gì?"],
  ["Phụ Mẫu","Tật Ách","Nếp nuôi dưỡng và sức chịu tải","Kỳ vọng từ gia đình từng là động lực hay trở thành gánh nặng ở chặng nào?"],
  ["Phúc Đức","Tài Bạch","Giá trị sống và nguồn lực","Một quyết định về tiền bạc hay thời gian đã giúp bạn giữ được điều mình coi trọng ra sao?"],
  ["Điền Trạch","Tử Tức","Mái nhà và điều truyền lại","Những lần thay đổi chỗ ở đã ảnh hưởng thế nào tới việc chăm sóc hoặc dìu dắt người khác?"],
  ["Quan Lộc","Phu Thê","Đường nghề và người đồng hành","Có quyết định học tập hay công việc nào khiến hai người phải sắp xếp lại thời gian hoặc cam kết?"],
  ["Nô Bộc","Huynh Đệ","Tập thể và người thân cận","Ai đã giúp đỡ khi vai trò của bạn trong tập thể hoặc trong gia đình thay đổi?"],
];

function LifeAxes({houses}) {
  return <section><h2>Đọc chung 12 cung</h2><p>Đặt từng cặp cung đối diện cạnh nhau để xem một thay đổi ở mặt này có thể kéo theo điều gì ở mặt kia.</p>
    <div className="ft-axes">{axes.map(([a,b,title,question])=>{
      const left=houses.find(h=>h.palace===a),right=houses.find(h=>h.palace===b);
      return <article key={a}><small>{a} ↔ {b}</small><h3>{title}</h3>
        <p>Ở {a}, trọng tâm là {left.voices[0]?.approach || left.note.title.toLowerCase()}; ở {b}, đó là {right.voices[0]?.approach || right.note.title.toLowerCase()}.</p><p>{question}</p></article>;
    })}</div><Language jp="一つの転機を、仕事や家族など複数の面から振り返りましょう。" rom="Hitotsu no tenki o, shigoto ya kazoku nado fukusū no men kara furikaerimashō."/></section>;
}

function PeriodTheme({house,age}) {
  const voice=house.voices[0];
  const child=age<18;
  return <div className="ft-period-theme"><b>{house.palace} ở {house.branch}</b>
    <p>{house.note.title}. {voice && <>Hình tượng {voice.star} đặt trọng tâm vào việc {voice.approach}.</>}</p>
    {child?<><p><strong>Thành tựu có thể đối chiếu.</strong> {age<7?"Tự làm được một việc trước đó luôn cần người lớn giúp.":"Hoàn thành một môn học khó hoặc lần đầu tự đảm nhận một việc cho cả nhóm."}</p>
      <p><strong>Thăng trầm và bước ngoặt.</strong> {age<7?"Một thay đổi về người chăm sóc hoặc nơi ở có thể làm xáo trộn nếp quen. Hãy hỏi người thân khi nào sinh hoạt đã ổn định trở lại.":"Một kỳ thi chưa đạt, lần đổi lớp hoặc rời một nhóm bạn có thể khiến hướng học tập thay đổi. Hãy đối chiếu với việc đã làm tiếp sau mốc đó."}</p></>:<>
      <p><strong>Thành tựu có thể gặp.</strong> Một biểu hiện cụ thể là {periodArcs[house.palace][0]}. {house.note.gain}</p>
      <p><strong>Thăng trầm và thất bại.</strong> Kịch bản cần đối chiếu là {periodArcs[house.palace][1]}. {house.note.setback}</p>
      <p><strong>Bước ngoặt có thể đối chiếu.</strong> Hãy tìm trong ký ức {house.note.milestone}.</p></>}
    <Language jp={child?"幼い頃の変化を、家族の記憶と照らし合わせましょう。":house.note.jp} rom={child?"Osanai koro no henka o, kazoku no kioku to terashiawasemashō.":house.note.rom}/>
  </div>;
}

function EventForm({birth,today,onAdd}) {
  const [error,setError]=useState("");
  function save(e) {
    e.preventDefault();
    const form=e.currentTarget,fd=new FormData(form);
    try {
      onAdd(recordEvent(fd.get("date"),fd.get("type"),fd.get("note"),birth,today));
      form.reset();setError("");
    }catch(err){setError(err.message);}
  }
  return <details className="ft-event-form"><summary>Ghi một dấu mốc đã xảy ra</summary>
    <p>Dấu mốc chỉ hiện trong lần xem này và được xếp vào chặng tương ứng theo ngày bạn chọn.</p>
    <form onSubmit={save}><label>Ngày xảy ra<input name="date" type="date" min={birth} max={today} required/></label>
      <label>Loại dấu mốc<select name="type">{eventTypes.map(t=><option key={t}>{t}</option>)}</select></label>
      <label className="ft-event-note">Điều đã xảy ra<input name="note" maxLength={240} required placeholder="Ví dụ: Hoàn thành khóa tiếng Nhật đầu tiên"/></label>
      <button type="submit">Thêm vào dòng đời</button>{error && <p role="alert">{error}</p>}</form></details>;
}
const fmtDate=s=>s.split("-").reverse().join("/");
function Timeline({person,day,chart,houses,periods,events,add,remove,direction,setDirection}) {
  const [selected,setSelected]=useState(null);
  const first=periods[0].from,last=periods.at(-1).to,year=selected??last;
  const annual=yearReading(chart,year),annualHouse=houses.find(h=>h.palace===annual.palace);
  const currentPeriod=periods.find(p=>p.from<=year && year<=p.to);
  const related=currentPeriod?housesForPeriod(chart,currentPeriod,direction):[];
  return <section><h2>Dòng đời từ khi sinh đến nay</h2>
    <p>{fmtDate(person.birth)} – {fmtDate(day)} · {periods.at(-1).end} tuổi mụ. Các khoảng năm bên dưới tính theo âm lịch. Lời luận gợi những khả năng để đối chiếu; dấu mốc do bạn ghi mới được trình bày như sự kiện đã xảy ra.</p>
    <label className="ft-turn">Chiều an đại hạn<select value={direction} onChange={e=>setDirection(e.target.value)}>
      <option value="both">Đối chiếu cả hai chiều</option><option value="forward">Thuận · dương nam hoặc âm nữ</option><option value="reverse">Nghịch · âm nam hoặc dương nữ</option></select></label>
    <p>Can năm sinh thuộc {chart.polarity}. Đại hạn đầu đóng tại Mệnh từ {chart.cycleNumber} tuổi mụ, mỗi hạn kế tiếp đi một cung. Khi xem hai chiều, các cung khác nhau là hai cách đọc thay thế.</p>
    <EventForm birth={person.birth} today={day} onAdd={add}/>
    <ol className="ft-periods">{periods.map(p=>{
      const names=housesForPeriod(chart,p,direction), recorded=events.filter(e=>e.year>=p.from && e.year<=p.to);
      return <li key={p.start}><header><small>{p.from===p.to?p.from:p.from+"–"+p.to} âm lịch</small><h3>{p.start===p.end?p.start:p.start+"–"+p.end} tuổi mụ · {p.turn===null?"Những năm đầu đời":"Đại hạn "+(p.turn+1)}</h3></header>
        {p.turn===null?<><p>Chặng trước đại hạn đầu lấy nếp chăm sóc và nơi ở làm nền. Có thể hỏi lại người thân về người nuôi dưỡng, lần đổi chỗ ở hoặc kỹ năng đầu tiên tự làm được.</p>
          <Language jp="生まれた頃の暮らしについて、家族に聞いてみましょう。" rom="Umareta koro no kurashi ni tsuite, kazoku ni kiite mimashō."/></>:names.map((n,i)=>
          <div key={n}>{names.length>1 && <small>{i===0?"Nếu an thuận":"Nếu an nghịch"}</small>}<PeriodTheme house={houses.find(h=>h.palace===n)} age={p.end}/></div>)}
        {recorded.length>0 && <div className="ft-recorded"><b>Dấu mốc bạn ghi</b>{recorded.map(e=><p key={e.id}><time>{fmtDate(e.date)}</time> · {e.type} · {e.text} <button type="button" aria-label={"Bỏ dấu mốc "+e.text} onClick={()=>remove(e.id)}>Bỏ</button></p>)}</div>}
      </li>;
    })}</ol>
    <div className="ft-annual"><label>Đối chiếu một năm âm lịch<select value={year} onChange={e=>setSelected(Number(e.target.value))}>
      {Array.from({length:last-first+1},(_,i)=>last-i).map(n=><option key={n}>{n}</option>)}</select></label>
      <p>Năm chi <b>{annual.branch}</b> đặt lưu Thái Tuế tại <b>{annual.palace}</b>. {related.length>0?"Trong bối cảnh đại hạn "+related.join(" hoặc ")+", hãy xem năm này qua chủ đề ":"Chủ đề để đối chiếu là "}{annualHouse.note.title.toLowerCase()}.</p>
      <p>{year-first+1<=12?"Có điều gì thay đổi trong nếp sinh hoạt hoặc việc học mà người thân còn nhớ?":annualHouse.note.setback}</p>
      <Language jp="この年に何が変わったか、覚えている出来事を一つ挙げてみましょう。" rom="Kono toshi ni nani ga kawatta ka, oboete iru dekigoto o hitotsu agete mimashō."/>
    </div></section>;
}

export default function LifeReading({person,day,chart}) {
  const houses=useMemo(()=>palaceReadings(chart),[chart]);
  const periods=lifePeriods(chart,day);
  const [events,setEvents]=useState([]);
  const [direction,setDirection]=useState("both");
  function add(event) {
    const item={...event,id:crypto.randomUUID()};
    setEvents(old=>[...old,item].sort((a,b)=>a.date.localeCompare(b.date)));
  }
  const roots=houses[0],career=houses.find(h=>h.palace==="Quan Lộc"),wealth=houses.find(h=>h.palace==="Tài Bạch");
  const latest=periods.at(-1);
  const latestHouses=housesForPeriod(chart,latest,direction);
  return <>
    <section><h2>Luận giải toàn bộ 12 cung</h2><nav className="ft-house-links" aria-label="Đi đến cung">{houses.map(h=><a key={h.branch} href={"#ft-house-"+h.branch}>{h.palace}</a>)}</nav>
      <div className="ft-houses">{houses.map(h=><House key={h.branch} h={h}/>)}</div></section>
    <LifeAxes houses={houses}/>
    <Timeline person={person} day={day} chart={chart} houses={houses} periods={periods} events={events} add={add} remove={id=>setEvents(old=>old.filter(e=>e.id!==id))} direction={direction} setDirection={setDirection}/>
    <section><h2>Tổng luận từ ngày sinh đến hiện tại</h2>
      <p>Từ lúc sinh đến {Math.min(chart.cycleNumber-1,latest.end)} tuổi mụ, điểm khởi đầu là những người nuôi dưỡng và môi trường sống. {latest.turn===null?"Dòng đời hiện mới ở chặng đầu này.":latest.turn===0?"Chặng hiện tại là đại hạn Mệnh đầu tiên: các lựa chọn và thói quen đang dần định hình bản sắc.":`Từ ${chart.cycleNumber} tuổi mụ, đại hạn Mệnh mở đầu quá trình tự định hướng. Đến nay lá số đã đi qua ${latest.turn} đại hạn trọn vẹn và đang ở đại hạn ${latest.turn+1}, bắt đầu từ năm âm lịch ${latest.from}.`}</p>
      <p>Hạt nhân lá số của {person.name} nằm ở Mệnh tại {roots.branch}. {roots.voices[0] && <>Nét nổi bật là {roots.voices[0].quality}. </>}
      Trong học tập và công việc, nét ấy có thể chuyển thành khả năng {career.voices[0]?.approach || "bồi đắp chuyên môn"}. Về nguồn lực, câu hỏi xuyên suốt là làm thế nào để {wealth.voices[0]?.approach || "giữ được thành quả"}.</p>
      {latest.end>=18 && latestHouses.map((name,i)=><p key={name}><strong>{latestHouses.length===1?"Trọng tâm chặng hiện tại":i===0?"Đọc theo chiều thuận":"Đọc theo chiều nghịch"} · {name}.</strong> Một đường phát triển có thể là {periodArcs[name][0]}. Bước ngoặt ngược chiều đáng đối chiếu là {periodArcs[name][1]}.</p>)}
      {events.length?<><h3>Những sự kiện bạn đã xác nhận</h3><p>Mốc sớm nhất bạn ghi là “{events[0].text}” ngày {fmtDate(events[0].date)}. {events.length>1 && <>Đến {fmtDate(events.at(-1).date)}, mốc gần nhất là “{events.at(-1).text}”. </>}Các mốc này được đặt vào đúng chặng tuổi bên trên để bạn so lại với lời luận.</p><dl className="ft-facts">{eventTypes.map(type=>{
        const list=events.filter(e=>e.type===type);
        return list.length>0 && <div key={type}><dt>{type} · {list.length}</dt><dd>{list.map(e=><p key={e.id}>{fmtDate(e.date)} · {e.text}</p>)}</dd></div>;
      })}</dl></>:<p>Chưa có dấu mốc cá nhân được xác nhận. {latest.end<18?"Có thể bắt đầu bằng lời kể của người chăm sóc về một thay đổi trong nếp nhà, bước tiến đầu tiên hoặc lần phải tập lại một việc khó.":`Để đối chiếu thành tựu, hãy bắt đầu từ ${career.note.milestone}. Để tìm một đoạn thăng trầm, hãy xem quyết định đó đã ảnh hưởng thế nào đến nơi sống và người đồng hành.`}</p>}
      <Language jp="実際の出来事を手がかりに、転機で得たものと、うまくいかなかったことを振り返りましょう。" rom="Jissai no dekigoto o tegakari ni, tenki de eta mono to, umaku ikanakatta koto o furikaerimashō."/>
    </section></>;
}
