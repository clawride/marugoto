"use client";
import { useEffect, useMemo, useState } from "react";
import { catalog } from "./contentCatalog";
import LessonMarkup from "@/components/LessonMarkup";
import TrackEditor from "./TrackEditor";
import { Player } from "@/components/Listen";
import { customBossPath, editTrack, hiddenPage, textFields, validateRecord } from "@/lib/content";

const guides = {
  visibility:"Trạng thái quyết định người học có thấy mục này trong danh sách và mở được đường dẫn hay không. Chọn Hiện cho người học, rồi xuất bản. Ẩn khóa học cũng ẩn các bài bên trong.",
  field:"Chọn đoạn muốn sửa trong danh sách Văn bản gốc. Có thể tìm bằng một phần câu tiếng Nhật hoặc tiếng Việt. Gõ nội dung mới vào ô bên dưới rồi kiểm tra bản xem trước.",
  note:"Ghi chú xuất hiện ở đầu trang học. Có thể xuống dòng để tách đoạn. Xóa hết chữ nếu muốn bỏ ghi chú.",
  listening:"Chọn bài nghe bên dưới. Có thể đổi tình huống, thêm lời thoại hoặc tệp MP3, sửa câu hỏi và đánh dấu đáp án. Nút Bớt bài chỉ gỡ bài đang chọn sau khi xuất bản.",
  boss:"Đặt tên boss và số HP rồi chọn bài cung cấp câu hỏi, hình ảnh và nguyên tố. Boss mới có tiến độ riêng trong sảnh Thử thách Boss ở giao diện Game.",
  markup:"Viết HTML để thêm bảng, ví dụ hoặc chữ có furigana. Đặt CSS trong thẻ style. Mẫu được hiển thị ngay bên dưới; điều chỉnh chiều cao nếu cần.",
  code:"Mở Mã JSON để sửa dữ liệu của mục đang chọn. Bấm Áp dụng vào bản nháp để kiểm tra cú pháp, xem lại kết quả rồi xuất bản."
};
const groupNames={title:"Tiêu đề",titleVi:"Tiêu đề tiếng Việt",name:"Tên khóa học",desc:"Mô tả khóa học",reading:"Bài đọc",vocab:"Từ vựng",grammar:"Ngữ pháp",grammarQ:"Câu hỏi ngữ pháp",kanji:"Kanji",cando:"Mục tiêu",fill:"Điền từ",order:"Xếp câu"};
const fieldName = k => (groupNames[k.split(".")[0]] || k)+(k.includes(".")?" · "+k:"");
const pretty = v => JSON.stringify(v,null,2);
const allTypes = [...new Set(catalog.map(r=>r.type))];

