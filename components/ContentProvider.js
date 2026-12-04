"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import LessonMarkup from "@/components/LessonMarkup";
import Link from "next/link";
import { useGame } from "@/components/Game";
import { useAdmin } from "@/lib/useSite";
import { usePathname } from "next/navigation";
import { EMPTY_CONTENT, hiddenPage, managedPath } from "@/lib/content";

const Content = createContext({pages:EMPTY_CONTENT, ready:false});
export const useContent = () => useContext(Content);
export function ContentProvider({ children, initial }) {
  const [pages,setPages] = useState(initial.pages);
  const revision = useRef(initial.rev);
  useEffect(() => {
    let current = true, version = 0;
    const load = async () => {
      const request = ++version;
      try {
        const r = await fetch("/api/content", {cache:"no-store"});
        if (r.ok) { const data = await r.json(); if (current && version === request && data.rev !== revision.current) { revision.current = data.rev; setPages(data.pages); } }
      } catch { /* Keep the published version rendered by the server. */ }
    };
    const published = e => { version++; revision.current=e.detail.rev; setPages(e.detail.pages); };
    load();
    window.addEventListener("focus",load);
    window.addEventListener("content-published",published);
    return () => { current=false; window.removeEventListener("focus",load); window.removeEventListener("content-published",published); };
  }, []);
  const value = useMemo(()=>({pages}),[pages]);
  const css = useMemo(()=>Object.entries(pages).filter(([p,r])=>managedPath(p) && r.hidden).map(([p])=>
    `a[href="${p}"],a[href^="${p}/"],a[href^="${p}?"],a[href^="${p}#"]{display:none!important}`).join("\n"),[pages]);
  return <Content.Provider value={value}>{css && <style>{css}</style>}{children}</Content.Provider>;
}
export function ContentGate({ children }) {
  const path = usePathname(), {pages} = useContent();
  if (!path || !managedPath(path) && !hiddenPage(pages,path)) return children;
  const body = <>{pages[path]?.html && <LessonMarkup html={pages[path].html} height={pages[path].height} />}{pages[path]?.note && <aside className="panel content-note">{pages[path].note}</aside>}{children}</>;
  return hiddenPage(pages,path) ? <HiddenPreview>{body}</HiddenPreview> : body;
}

function HiddenPreview({children}) {
  const { S } = useGame();
  const admin = useAdmin(S);
  if(admin === true) return <><aside data-no-text-edit className="content-note">Xem trước của quản trị viên · Trang đang ẩn với người học.</aside>{children}</>;
  return <div className="panel admbox"><h2>Nội dung đang tạm ẩn</h2><Link href="/">Về trang chủ</Link></div>;
}
