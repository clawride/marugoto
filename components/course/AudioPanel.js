"use client";
// Bảng audio bên phải bài học: nối thư mục trên máy, danh sách track kèm trạng thái đã nghe, lịch sử nghe
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AudioSetup } from "@/components/Listen";
import { bookSnapshot, serverBookSnapshot, subscribeBook, playBook, toggleBook } from "@/lib/bookPlayback";
import { heardState, logMark, logSnapshot, serverLogSnapshot, subscribeLog } from "@/lib/listenLog";
import { stopSpeak } from "@/lib/tts";

const STATE = { new: ["○", "Chưa nghe"], part: ["◐", "Nghe dở"], done: ["✓", "Đã nghe"] };
const TABS = [["lesson", "Bài này"], ["recent", "Gần đây"], ["all", "Tất cả"]];
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
function ago(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return "vừa xong";
  if (m < 60) return `${m} phút trước`;
  if (m < 1440) return `${Math.floor(m / 60)} giờ trước`;
  return new Date(t).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

// rows: [{ t: "4_36", file: "#4_36.mp3", id, si, label }] — track của bài đang học theo đúng thứ tự trong sách
export default function AudioPanel({ lib, folder, rows, onGo }) {
  const [tracks, setTracks] = useState([]);
  const [tab, setTab] = useState("lesson");
  const [q, setQ] = useState("");
  const [todo, setTodo] = useState(false);
  const [open, setOpen] = useState(false); // màn hình hẹp: bảng trượt từ bên phải
  const log = useSyncExternalStore(subscribeLog, logSnapshot, serverLogSnapshot);
  const now = useSyncExternalStore(subscribeBook, bookSnapshot, serverBookSnapshot);
  useEffect(() => { const f = () => setTracks(lib.tracks()); f(); return lib.onAudioChange(f); }, [lib]);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const lesson = useMemo(() => rows.map((r) => ({ ...r, track: lib.trackOf(r.file) })), [rows, tracks, lib]);
  const place = useMemo(() => new Map(lesson.filter((r) => r.track).map((r) => [r.track.key, r])), [lesson]);
  const heard = lesson.filter((r) => r.track && log[r.track.log]?.done).length;
  const missing = tracks.length ? lesson.filter((r) => !r.track).length : 0;
  let list = tab === "lesson" ? lesson
    : tracks.map((track) => ({ track, ...place.get(track.key) }));
  if (tab === "recent") list = list.filter((r) => log[r.track.log]?.at).sort((a, b) => log[b.track.log].at - log[a.track.log].at).slice(0, 50);
  const nq = q.trim().toLowerCase();
  if (nq) list = list.filter((r) => `${r.t || ""} ${r.track?.label || ""} ${r.label || ""}`.toLowerCase().includes(nq));
  if (todo && tab !== "recent") list = list.filter((r) => !log[r.track?.log]?.done);

  const row = (r) => {
    const { track } = r, rec = track && log[track.log], st = heardState(rec);
    const active = !!track && now.lib === lib && now.track?.key === track.key, playing = active && now.status === "playing";
    const name = track ? track.name.replace(/\.mp3$/i, "") : r.t;
    const info = [r.label, rec?.n ? `${rec.n} lần · ${ago(rec.at)}` : "", st === "part" && rec.pos ? `dừng ở ${mmss(rec.pos)}/${mmss(rec.len)}` : "", !track && tracks.length ? "không có trong thư mục" : ""].filter(Boolean).join(" · ");
    return (
      <li key={track?.key || r.file} className={`ap-row ${st} ${active ? "on" : ""}`}>
        <button type="button" className="ap-play" disabled={!track} aria-label={`${playing ? "Tạm dừng" : "Phát"} ${name}`}
          onClick={() => { stopSpeak(); active && now.status !== "loading" ? toggleBook() : playBook(lib, track.key); }}>{playing ? "❚❚" : "▶"}</button>
        <div className="ap-txt"><b title={track?.label}>{name}</b>{info && <small>{info}</small>}</div>
        {r.id && <button type="button" className="ap-ico" title="Tới bài tập dùng track này" aria-label={`Tới bài tập của ${name}`} onClick={() => { setOpen(false); onGo(r.id, r.si); }}>↪</button>}
        {track && <button type="button" className="ap-ico ap-st" title={`${STATE[st][1]} — bấm để đánh dấu ${st === "done" ? "chưa nghe hết" : "đã nghe"}`} aria-label={`${name}: ${STATE[st][1]}`} aria-pressed={st === "done"} onClick={() => logMark(track.log, st !== "done")}>{STATE[st][0]}</button>}
      </li>
    );
  };

  return (
    <>
      <button type="button" className="ap-tab" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? "✕ Đóng" : `🎧 Audio${rows.length ? ` ${heard}/${rows.length}` : ""}`}</button>
      <aside className={`apanel ${open ? "open" : ""}`} aria-label="Audio sách trên máy">
        <AudioSetup lib={lib} folder={folder} picker={false} />
        <div className="ap-head"><b>🎧 Đã nghe {heard}/{rows.length} track của bài</b><progress value={heard} max={rows.length || 1} /></div>
        {missing > 0 && <p className="ap-warn">⚠ Thư mục đang chọn thiếu {missing} track của bài này. Hãy chọn thư mục chứa đủ các Topic / Lesson.</p>}
        <div className="ap-tabs">{TABS.map(([k, l]) => <button key={k} type="button" className={tab === k ? "on" : ""} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
        <input className="ap-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm số track, tên file…" aria-label="Tìm track" />
        {tab !== "recent" && <label className="ap-todo"><input type="checkbox" checked={todo} onChange={(e) => setTodo(e.target.checked)} /> Chỉ hiện track chưa nghe</label>}
        {list.length ? <ul className="ap-list">{list.map(row)}</ul>
          : <p className="ap-none">{nq ? "Không tìm thấy track nào." : tab === "recent" ? "Chưa nghe track nào." : !tracks.length ? "Chọn thư mục audio để xem danh sách." : todo ? "Đã nghe hết!" : "Bài này không có track."}</p>}
      </aside>
    </>
  );
}
