"use client";
import {useEffect,useRef,useState} from "react";
import OriginField,{findCities} from "./OriginField";
import {localDay} from "@/lib/fortune/sky";

const presets=[
  {label:"Hà Nội",lat:21.03,lon:105.85,zone:"Asia/Ho_Chi_Minh"},
  {label:"TP. Hồ Chí Minh",lat:10.78,lon:106.7,zone:"Asia/Ho_Chi_Minh"},
  {label:"Đà Nẵng",lat:16.05,lon:108.2,zone:"Asia/Ho_Chi_Minh"},
  {label:"Tokyo",lat:35.68,lon:139.69,zone:"Asia/Tokyo"},
];
export default function BirthForm({submit,live}) {
  const [origin,setOrigin]=useState({label:""});
  const [mode,setMode]=useState("0"),[place,choose]=useState(presets[0]),[q,query]=useState(""),[hits,found]=useState([]);
  const [lat,setLat]=useState(""),[lon,setLon]=useState(""),[zone,setZone]=useState("Asia/Ho_Chi_Minh");
  const [note,say]=useState(""),[error,report]=useState(""),[busy,wait]=useState(false);
  const search=useRef(null),version=useRef(0);
  useEffect(()=>()=>{version.current++;search.current?.abort();},[]);
  function switchMode(value) {
    if(mode==="live")live.stop();
    version.current++;search.current?.abort();setMode(value);say("");report("");found([]);wait(false);
    choose(presets[Number(value)] || null);
  }
  async function lookup() {
    search.current?.abort();const controller=new AbortController();search.current=controller;
    const seq=++version.current;wait(true);say("");found([]);choose(null);
    const timer=setTimeout(()=>controller.abort(),9000);
    try {
      const items=await findCities(q.trim(),controller.signal);
      if(seq!==version.current)return;
      found(items);say(items.length?"Chọn địa danh trong danh sách.":"Không tìm thấy. Bạn có thể nhập tọa độ.");
    }catch{if(seq===version.current)say("Chưa tra được địa danh. Hãy thử lại hoặc nhập tọa độ.");}
    finally{clearTimeout(timer);if(seq===version.current)wait(false);}
  }
  function send(e) {
    e.preventDefault();report("");const fd=new FormData(e.currentTarget);
    let loc=mode==="live"?live.fix:place;
    if(mode==="coords") {
      try{new Intl.DateTimeFormat("vi",{timeZone:zone}).format();}catch{report("Múi giờ chưa đúng. Ví dụ Asia/Ho_Chi_Minh hoặc Asia/Tokyo.");return;}
      loc={label:"Tọa độ đã chọn",lat:Number(lat),lon:Number(lon),zone};
    }
    if(!loc){report(mode==="live"?"Hãy bật định vị và chờ thiết bị gửi tọa độ, hoặc chọn một thành phố.":"Chọn một địa danh hoặc nhập tọa độ để tiếp tục.");return;}
    const name=String(fd.get("name")).trim(),birth=fd.get("birth"),time=fd.get("time");
    if(!name){report("Hãy nhập tên hoặc biệt danh.");return;}
    if(birth>localDay(Date.now(),loc.zone)){report("Ngày sinh phải từ hôm nay trở về trước.");return;}
    submit({name,birth,time,place:loc,origin:{...origin,label:origin.label.trim()},placeMode:mode});
  }
  return <form onSubmit={send} className="ft-form"><h2>Lập quẻ hôm nay</h2>
    <div className="ft-fields"><label>Tên hoặc biệt danh<input maxLength="70" name="name" autoComplete="off" required placeholder="Tên dùng để xem quẻ"/></label>
    <label>Ngày sinh dương lịch<input type="date" name="birth" min="1900-01-01" max={localDay(Date.now()+86400000,"UTC")} required/></label>
    <label>Giờ sinh tại nơi sinh<input type="time" name="time" required/></label>
    <label>Vị trí ở hiện tại<select value={mode} onChange={e=>switchMode(e.target.value)}>{presets.map((p,i)=><option key={p.label} value={i}>{p.label}</option>)}<option value="city">Tìm thành phố trên thế giới</option><option value="coords">Nhập tọa độ</option><option value="live">Theo dõi vị trí thiết bị</option></select></label></div>
    <OriginField value={origin} onChange={setOrigin}/>
    {mode==="live" && <div className="ft-locate"><p>Cho phép thiết bị cập nhật nơi bạn đứng trong lúc xem. Bạn có thể dừng bất cứ lúc nào.</p>
      <button type="button" onClick={live.enabled?live.stop:live.start}>{live.enabled?"Dừng theo dõi":"Bật định vị trực tiếp"}</button>
      <p role="status">{live.note || (live.enabled?(live.fix?"Đang theo dõi vị trí.":"Đang chờ thiết bị gửi tọa độ…"):"Đã tắt theo dõi.")}</p>
      {live.fix && <small>Lần nhận gần nhất {new Date(live.fix.time).toLocaleTimeString("vi-VN")} · {live.fix.lat}°, {live.fix.lon}° · sai số khoảng {live.fix.accuracy} m</small>}</div>}
    {mode==="city" && <div className="ft-locate"><label>Tên thành phố<input value={q} onChange={e=>{version.current++;search.current?.abort();query(e.target.value);choose(null);found([]);say("");wait(false);}}/></label><button type="button" disabled={busy||q.trim().length<2} onClick={lookup}>Tra địa danh</button>
    {hits.length>0 && <ul>{hits.map((p,i)=><li key={i}><button type="button" aria-pressed={place===p} onClick={()=>{choose(p);say("Đã chọn "+p.label);}}>{p.label}</button></li>)}</ul>}</div>}
    {mode==="coords" && <div className="ft-locate"><div className="ft-fields">
    <label>Vĩ độ<input type="number" min="-90" max="90" step="any" value={lat} onChange={e=>setLat(e.target.value)} required/></label>
    <label>Kinh độ<input type="number" min="-180" max="180" step="any" value={lon} onChange={e=>setLon(e.target.value)} required/></label>
    <label>Múi giờ tại điểm xem<input value={zone} onChange={e=>setZone(e.target.value)} required list="ft-zones"/><datalist id="ft-zones">{["Asia/Ho_Chi_Minh","Asia/Tokyo","Asia/Seoul","Asia/Bangkok","Europe/Paris","Europe/London","America/New_York","America/Los_Angeles","UTC"].map(t=><option key={t}>{t}</option>)}</datalist></label></div></div>}
    {note && <p role="status">{note}</p>}{error && <p role="alert">{error}</p>}
    <div className="ft-submit"><button type="submit">Lập tinh bàn <span aria-hidden="true">↗</span></button><small>Tên và ngày giờ sinh được tính trên thiết bị. Điểm quan sát dùng để tra thời tiết và ảnh vệ tinh.</small></div>
  </form>;
}
