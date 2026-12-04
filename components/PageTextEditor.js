"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useGame } from "@/components/Game";
import { useContent } from "@/components/ContentProvider";
import { hiddenPage } from "@/lib/content";
import { adminCall, useAdmin } from "@/lib/useSite";
import { correctablePath } from "@/lib/pageCorrections";
import { choicesAt, displayCorrections, searchText } from "@/lib/renderedText";

function PageTextTools({path,scope}) {
  const {S}=useGame(), admin=useAdmin(S);
  const {pages}=useContent();
  const hidden=hiddenPage(pages,path);
  const {id,token}=S?.profile || {};
  const [entries,setEntries]=useState([]), [error,setError]=useState(""), [ready,setReady]=useState(false);
  const version=useRef(0);
  const load=useCallback(async()=>{
    const seq=++version.current;
    try {
      let j;
      if(hidden) j=admin===true ? await adminCall({id,token},"getPageText",{path}) : {entries:[]};
      else {
        const r=await fetch("/api/page-text?path="+encodeURIComponent(path),{cache:"no-store"});
        if(!r.ok) throw Error();
        j=await r.json();
      }
      if(seq===version.current){setEntries(j.entries);setReady(true);setError("");}
    } catch { if(seq===version.current)setError("Chưa tải được các bản sửa của trang."); }
  },[path,hidden,admin,id,token]);
  useEffect(()=>{load();return ()=>{version.current++;};},[load]);
  useEffect(()=>{
    const root=document.querySelector("main.wrap");
    if(root) return displayCorrections(root,entries,scope);
  },[entries,scope]);
  if(admin!==true) return null;
  return <Controls key={S.profile.token} profile={S.profile} path={path} scope={scope} entries={entries}
    ready={ready} loadError={error} reload={load} apply={rows=>{version.current++;setEntries(rows);setReady(true);setError("");}} />;
}

function Controls({profile,path,scope,entries,ready,loadError,reload,apply}) {
  const [open,setOpen]=useState(false),[selected,select]=useState(null),[draft,write]=useState("");
  const [search,setSearch]=useState(""),[choices,setChoices]=useState(null),[busy,setBusy]=useState(false);
  const [message,say]=useState(""),[problem,report]=useState("");
  const input=useRef(null), active=useRef(true);
  useEffect(()=>{active.current=true;return ()=>{active.current=false;};},[]);
  const pick=useCallback(item=>{
    select(item);write(item.value);setChoices(null);report("");say("");
  },[]);
  useEffect(()=>{if(selected) input.current?.focus();},[selected]);
  useEffect(()=>{
    if(!open || selected || busy || !ready) return;
    const root=document.querySelector("main.wrap");
    if(!root)return;
    const click=e=>{
      const match=choicesAt(root,e,scope,entries);
      if(!match.length)return;
      e.preventDefault();e.stopPropagation();
      if(match.length===1)pick(match[0]);else setChoices(match);
    };
    root.classList.add("page-text-picking");root.addEventListener("click",click,true);
    return ()=>{root.classList.remove("page-text-picking");root.removeEventListener("click",click,true);};
  },[open,selected,busy,ready,scope,entries,pick]);
  function reset(){select(null);write("");setChoices(null);setSearch("");report("");}
  async function submit(operation) {
    if(!selected || busy)return;
    setBusy(true);report("");say("");
    try {
      const result=await adminCall(profile,"editPageText",{path,anchor:selected.anchor,source:selected.source,stamp:selected.stamp,value:draft,operation});
      if(!active.current)return;
      apply(result.entries);
      const current=result.entries.find(e=>e.anchor===selected.anchor && e.source===selected.source) ||
        {...selected,value:selected.source,stamp:null,canUndo:false};
      pick(current);
      say(operation==="save"?"Đã lưu cho người học.":operation==="undo"?"Đã hoàn tác lần lưu trước.":"Đã khôi phục nội dung gốc.");
    }catch(e){if(active.current){report(e.message);reload();}}finally{if(active.current)setBusy(false);}
  }
  function find(q) {
    setSearch(q);const root=document.querySelector("main.wrap");
    setChoices(root?searchText(root,q,scope,entries):[]);
  }
  if(!open)return <aside className="page-edit-tools"><button className="gbtn" onClick={()=>{setOpen(true);say("");}}>✎ Sửa nội dung trang</button></aside>;
  return <aside className="page-edit-tools editing" aria-label="Sửa nội dung trang">
    <div className="page-edit-head"><strong>Sửa nội dung trang</strong><button disabled={busy} onClick={()=>{reset();setOpen(false);}}>Đóng</button></div>
    {loadError && <p role="alert">{loadError} <button onClick={reload}>Tải lại</button></p>}
    {!ready && !loadError && <p role="status">Đang tải bản đã lưu…</p>}
    {ready && !selected && <>
      <p>Bấm vào chữ hoặc dòng phiên âm cần sửa. Bạn cũng có thể tìm đoạn đang hiển thị.</p>
      <label>Tìm chữ trên trang<input type="search" value={search} onFocus={()=>find(search)} onChange={e=>find(e.target.value)} /></label>
      {choices && <div className="page-edit-results">{choices.length?choices.map(c=><button key={c.anchor} onClick={()=>pick(c)}>{c.value}</button>):<small>Chưa tìm thấy đoạn phù hợp.</small>}</div>}
    </>}
    {selected && <><label>Nội dung hiển thị<textarea ref={input} rows={4} maxLength={20000} value={draft} disabled={busy} onChange={e=>{write(e.target.value);say("");}} /></label>
      <details><summary>Xem bản gốc</summary><p>{selected.source}</p></details>
      <div className="page-edit-actions"><button disabled={busy || !draft.trim() || draft===selected.value} onClick={()=>submit("save")}>{busy?"Đang xử lý…":"Lưu"}</button>
        {draft!==selected.value?<button disabled={busy} onClick={()=>{write(selected.value);say("Đã bỏ thay đổi chưa lưu.");}}>Hoàn tác bản nháp</button>:
          <button disabled={busy || !selected.stamp} onClick={()=>submit("undo")}>Hoàn tác lần lưu</button>}
        {selected.stamp && <button disabled={busy} onClick={()=>submit("restore")}>Khôi phục bản gốc</button>}
        <button disabled={busy} onClick={()=>{reset();say("");}}>Chọn đoạn khác</button></div></>}
    {problem && <p role="alert">{problem}</p>}{message && <p role="status">{message}</p>}
  </aside>;
}

function RouteTools() {
  const path=usePathname(),query=useSearchParams();
  if(!correctablePath(path))return null;
  const params=new URLSearchParams(query);params.sort();
  // A query can select a different exercise. Never publish the query string itself.
  let hash=2166136261;for(const c of params.toString())hash=Math.imul(hash^c.charCodeAt(0),16777619);
  const scope=params.size?(hash>>>0).toString(36):"";
  return <PageTextTools key={path+"?"+scope} path={path} scope={scope}/>;
}
export default function PageTextEditor(){return <Suspense fallback={null}><RouteTools /></Suspense>;}
