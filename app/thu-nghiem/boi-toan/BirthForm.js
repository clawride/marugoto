"use client";
import {useEffect,useRef,useState} from "react";
import {localDay} from "@/lib/fortune/sky";

const presets=[
  {label:"Hà Nội",lat:21.03,lon:105.85,zone:"Asia/Ho_Chi_Minh"},
  {label:"TP. Hồ Chí Minh",lat:10.78,lon:106.7,zone:"Asia/Ho_Chi_Minh"},
  {label:"Đà Nẵng",lat:16.05,lon:108.2,zone:"Asia/Ho_Chi_Minh"},
  {label:"Tokyo",lat:35.68,lon:139.69,zone:"Asia/Tokyo"},
];
export default function BirthForm({submit}) {
  const [mode,setMode]=useState("0"),[place,choose]=useState(presets[0]),[q,query]=useState(""),[hits,found]=useState([]);
  const [lat,setLat]=useState(""),[lon,setLon]=useState(""),[zone,setZone]=useState("Asia/Ho_Chi_Minh");
  const [note,say]=useState(""),[error,report]=useState(""),[busy,wait]=useState(false);
  const search=useRef(null),version=useRef(0);
  useEffect(()=>()=>{version.current++;search.current?.abort();},[]);
  function switchMode(value) {
    version.current++;search.current?.abort();setMode(value);say("");report("");found([]);wait(false);
    choose(presets[Number(value)] || null);
  }
  async function lookup() {
    search.current?.abort();const controller=new AbortController();search.current=controller;
    const seq=++version.current;wait(true);say("");found([]);choose(null);
    const timer=setTimeout(()=>controller.abort(),9000);
    try {
      const p=new URLSearchParams({name:q.trim(),count:"6",language:"vi",format:"json"});
      const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?"+p,{signal:controller.signal});
      if(!r.ok)throw Error();
      const j=await r.json();
      if(seq!==version.current)return;
      const items=(j.results || []).map(i=>({label:[i.name,i.admin1,i.country].filter(Boolean).join(", "),lat:i.latitude,lon:i.longitude,zone:i.timezone || "UTC"}));
      found(items);say(items.length?"Chọn địa danh trong danh sách.":"Không tìm thấy. Bạn có thể nhập tọa độ.");
    }catch{if(seq===version.current)say("Chưa tra được địa danh. Hãy thử lại hoặc nhập tọa độ.");}
    finally{clearTimeout(timer);if(seq===version.current)wait(false);}
  }
  function gps() {
    if(!navigator.geolocation){say("Trình duyệt chưa hỗ trợ định vị. Bạn có thể nhập tọa độ.");return;}
    const seq=++version.current;wait(true);say("Đang xác định vị trí…");
    navigator.geolocation.getCurrentPosition(pos=>{
      if(seq!==version.current)return;
      setLat(pos.coords.latitude.toFixed(3));setLon(pos.coords.longitude.toFixed(3));setZone(Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC");say("Đã điền tọa độ. Kiểm tra múi giờ trước khi lập quẻ.");wait(false);
    },()=>{if(seq===version.current){say("Chưa nhận được vị trí. Bạn có thể tự nhập tọa độ bên dưới.");wait(false);}},{timeout:10000,maximumAge:300000});
  }
  function send(e) {
    e.preventDefault();report("");const fd=new FormData(e.currentTarget);
    let loc=place;
    if(mode==="coords") {
      try{new Intl.DateTimeFormat("vi",{timeZone:zone}).format();}catch{report("Múi giờ chưa đúng. Ví dụ Asia/Ho_Chi_Minh hoặc Asia/Tokyo.");return;}
      loc={label:"Tọa độ đã chọn",lat:Number(lat),lon:Number(lon),zone};
    }
    if(!loc){report("Chọn một địa danh hoặc nhập tọa độ để tiếp tục.");return;}
    const name=String(fd.get("name")).trim(),birth=fd.get("birth"),time=fd.get("time");
    if(!name){report("Hãy nhập tên hoặc biệt danh.");return;}
    if(birth>localDay(Date.now(),loc.zone)){report("Ngày sinh phải từ hôm nay trở về trước.");return;}
    submit({name,birth,time,place:loc});
  }
  return <form onSubmit={send} className="ft-form"><h2>Lập quẻ hôm nay</h2>
    <div className="ft-fields"><label>Tên hoặc biệt danh<input maxLength="70" name="name" autoComplete="off" required placeholder="Tên dùng để xem quẻ"/></label>
    <label>Ngày sinh dương lịch<input type="date" name="birth" min="1900-01-01" max={localDay(Date.now()+86400000,"UTC")} required/></label>
    <label>Giờ sinh tại nơi sinh<input type="time" name="time" required/></label>
    <label>Điểm quan sát<select value={mode} onChange={e=>switchMode(e.target.value)}>{presets.map((p,i)=><option key={p.label} value={i}>{p.label}</option>)}<option value="city">Tìm thành phố trên thế giới</option><option value="coords">Nhập tọa độ hoặc định vị</option></select></label></div>
    {mode==="city" && <div className="ft-locate"><label>Tên thành phố<input value={q} onChange={e=>{version.current++;search.current?.abort();query(e.target.value);choose(null);found([]);say("");wait(false);}}/></label><button type="button" disabled={busy||q.trim().length<2} onClick={lookup}>Tra địa danh</button>
    {hits.length>0 && <ul>{hits.map((p,i)=><li key={i}><button type="button" aria-pressed={place===p} onClick={()=>{choose(p);say("Đã chọn "+p.label);}}>{p.label}</button></li>)}</ul>}</div>}
    {mode==="coords" && <div className="ft-locate"><button type="button" disabled={busy} onClick={gps}>Dùng vị trí thiết bị</button><div className="ft-fields">
    <label>Vĩ độ<input type="number" min="-90" max="90" step="any" value={lat} onChange={e=>setLat(e.target.value)} required/></label>
    <label>Kinh độ<input type="number" min="-180" max="180" step="any" value={lon} onChange={e=>setLon(e.target.value)} required/></label>
    <label>Múi giờ tại điểm xem<input value={zone} onChange={e=>setZone(e.target.value)} required list="ft-zones"/><datalist id="ft-zones">{["Asia/Ho_Chi_Minh","Asia/Tokyo","Asia/Seoul","Asia/Bangkok","Europe/Paris","Europe/London","America/New_York","America/Los_Angeles","UTC"].map(t=><option key={t}>{t}</option>)}</datalist></label></div></div>}
    {note && <p role="status">{note}</p>}{error && <p role="alert">{error}</p>}
    <div className="ft-submit"><button type="submit">Lập tinh bàn <span aria-hidden="true">↗</span></button><small>Tên và ngày giờ sinh được tính trên thiết bị. Điểm quan sát dùng để tra thời tiết và ảnh vệ tinh.</small></div>
  </form>;
}
