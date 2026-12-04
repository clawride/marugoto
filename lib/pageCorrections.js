// Corrections are scoped to the rendered page, a text position and its original spelling.
export function correctablePath(path) {
  return typeof path === "string" && path.length <= 512 && /^\/(?:[\p{L}\p{N}._~%/-]+)?$/u.test(path)
    && !/(?:^|\/)\.{1,2}(?:\/|$)|\/\/|^\/(?:api|_next|quan-tri)(?:\/|$)/.test(path);
}
const bounded = (s,n) => typeof s === "string" && s.length <= n && !!s.trim();
export const publicCorrections = row => (row?.entries || []).map(({ anchor, source, value, stamp, history }) => ({
  anchor, source, value, stamp, canUndo: !!history?.length,
}));

export function changeCorrection(row, b) {
  if (!correctablePath(b.path) || !bounded(b.anchor,4096) || !bounded(b.source,20000) ||
      !["save","undo","restore"].includes(b.operation) || (b.operation==="save" && !bounded(b.value,20000))) {
    return {error:"Đoạn chữ hoặc thao tác không hợp lệ.",status:400};
  }
  const entries = [...(row?.entries || [])];
  const i = entries.findIndex(e => e.anchor === b.anchor && e.source === b.source);
  const prev = entries[i];
  if ((prev?.stamp ?? null) !== b.stamp) return {error:"Đoạn này vừa thay đổi. Hãy mở lại đoạn đang hiển thị để sửa tiếp.",status:409};
  if (!prev && b.operation !== "save") return {error:"Đoạn này đang ở bản gốc.",status:409};
  const history = [...(prev?.history || [])];
  let value = b.value;
  if (b.operation === "restore") value = b.source;
  if (b.operation === "undo") value = history.pop() ?? b.source;
  if (value === (prev?.value ?? b.source)) return {unchanged:true};
  if (value === b.source) {
    entries.splice(i,1);
  } else {
    if (b.operation === "save") history.push(prev?.value ?? b.source);
    const entry = {anchor:b.anchor, source:b.source, value, stamp:crypto.randomUUID(), history:history.slice(-10)};
    if (i<0) entries.push(entry); else entries[i]=entry;
  }
  if (JSON.stringify(entries).length > 1000000) return {error:"Phần chỉnh chữ của trang vượt dung lượng lưu.",status:400};
  return {row:{entries,rev:crypto.randomUUID()}};
}
