"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { APPEARANCE_GROUPS, appearanceCss, normalizeAppearance } from "@/lib/appearance";
import { applyPublishedAppearance } from "@/lib/useSite";
import { programsIn } from "@/lib/programs";
import { SvgDefs } from "@/components/Icons";

const previewShell = '<!doctype html><html lang="vi"><head><meta charset="utf-8"></head><body></body></html>';

function Preview({ mode, draft, mobile, select }) {
  const [doc, setDoc] = useState(null);
  function mountFrame(event) {
    const frameDoc = event.currentTarget.contentDocument;
    for (const sheet of document.querySelectorAll('link[rel="stylesheet"], head style')) {
      frameDoc.head.appendChild(sheet.cloneNode(true));
    }
    setDoc(frameDoc);
  }
  useEffect(() => {
    if (!doc) return;
    if (mode === "plain") doc.documentElement.dataset.ui = "plain";
    else delete doc.documentElement.dataset.ui;
    const pick = (e) => {
      e.preventDefault();
      select(e.target.closest("[data-part]")?.dataset.part || "page");
    };
    doc.addEventListener("click", pick);
    return () => doc.removeEventListener("click", pick);
  }, [doc, mode, select]);
  return (
    <div className="appearance-stage">
      <iframe title="Bản xem trước giao diện" className={mobile ? "narrow" : ""} sandbox="allow-same-origin" srcDoc={previewShell} onLoad={mountFrame} />
      {doc && createPortal(<>
        <style>{appearanceCss(draft)}</style>
        <SvgDefs />
        <header className="top" data-part="header"><div className="in">
          <div className="brand"><svg><use href="#emb" /></svg><div><b>Sổ Tay Từ Vựng Teyvat</b><small>MARUGOTO A1 → B1</small></div></div>
          <button className="navbtn" data-part="button">☰ Menu</button>
        </div></header>
        <main className="wrap">
          <div className="pagehead" data-part="heading"><h1>Sổ Tay Mạo Hiểm · Từ Vựng</h1><p>Lộ trình Marugoto</p><div className="orn"><span /></div></div>
          <div className="progrid path">
            {programsIn("path").slice(0, 2).map((p, i) => <article key={p.id} className="panel procard" data-part="card" style={{ "--c": p.color }}>
              <span className="prostep">{i + 1}</span>
              {mode === "game" && <img src={p.avatar} alt="" />}
              <div className="protxt"><div className="prolv"><b>{p.lv}</b> <span className="jpt">{p.jp}</span></div><h3>{p.name}</h3><p>{p.desc}</p></div>
            </article>)}
          </div>
          <div className="btnrow"><button className="gbtn tri" data-part="button"><span className="c" />Vào học</button></div>
          <footer data-part="footer">Dữ liệu từ vựng · Marugoto A1 – B1</footer>
        </main>
      </>, doc.body)}
    </div>
  );
}

export default function AppearanceEditor({ initial, call }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial.appearance);
  const [mode, setMode] = useState("plain");
  const [groupId, select] = useState("page");
  const [mobile, setMobile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const group = APPEARANCE_GROUPS.find((item) => item.id === groupId);
  const dirty = JSON.stringify(normalizeAppearance(draft)) !== JSON.stringify(saved.appearance);

  function edit(key, value) {
    setMessage("");
    setDraft((old) => {
      const values = { ...old[mode] };
      if (value === undefined) delete values[key];
      else values[key] = value;
      return { ...old, [mode]: values };
    });
  }
  async function sync(publish) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = publish
        ? await call("setAppearance", { rev: saved.rev, appearance: draft })
        : await call("getAppearance");
      setSaved(result);
      setDraft(result.appearance);
      applyPublishedAppearance(result.appearance);
      setMessage(publish ? "Đã xuất bản giao diện." : "Đã tải lại bản đang dùng.");
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="panel admbox appearance-editor">
      <div className="appearance-title"><h2>Chỉnh sửa giao diện</h2>
        <span role="status">{message || (dirty ? "Có thay đổi chưa xuất bản" : "Đang xem bản đã xuất bản")}</span>
      </div>
      <fieldset disabled={busy}>
        <div className="appearance-controls">
          <label>Giao diện<select value={mode} onChange={(e) => setMode(e.target.value)}><option value="plain">Cơ bản</option><option value="game">Game</option></select></label>
          <label>Thành phần<select value={groupId} onChange={(e) => select(e.target.value)}>{APPEARANCE_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select></label>
          <label>Kích thước xem trước<select value={mobile ? "mobile" : "wide"} onChange={(e) => setMobile(e.target.value === "mobile")}><option value="wide">Toàn chiều rộng</option><option value="mobile">Điện thoại (390 px)</option></select></label>
        </div>
        <div className="appearance-fields">
          {group.fields.map(([key, label, , , min, max]) => {
            const value = draft[mode][key];
            const seed = min === undefined ? (mode === "plain" ? "#ffffff" : "#17213d") : Math.round((min + max) / 2);
            return <div key={key} className="appearance-field">
              <label htmlFor={key}>{label}{min !== undefined && " (px)"}</label>
              <div>{min === undefined
                ? <input id={key} type="color" value={value ?? seed} onChange={(e) => edit(key, e.target.value)} />
                : <input id={key} type="range" min={min} max={max} value={value ?? seed} onChange={(e) => edit(key, e.target.valueAsNumber)} />}
                <small>{value === undefined ? "Theo giao diện" : min === undefined ? value : `${value} px`}</small>
                {value === undefined
                  ? <button className="chip" aria-label={`Áp dụng ${label.toLowerCase()} đang chọn`} onClick={() => edit(key, seed)}>Dùng</button>
                  : <button className="chip" aria-label={`Đặt lại ${label.toLowerCase()}`} onClick={() => edit(key, undefined)}>Đặt lại</button>}
              </div>
            </div>;
          })}
        </div>
        <h3>Xem trước</h3>
        <p className="hint">Bấm vào một thành phần trong trang mẫu để chỉnh thành phần đó.</p>
        <Preview mode={mode} draft={draft} mobile={mobile} select={select} />
        <div className="appearance-actions">
          <button className="gbtn tri" disabled={!dirty} onClick={() => sync(true)}><span className="c" />{busy ? "Đang xử lý…" : "Xuất bản"}</button>
          <button className="chip dk" disabled={!dirty} onClick={() => { setDraft(saved.appearance); setMessage(""); }}>Bỏ thay đổi</button>
          <button className="chip" disabled={!Object.keys(draft[mode]).length} onClick={() => { setDraft({ ...draft, [mode]: {} }); setMessage(""); }}>Khôi phục mặc định cho chế độ này</button>
        </div>
        {error && <div role="alert"><p className="admerr">{error}</p><button className="chip" onClick={() => sync(false)}>Bỏ bản nháp và tải lại bản đang dùng</button></div>}
      </fieldset>
    </div>
  );
}
