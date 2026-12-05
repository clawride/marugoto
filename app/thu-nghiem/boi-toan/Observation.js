"use client";
import { useEffect,useState } from "react";
import { direction, soundSpeed } from "@/lib/fortune/sky";

const number=(v,suffix="")=>Number.isFinite(v)?v.toLocaleString("vi-VN",{maximumFractionDigits:1})+suffix:"—";
export function useWeather(place) {
  const [state,set]=useState({}),[sequence,retry]=useState(0);
  const precision=place?.source==="gps"?2:4;
  const lat=place?.lat.toFixed(precision),lon=place?.lon.toFixed(precision);
  const cell=lat+","+lon;
  useEffect(()=>{
    if(lat==null||lon==null)return;
    const controller=new AbortController();
    let timer,deadline,request;
    async function load(){
      request=new AbortController();
      deadline=setTimeout(()=>request.abort(),12000);
      try {
        const params=new URLSearchParams({latitude:lat,longitude:lon,timezone:"auto",timeformat:"unixtime",
          current:"temperature_2m,relative_humidity_2m,wind_speed_10m,cloud_cover,weather_code",forecast_days:"1"});
        const r=await fetch("https://api.open-meteo.com/v1/forecast?"+params,{signal:request.signal});
        if(!r.ok)throw Error();
        const j=await r.json();
        if(!Number.isFinite(j.current?.temperature_2m)||!Number.isFinite(j.current.time))throw Error();
        if(!controller.signal.aborted)set({cell,current:j.current,zone:j.timezone});
      }catch{if(!controller.signal.aborted)set({cell,error:true});}
      finally{clearTimeout(deadline);if(!controller.signal.aborted)timer=setTimeout(load,15*60000);}
    }
    load();
    return ()=>{controller.abort();request?.abort();clearTimeout(timer);clearTimeout(deadline);};
  },[lat,lon,cell,sequence]);
  return [state.cell===cell?state:{},()=>retry(n=>n+1)];
}
export function compassPoint(az,alt) {
  const r=(90-alt)/90*104,a=az*Math.PI/180;
  return {x:140+r*Math.sin(a),y:130-r*Math.cos(a)};
}
function Compass({sky}) {
  const daylight=sky.sun.alt>=0, sun=compassPoint(sky.sun.az,Math.max(0,sky.sun.alt));
  return <figure className="ft-compass"><svg viewBox="0 0 280 260" role="img" aria-label="Bầu trời tại vị trí đang xem. Bắc ở trên, Đông bên phải, tâm là thiên đỉnh.">
    {[104,69,35].map(r=><circle key={r} cx="140" cy="130" r={r} className="ft-gridline"/>)}
    {Array.from({length:24},(_,i)=><path key={i} d={i%6===0?"M140 26 V234":"M140 26 v5"} transform={`rotate(${i*15} 140 130)`} className="ft-gridline"/>)}
    {[[140,17,"Bắc"],[258,134,"Đ"],[140,252,"Nam"],[20,134,"T"]].map(([x,y,t])=><text key={t} x={x} y={y} textAnchor="middle">{t}</text>)}
    {sky.stars.map((s,i)=>{const p=compassPoint(s.az,s.alt);return <g key={s.name}><title>{s.name+" · "+s.group+" · cao "+number(s.alt,"°")}</title><circle cx={p.x} cy={p.y} r={i===0?4:2.4} fill="#d8edff"/>{i===0 && <text x={p.x+(p.x>168?-7:7)} y={p.y-6} textAnchor={p.x>168?"end":"start"}>{s.name}</text>}</g>;})}
    <path d={`M140 130 L${sun.x} ${sun.y}`} stroke="#f3c677" strokeDasharray="4 4"/>
    <circle cx={sun.x} cy={sun.y} r="6" fill={daylight?"#ffd479":"#18273a"} stroke="#ffd479"><title>Hướng Mặt Trời</title></circle>
  </svg><figcaption>Vòng ngoài là chân trời. Điểm vàng chỉ Mặt Trời, vòng vàng rỗng chỉ hướng khi Mặt Trời ở dưới chân trời.</figcaption></figure>;
}
function Satellite({place,ms}) {
  const [open,show]=useState(false),[failed,fail]=useState(false);
  const date=new Date(ms-86400000).toISOString().slice(0,10);
  // Keep the satellite image steady as the GPS marker moves inside the same area.
  const center=v=>place.source==="gps"?Math.round(v*10)/10:v;
  const cx=Math.max(-176,Math.min(176,center(place.lon))),cy=Math.max(-87,Math.min(87,center(place.lat)));
  const bbox=[cx-4,cy-3,cx+4,cy+3].join(",");
  const params=new URLSearchParams({SERVICE:"WMS",VERSION:"1.1.1",REQUEST:"GetMap",LAYERS:"VIIRS_NOAA20_CorrectedReflectance_TrueColor",
    STYLES:"",SRS:"EPSG:4326",BBOX:bbox,WIDTH:"480",HEIGHT:"360",FORMAT:"image/jpeg",TIME:date});
  const url="https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?"+params;
  return <details className="ft-sat" onToggle={e=>show(e.currentTarget.open)}><summary>Ảnh vệ tinh tại tọa độ này</summary>
    {open && <><p>Ảnh màu tự nhiên VIIRS / NOAA-20 ngày {date} (UTC). Dấu cộng chỉ tọa độ đã chọn. Vệt tối có thể là vùng thiếu ảnh.</p>
    {failed?<button onClick={()=>fail(false)}>Tải lại ảnh NASA</button>:<div className="ft-map"><img src={url} alt="Ảnh vệ tinh khu vực quan sát" onError={()=>fail(true)}/><b style={{left:(place.lon-cx+4)/8*100+"%",top:(cy+3-place.lat)/6*100+"%"}}>＋</b></div>}
    <a href={"https://worldview.earthdata.nasa.gov/?v="+bbox+"&t="+date+"&l=VIIRS_NOAA20_CorrectedReflectance_TrueColor"} target="_blank" rel="noreferrer">Mở bản đồ NASA Worldview ↗</a></>}
  </details>;
}
export function Observation({place,ms,zone,sky,weather,retry}) {
  const c=weather.current, speed=soundSpeed(c?.temperature_2m), [hz,setHz]=useState(440);
  const clock=t=>new Intl.DateTimeFormat("vi-VN",{timeZone:zone,hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"}).format(t);
  const nearest=sky.stars[0];
  return <section className="ft-observe"><h2>Bầu trời trên đầu bạn</h2><p>{place.label} · {number(place.lat,"°")}, {number(place.lon,"°")} · {clock(ms)} ({zone})</p>
    <div className="ft-obgrid"><Compass sky={sky}/><div><h3>{sky.phase}</h3><p>Mặt Trời ở hướng <b>{direction(sky.sun.az)}</b> ({number(sky.sun.az,"°")}), độ cao {number(sky.sun.alt,"°")}.</p>
    {nearest && <p>Trong các sao tham chiếu, <b>{nearest.name}</b> của chòm {nearest.group} đang cao nhất ({number(nearest.alt,"°")}). Ánh sáng ban ngày và mây ảnh hưởng khả năng nhìn thấy.</p>}
    <details><summary>Các sao trên chân trời ({sky.stars.length})</summary><ul>{sky.stars.map(s=><li key={s.name}>{s.name} · {s.group} · {direction(s.az)} · {number(s.alt,"°")}</li>)}</ul></details></div></div>
    <h3>Khí tượng tại điểm xem</h3>
    {c?<><div className="ft-metrics">{[["Nhiệt độ",c.temperature_2m," °C"],["Độ ẩm",c.relative_humidity_2m,"%"],["Gió",c.wind_speed_10m," km/h"],["Mây phủ",c.cloud_cover,"%"]].map(([label,v,u])=><div key={label}><small>{label}</small><b>{number(v,u)}</b></div>)}</div><small>Open-Meteo · thời điểm mô hình {clock(c.time*1000)} · cập nhật mỗi 15 phút.</small></>:
    <p role="status">{weather.error?<>Chưa lấy được khí tượng ở vị trí này. <button onClick={retry}>Thử lại</button></>:"Đang lấy dữ liệu Open-Meteo…"}</p>}
    <details><summary>Khảo sát sóng âm</summary><label>Tần số minh họa · {hz} Hz<input type="range" min="110" max="880" step="10" value={hz} onChange={e=>setHz(Number(e.target.value))}/></label>
      <svg viewBox="0 0 300 32" role="img" aria-label={"Sóng hình sin minh họa "+hz+" Hz"}><polyline fill="none" stroke="currentColor" strokeWidth="1.7" points={Array.from({length:301},(_,x)=>x+","+String(16-12*Math.sin(x/300*Math.PI*2*hz/110))).join(" ")}/></svg>
      <p>{speed===null?"Cần nhiệt độ địa phương để ước tính vận tốc và bước sóng.":`Ở ${number(c.temperature_2m," °C")}, âm truyền khoảng ${number(speed," m/s")} trong không khí khô. Bước sóng ở ${hz} Hz là ${(speed/hz).toLocaleString("vi-VN",{maximumFractionDigits:2})} m.`} Đây là mô phỏng, không thu âm môi trường.</p></details>
    <Satellite key={place.source==="gps"?"gps":place.lat+","+place.lon} place={place} ms={ms}/>
  </section>;
}
