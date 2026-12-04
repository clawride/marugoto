export default function LessonMarkup({html, height = 200, preview = false}) {
  if (!html?.trim()) return null;
  const shell = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src https: data:; base-uri 'none'; form-action 'none'"><style>body{margin:12px;font:16px/1.6 system-ui,sans-serif;color:#182640;background:#fff;overflow-wrap:anywhere}table{border-collapse:collapse}td,th{border:1px solid #cbd5e1;padding:6px}img{max-width:100%}</style></head><body>${html}</body></html>`;
  return <iframe title={preview?"Xem trước khối HTML và CSS":"Nội dung bổ sung của bài"} sandbox="" loading="lazy" referrerPolicy="no-referrer" srcDoc={shell} style={{width:"100%",height,border:0,borderRadius:8,display:"block",pointerEvents:preview?"none":undefined}} tabIndex={preview?-1:undefined} />;
}