export default function ContentEditor({ initial, call }) {
  const [saved,setSaved]=useState(initial);
  const [path,setPath]=useState("/a1/1"), [draft,setDraft]=useState(initial.pages["/a1/1"] || {});
  const [type,setType]=useState(""), [query,setQuery]=useState("");
  const [field,setField]=useState("title"), [filter,setFilter]=useState(""), [index,choose]=useState(0);
  const [guide,setGuide]=useState("field"), [speech,setSpeech]=useState(false);
  const [code,setCode]=useState(null), [error,setError]=useState(""), [message,setMessage]=useState(""), [busy,setBusy]=useState(false);
  const [removed,setRemoved]=useState(false);
  const dirty=removed || code!==null || pretty(draft)!==pretty(saved.pages[path] || {});
  const custom = Object.entries(saved.pages).filter(([p,r])=>customBossPath(p) && r.boss).map(([p,r])=>({path:p,type:"Boss",label:r.boss.name,source:{}}));
  if (customBossPath(path) && !saved.pages[path]) custom.push({path,type:"Boss",label:draft.boss?.name || "Boss mới",source:{}});
  const rows=[...catalog,...custom];
  const row=rows.find(r=>r.path===path) || {path,type:"Boss",label:"Boss",source:{}};
  const results=rows.filter(r=>(!type || r.type===type) && (r.label+" "+r.path).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const fields=useMemo(()=>textFields(row.source),[row.source]);
  const keys=Object.keys(fields).filter(k=>(fieldName(k)+" "+fields[k]).toLowerCase().includes(filter.toLowerCase()));
  const key=keys.includes(field)?field:keys[0];
  const original=row.tracks;
  const tracks=draft.listening || original?.map((_,i)=>i) || [];
  const selectedTrack=typeof tracks[index]==="number" ? editTrack(original[tracks[index]],tracks[index]) : tracks[index];
  const title=draft.boss?.name || draft.fields?.title || draft.fields?.name || row.source.title || row.label;
  const update = patch => {setDraft(old=>({...old,...patch}));setError("");setMessage("");};
  const select = (p,record=saved.pages[p] || {}) => {
    setPath(p);setDraft(record);setCode(null);setRemoved(false);setError("");setMessage("");setFilter("");setField("title");choose(0);
  };
  const canLeave=()=>!dirty || window.confirm("Bỏ bản nháp đang sửa để chọn mục khác?");
  function show(part, speak=false) {
    setGuide(part);
    if (speech && speak && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const line=new SpeechSynthesisUtterance(guides[part]);line.lang="vi-VN";window.speechSynthesis.speak(line);
    }
  }
  useEffect(()=>()=>{if(speech) window.speechSynthesis?.cancel();},[speech]);
  const preview=(part,text,action)=> <button type="button" className="cms-pick" title={guides[part]} onMouseEnter={()=>show(part)} onFocus={()=>show(part)} onClick={()=>{
    show(part,true); action?.();
    const target=document.getElementById("cms-"+part);
    (target?.matches("input,textarea,button,select")?target:target?.querySelector("select,input,textarea,button"))?.focus();
  }}>{text}</button>;
  function validate(record) {
    validateRecord(path,record);
    if(Object.keys(record.fields || {}).some(k=>!Object.hasOwn(fields,k))) throw Error("Trường văn bản không tồn tại trong mục này. Chọn trường từ biểu mẫu.");
    if(record.listening?.some(x=> {const id=typeof x==="number"?x:x.id;return typeof id==="number" && !original?.[id];})) throw Error("Mã bài nghe gốc không tồn tại trong bài học.");
  }
  async function publish() {
    setError("");setBusy(true);
    try {
      if (!removed) validate(draft);
      const result=await call("setContent",{path,record:removed?null:draft,rev:saved.rev});
      setSaved(result);window.dispatchEvent(new CustomEvent("content-published",{detail:result}));
      if(removed)select("/boss",result.pages["/boss"] || {});
      else select(path,result.pages[path] || {});
      setMessage("Đã xuất bản. Người học sẽ thấy bản mới khi mở lại trang.");
    } catch(e){setError(e.message);} finally {setBusy(false);}
  }
  async function reload() {
    if(!canLeave())return;
    setBusy(true);
    try{const result=await call("getContent");setSaved(result);const p=customBossPath(path)&&!result.pages[path]?"/boss":path;select(p,result.pages[p] || {});}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  const newBoss=()=>{if(canLeave()){setType("Boss");setQuery("");select("/boss/them-"+crypto.randomUUID(),{boss:{name:"Boss mới",lesson:1,hp:15000}});setGuide("boss");}};
  return <div className="panel admbox cms"><h2>Quản lý nội dung</h2>
    <p>Chọn một mục, sửa trong bản nháp và xem lại trước khi xuất bản. Đề JLPT và đề theo cấp có công tắc riêng trong tab Đề thi.</p>
    <fieldset disabled={busy}><div className="cms-row"><label>Loại nội dung<select value={type} onChange={e=>setType(e.target.value)}><option value="">Tất cả</option>{allTypes.map(t=><option key={t}>{t}</option>)}</select></label>
    <label>Tìm trong danh mục<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tên bài, khóa học hoặc đường dẫn" /></label>
    <button className="chip dk" onClick={newBoss}>＋ Thêm boss</button></div>
    <label>Chọn mục để sửa ({results.length} kết quả)<select value={path} onChange={e=>{if(canLeave())select(e.target.value);}}>
      {!results.some(r=>r.path===path) && <option value={path}>{row.label} · đang sửa</option>}
      {results.map(r=><option key={r.path} value={r.path}>{hiddenPage(saved.pages,r.path)?"[Ẩn] ":""}{r.label} · {r.path}</option>)}</select></label>
    <section className="cms-preview"><h3>Xem trước · {row.type}</h3>
      <p>Rê chuột hoặc dùng phím Tab để xem thuyết minh. Bấm vào từng phần để đến ô sửa.</p>
      {typeof window!=="undefined" && window.speechSynthesis && <label className="admsw"><input type="checkbox" checked={speech} onChange={e=>setSpeech(e.target.checked)} />Đọc hướng dẫn khi bấm</label>}
      <div className="cms-sample">{preview("visibility",removed?"Chờ gỡ":hiddenPage({...saved.pages,[path]:draft},path)?"Đang ẩn":"Hiện cho người học")}
        {preview(draft.boss?"boss":Object.keys(fields).length?"field":"note",<strong>{title}</strong>,()=>{setFilter("");setField(row.source.name?"name":"title");})}
        {key && preview("field",draft.fields?.[key] ?? fields[key])}
        {preview("note",draft.note || "Ghi chú đầu trang")}
        {original && <div>{tracks.length===0 ? preview("listening","Chưa có bài nghe") : tracks.map((x,i)=><span key={x.id??x}>{preview("listening","🎧 "+(i+1)+". "+(typeof x==="number"?(original[x]?.title || original[x]?.q):x.title),()=>choose(i))}</span>)}</div>}
        {selectedTrack && <section key={path+"-"+selectedTrack.id} onMouseEnter={()=>show("listening")} onFocus={()=>show("listening")}>
          <h4>Nghe thử · {selectedTrack.title}</h4><p>{selectedTrack.situation}</p>
          <Player file={selectedTrack.file} tts={selectedTrack.lines} autoPlay={false} lib={row.audio} />
          {selectedTrack.questions.map((q,i)=><div key={i}>{preview("listening",q.q+" · Đáp án: "+(q.opts[q.a] || "chưa chọn"))}</div>)}
        </section>}
        {draft.html && <div onClick={()=>{show("markup",true);document.getElementById("cms-markup")?.focus();}}><LessonMarkup html={draft.html} height={draft.height} preview /></div>}
        {preview("markup","Sửa khối HTML / CSS")}
        {preview("code","{ } Mã JSON",()=>setCode(pretty(draft)))}</div>
      <p className="cms-guide" aria-live="polite">{guides[guide]}</p></section>
    {code===null && !removed && <><label className="admsw"><input id="cms-visibility" type="checkbox" checked={!draft.hidden} onChange={e=>update({hidden:!e.target.checked})} />Hiện cho người học</label>
      {hiddenPage(saved.pages,path.slice(0,path.lastIndexOf("/"))) && <p>Mục cha đang ẩn. Hãy bật lại mục cha để người học truy cập được.</p>}
      {!!Object.keys(fields).length && <section className="cms-section"><h3>Văn bản gốc</h3><label>Tìm đoạn cần sửa<input type="search" value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Ví dụ: từ vựng, こんにちは…" /></label>
      <label>Vị trí trong bài<select value={key || ""} onChange={e=>setField(e.target.value)}>{!keys.length && <option value="">Không có kết quả</option>}{keys.map(k=><option key={k} value={k}>{fieldName(k)} · {fields[k].slice(0,68)}</option>)}</select></label>
      {key && <label>Nội dung hiển thị<textarea id="cms-field" rows={3} value={draft.fields?.[key] ?? fields[key]} onChange={e=>{const next={...draft.fields};if(e.target.value===fields[key])delete next[key];else next[key]=e.target.value;update({fields:next});}} /></label>}</section>}
      <label>Ghi chú đầu trang<textarea id="cms-note" rows={3} value={draft.note||""} onChange={e=>update({note:e.target.value})} /></label>
      <section className="cms-section"><h3>Khối HTML / CSS</h3>
        <p>Khối này xuất hiện ở đầu trang đã chọn. Có thể viết bảng, ví dụ và furigana bằng HTML, đặt CSS trong thẻ <code>&lt;style&gt;</code>. Khung hiển thị hỗ trợ HTML và CSS. Xóa mã để bỏ khối.</p>
        <label>Mã hiển thị<textarea className="cms-code" id="cms-markup" rows={5} spellCheck={false} value={draft.html||""} onChange={e=>update({html:e.target.value})} placeholder={'<p><ruby>日本語<rt>にほんご</rt></ruby> · Tiếng Nhật</p>'} /></label>
        {!draft.html && <button className="chip" onClick={()=>update({html:'<style>ruby { color: #2855a6; }</style>\n<p><ruby>日本語<rt>にほんご</rt></ruby> · Tiếng Nhật</p>'})}>Chèn ví dụ furigana</button>}
        {draft.html && <label>Chiều cao khung · {draft.height||200} px<input type="range" min="100" max="900" step="10" value={draft.height||200} onChange={e=>update({height:+e.target.value})} /></label>}
      </section>
      {original && <TrackEditor original={original} list={tracks} index={index} choose={choose} change={list=>update({listening:list})} single={path.startsWith("/nghe/")} />}
      {draft.boss && <section className="cms-section" id="cms-boss"><h3>Cấu hình boss</h3><label>Tên boss<input value={draft.boss.name} onChange={e=>update({boss:{...draft.boss,name:e.target.value}})} /></label>
      <label>Bài dùng làm thử thách<select value={draft.boss.lesson} onChange={e=>update({boss:{...draft.boss,lesson:+e.target.value}})}>{catalog.filter(r=>/^\/boss\/\d+$/.test(r.path)).map(r=><option key={r.path} value={r.path.split("/").pop()}>{r.label}</option>)}</select></label>
      <label>HP<input type="number" min="1" max="10000000" value={draft.boss.hp} onChange={e=>update({boss:{...draft.boss,hp:Number(e.target.value)}})} /></label>
      {saved.pages[path] && <button className="chip bad" onClick={()=>setRemoved(true)}>Gỡ boss khỏi sảnh</button>}</section>}</>}
    {!removed && <section className="cms-section" id="cms-code"><h3>Mã JSON</h3>
    {code===null?<button className="chip" onClick={()=>setCode(pretty(draft))}>Mở trình sửa mã</button>:<>
      <p>Sửa bản ghi của riêng mục này. <code>hidden</code> bật/tắt ẩn, <code>note</code> là ghi chú. Trong <code>listening</code>, số 0 là bài nghe gốc đầu tiên. Có thể thêm một bài bằng biểu mẫu rồi mở mã để xem đủ cấu trúc.</p>
      <textarea className="cms-code" aria-label="Mã JSON của mục" rows={14} spellCheck={false} value={code} onChange={e=>setCode(e.target.value)} />
      <div className="cms-row"><button className="chip dk" onClick={()=>{try{const v=JSON.parse(code);validate(v);setDraft(v);setCode(null);setError("");setMessage("");choose(0);}catch(e){setError(e.message);}}}>Áp dụng vào bản nháp</button>
      <button className="chip" onClick={()=>{setCode(null);setError("");}}>Bỏ sửa mã</button></div></>}</section>}
    {removed && <p>Boss sẽ được gỡ khỏi sảnh sau khi xuất bản.</p>}
    <div className="cms-row"><button className="gbtn tri" disabled={!dirty || code!==null} onClick={publish}><span className="c" />{busy?"Đang xử lý…":"Xuất bản mục này"}</button>
      <button className="chip" disabled={!dirty} onClick={()=>customBossPath(path)&&!saved.pages[path]?select("/boss"):select(path)}>Bỏ thay đổi</button>
      <button className="chip" onClick={reload}>Tải lại bản đang dùng</button>
      <span role="status">{dirty?"Bản nháp chưa xuất bản":message || "Đang xem bản đã xuất bản"}</span></div>
      {error && <p role="alert" className="admerr">{error}</p>}
    </fieldset></div>;
}
