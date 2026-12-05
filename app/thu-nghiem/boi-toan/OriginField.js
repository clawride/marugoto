"use client";
import {useEffect,useRef,useState} from "react";
export async function findCities(name,signal) {
  const params=new URLSearchParams({name,count:"6",language:"vi",format:"json"});
  const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?"+params,{signal});
  if(!r.ok)throw Error();
  const j=await r.json();
  return (j.results||[]).map(i=>({label:[i.name,i.admin1,i.country].filter(Boolean).join(", "),lat:i.latitude,lon:i.longitude,zone:i.timezone||"UTC"}));
}
export default function OriginField({value,onChange}){
  const [hits,setHits]=useState([]),[note,say]=useState("");
  const pending=useRef(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  async function search(){
    pending.current?.abort();const req=new AbortController();pending.current=req;
    const timer=setTimeout(()=>req.abort(),9000);
    setHits([]);say("Đang tìm địa danh…");
    try{
      const list=await findCities(value.label.trim(),req.signal);
      if(pending.current!==req)return;
      setHits(list);say(list.length?"Chọn đúng tỉnh, thành phố của bạn.":"Chưa tìm thấy. Bạn vẫn có thể giữ tên quê đã nhập.");
    }catch{if(pending.current===req)say("Chưa tra được tọa độ. Vẫn dùng được tên quê đã nhập.");}
    finally{clearTimeout(timer);}
  }
  function edit(place){
    pending.current?.abort();pending.current=null;setHits([]);say("");onChange(place);
  }
  return <div className="ft-origin"><label>Nguyên quán (quê gốc)<input value={value.label} maxLength={120} placeholder="Ví dụ: Huế, Việt Nam" onChange={e=>edit({label:e.target.value})}/></label>
    <button type="button" onClick={search} disabled={value.label.trim().length<2}>Tìm tọa độ quê</button>
    <small>{Number.isFinite(value.lat)?"Đã chọn tọa độ quê để so sánh hai bầu trời.":"Có thể chỉ ghi tên quê. Chọn thêm tọa độ nếu muốn so bầu trời quê với nơi đang ở."}</small>
    {note && <p role="status">{note}</p>}{hits.length>0 && <ul>{hits.map(p=><li key={p.lat+","+p.lon}><button type="button" onClick={()=>edit(p)}>{p.label}</button></li>)}</ul>}</div>;
}
