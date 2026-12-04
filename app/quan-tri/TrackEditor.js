import { editTrack } from "@/lib/content";

const newQuestion = () => ({q:"",opts:["",""],a:0,explain:""});
export default function TrackEditor({original, list, index, choose, change, single}) {
  const ref = list[index];
  const track = typeof ref === "number" ? editTrack(original[ref],ref) : ref;
  const replace = v => change(list.map((x,i)=>i===index?v:x));
  const set = (k,v) => replace({...track,[k]:v});
  const line = (i,patch) => set("lines",track.lines.map((x,j)=>i===j?{...x,...patch}:x));
  const question = (i,patch) => set("questions",track.questions.map((x,j)=>i===j?{...x,...patch}:x));
  const add = () => {
    const next = {id:"new-"+crypto.randomUUID(),title:"Bài nghe mới",situation:"",file:"",lines:[{sp:"A",t:""}],questions:[newQuestion()]};
    change([...list,next]); choose(list.length);
  };
  return <section className="cms-section" id="cms-listening"><h3>Bài nghe</h3>
    <p>Chọn một bài để sửa. Nhập lời thoại tiếng Nhật để dùng giọng đọc, hoặc điền đường dẫn HTTPS đến audio. Tên tệp MP3 của sách cũng dùng được khi người học đã kết nối thư mục sách.</p>
    <div className="cms-row"><label>Bài đang sửa<select value={track?index:""} onChange={e=>choose(+e.target.value)}>
      {!list.length && <option value="">Chưa có bài nghe</option>}
      {list.map((x,i)=><option key={x.id??x} value={i}>{i+1}. {(typeof x==="number"?(original[x]?.title||original[x]?.q):x.title) || "Bài mới"}</option>)}</select></label>
      <button className="chip" onClick={add}>＋ Thêm bài nghe</button>
      {track && <button className="chip" onClick={()=>{change(list.filter((_,i)=>i!==index));choose(Math.max(0,index-1));}}>Bớt bài đang chọn</button>}</div>
    {track && <><label>Tên bài nghe<input value={track.title} onChange={e=>set("title",e.target.value)} /></label>
      <label>Tình huống<input value={track.situation} onChange={e=>set("situation",e.target.value)} /></label>
      <label>Audio (tùy chọn)<input value={track.file} onChange={e=>set("file",e.target.value)} placeholder="https://… hoặc sa002.mp3" /></label>
      <h4>Lời thoại</h4>
      {track.lines.map((l,i)=><div className="cms-line" key={i}>
        <label>Vai<input value={l.sp || ""} onChange={e=>line(i,{sp:e.target.value})} /></label>
        <label>Câu {i+1} · 日本語<input value={l.t} onChange={e=>line(i,{t:e.target.value})} /></label>
        <button className="chip" aria-label={"Bỏ câu thoại "+(i+1)} onClick={()=>set("lines",track.lines.filter((_,j)=>i!==j))}>Bỏ câu</button></div>)}
      <button className="chip" onClick={()=>set("lines",[...track.lines,{sp:"A",t:""}])}>Thêm câu thoại</button>
      {track.questions.map((q,i)=><fieldset key={i} className="cms-question"><legend>Câu hỏi {i+1}</legend>
        <label>Nội dung câu hỏi<input value={q.q} onChange={e=>question(i,{q:e.target.value})} /></label>
        <p>Nhập mỗi lựa chọn vào một ô, rồi đánh dấu đáp án đúng.</p>
        {q.opts.map((o,j)=><div key={j} className="cms-row"><input type="radio" name={"answer-"+i} checked={q.a===j} aria-label={"Chọn đáp án "+(j+1)+" là đáp án đúng"} onChange={()=>question(i,{a:j})} /><input aria-label={"Lựa chọn "+(j+1)} value={o} onChange={e=>question(i,{opts:q.opts.map((s,k)=>k===j?e.target.value:s)})} />
          {q.opts.length>2 && <button className="chip" onClick={()=>question(i,{opts:q.opts.filter((_,k)=>k!==j),a:q.a===j?0:q.a>j?q.a-1:q.a})}>Bỏ</button>}</div>)}
        <button className="chip" disabled={q.opts.length>=10} onClick={()=>question(i,{opts:[...q.opts,""]})}>Thêm lựa chọn</button>
        <label>Giải thích đáp án<textarea rows={2} value={q.explain || ""} onChange={e=>question(i,{explain:e.target.value})} /></label>
        {track.questions.length>1 && <button className="chip" onClick={()=>set("questions",track.questions.filter((_,j)=>i!==j))}>Bỏ câu hỏi</button>}
      </fieldset>)}
      {!single && <button className="chip" onClick={()=>set("questions",[...track.questions,newQuestion()])}>Thêm câu hỏi</button>}
    </>}
  </section>;
}
