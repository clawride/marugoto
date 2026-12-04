"use client";
import { useEffect, useRef, useState } from "react";
import Avatar from "@/components/Avatar";
import { boardLabel, BOARD_GROUPS, decode } from "@/lib/boards";
import { sources, rankLabels } from "@/lib/rankActivity";

const format = n => n.toLocaleString("vi-VN");
const percent = n => n.toLocaleString("vi-VN",{maximumFractionDigits:1})+"%";
export const examBoard = id => /^(ex|x22|xb1|x01|x21|x12|xm1|xm2|xmc1|xmc2|jl):/.test(id);

function recordText(board,score) {
  const {pct,total} = decode(score);
  return examBoard(board) ? `${total}/180 điểm · ${pct}%` : `${pct}% đúng · ${total} câu`;
}
function volume(row) {
  if(row.group==="correct") return format(row.items)+" câu đúng";
  const unit = row.group==="cert" || row.group==="exam" ? "kỳ thi" : "mục";
  return `${format(row.items)} ${unit} · ${row.minimum?"ít nhất ":""}${format(row.runs)} lượt`;
}
function Breakdown({data}) {
  if (!data.rows) return <p className="rd-note">Kỷ lục này chưa có bản phân bổ điểm khớp. Các thành tích đã ghi nhận xuất hiện bên dưới.</p>;
  if (!data.rows.length) return <p className="rd-note">Chưa có hoạt động đóng góp điểm.</p>;
  return <div className="rd-sources">{Object.entries(sources).map(([group,label])=>{
    const rows=data.rows.filter(r=>r.group===group);
    if (!rows.length) return null;
    const sum=rows.reduce((a,r)=>a+r.points,0);
    const share=data.total ? sum*100/data.total : 0;
    const aggregate={group,items:0,runs:0,minimum:false};
    for(const r of rows){aggregate.items+=r.items;aggregate.runs+=r.runs;aggregate.minimum ||= r.minimum;}
    return {group,label,rows,sum,share,aggregate};
  }).filter(Boolean).sort((a,b)=>b.sum-a.sum).map(({group,label,rows,sum,share,aggregate})=>
    <details key={group} className={"rd-source rd-"+group}><summary>
      <span className="rd-line"><strong>{label}</strong><b>{percent(share)}</b></span>
      <span className="rd-track" aria-hidden="true"><i style={{width:share+"%"}} /></span>
      <span className="rd-line rd-meta"><span>{volume(aggregate)}</span><span>{format(sum)} điểm ▾</span></span>
    </summary><ul>{rows.map(r=><li key={r.key}><div><strong>{rankLabels[r.key]}</strong><small>{volume(r)}</small></div><b>{format(r.points)} đ</b></li>)}</ul></details>)}</div>;
}

export default function PlayerDetail({player,board,onClose}) {
  const ref=useRef(null), [data,setData]=useState(null), [error,setError]=useState(false), [retry,refresh]=useState(0);
  useEffect(()=>{
    const dlg=ref.current;dlg.showModal();
    return ()=>{dlg.close();};
  },[]);
  useEffect(()=>{
    const controller=new AbortController(); setError(false);setData(null);
    fetch("/api/rank/player?id="+encodeURIComponent(player.id),{signal:controller.signal,cache:"no-store"})
      .then(r=>{if(!r.ok)throw Error();return r.json();})
      .then(value=>{if(!controller.signal.aborted)setData(value);})
      .catch(()=>{if(!controller.signal.aborted)setError(true);});
    return ()=>controller.abort();
  },[player.id,retry]);
  const order=BOARD_GROUPS.flatMap(g=>g.boards.map(b=>({id:b.id,group:g.label})));
  const scores=new Map(data?.records.map(r=>[r.board,r]));
  return <dialog ref={ref} className="rank-dossier" data-no-text-edit aria-labelledby="rd-name" onCancel={onClose}
    onClick={e=>{if(e.target===ref.current){const r=ref.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}}>
    <header className="rd-head"><Avatar name={player.name} avatar={player.avatar} size={62}/><div>
      <span>Hồ sơ xếp hạng</span><h2 id="rd-name">{player.name}</h2>
      <small>Hạng {player.rank} · {boardLabel(board)}</small></div>
      <button type="button" aria-label="Đóng hồ sơ" onClick={onClose} autoFocus>×</button></header>
    <div className="rd-body">
    {!data && !error && <p role="status">Đang tải thành tích…</p>}
    {error && <p role="alert">Chưa tải được thành tích. <button onClick={()=>refresh(n=>n+1)}>Thử lại</button></p>}
    {data && <>
      {board!=="overall" && <p className="rd-current"><b>{boardLabel(board)}</b><span>{recordText(board,player.score)}</span></p>}
      <div className="rd-total"><div><small>Tổng điểm Mạo Hiểm</small><strong>{format(data.total)}</strong></div><span aria-hidden="true">✦</span></div>
      <h3>Nguồn điểm</h3><Breakdown data={data}/>
      {data.rows?.some(r=>r.minimum) && <p className="rd-note">“Ít nhất” là số lượt xác nhận được. Một số bài cũ chỉ lưu kết quả tốt nhất.</p>}
      {scores.size>0 && <details className="rd-records"><summary>Kỷ lục từng bảng <b>{scores.size}</b></summary><ul>{order.filter(o=>scores.has(o.id)).map(o=>
        <li key={o.id}><div><small>{o.group}</small><strong>{boardLabel(o.id)}</strong></div><b>{recordText(o.id,scores.get(o.id).score)}{scores.get(o.id).attempts && <small>{scores.get(o.id).attempts.minimum?"Ít nhất ":""}{format(scores.get(o.id).attempts.runs)} lượt</small>}</b></li>)}</ul></details>}
    </>}
    </div></dialog>;
}
