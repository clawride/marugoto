"use client";
// Thư viện audio CỤC BỘ: người học tự chọn thư mục audio Marugoto trên máy mình.
// File chỉ được đọc trong trình duyệt — không bao giờ tải lên server.
// Mỗi bộ sách (A2-1, A2-2…) có một thư viện riêng, lưu thư mục riêng.
const DB = "teyvat_audio", STORE = "handles";
export const canPickDir = () => typeof window !== "undefined" && "showDirectoryPicker" in window;

function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

// slot: khóa lưu thư mục trong IndexedDB · withDir: thêm khóa "thư mục/tên" (A2-2 có Katsudou/001.mp3 và Rikai/001.mp3 trùng tên)
// Tên file lệch hoa/thường (.MP3), hoặc dấu tiếng Nhật ở dạng NFD (macOS) làm tra cứu không thấy → chuẩn hóa khóa
const nk = (k) => String(k).normalize("NFC").toLowerCase();
class KeyMap extends Map {
  set(k, v) { return super.set(nk(k), v); }
  get(k) { return super.get(nk(k)); }
  has(k) { return super.has(nk(k)); }
}

// Mỗi giáo trình đánh số một kiểu (A1: sa077 · A2, A2/B1: 069_4_3_1 · B1: 4_36_Pt2) nên cùng một số có thể là bài khác nhau.
// Thư mục gốc của sách ghi rõ giáo trình → file của giáo trình khác bị bỏ qua, kể cả khi chọn nhầm hoặc chọn thư mục cha chứa nhiều bộ.
const SIG = /Marugoto(Starter|Elementary1|Elementary2|Pre-?Intermediate|Intermediate1|Intermediate2)(Activities|Competences)?/gi;
const BOOK_NAMES = { starter: "A1", elementary1: "A2-1", elementary2: "A2-2", preintermediate: "A2/B1", intermediate1: "B1-1", intermediate2: "B1-2" };
export function bookOfPath(path) {
  const m = [...path.matchAll(SIG)].at(-1);
  return m ? { book: m[1].toLowerCase().replace("-", ""), part: (m[2] || "").toLowerCase() } : null;
}

// only: "elementary1/activities" — giáo trình (và phần) mà thư viện này nhận
export function createAudioLib({ slot, pickerId, bookTitle, name: libName, only = "", withDir = false, trackPair = false }) {
  const files = new KeyMap(); // khóa → File hoặc FileSystemFileHandle
  const best = new KeyMap(); // khóa track → { rank, stem } của file đang giữ khóa
  const [onlyBook, onlyPart] = only.split("/");
  const others = new Set(); // giáo trình khác gặp phải trong thư mục đã chọn
  const subs = new Set();
  const catalog = new Map();
  let count = 0;
  let generation = 0;
  let ordered = [];
  const emit = () => {
    ordered = [...catalog.values()].sort((a, b) => a.label.localeCompare(b.label, "ja", { numeric: true }));
    subs.forEach((f) => f(count));
  };
  const put = (name, parent, h, path) => {
    const sig = bookOfPath(`${parent}/${path}`);
    if (sig && onlyBook && (sig.book !== onlyBook || (onlyPart && sig.part && sig.part !== onlyPart))) {
      others.add(`${BOOK_NAMES[sig.book]}${sig.part ? (sig.part === "activities" ? " Katsudou" : " Rikai") : ""}`);
      return;
    }
    const key = "track/" + path;
    catalog.set(h, { key, label: path, name, log: `${slot}|${parent}/${name}` }); // log: khóa lịch sử nghe, không đổi dù chọn thư mục cha hay thư mục con
    files.set(key, h);
    count++;
    files.set(name, h);
    const stem = name.replace(/\.mp3$/i, "").toLowerCase();
    // Nhiều file cùng số track: 3 = đúng y tên cần tìm · 2 = số đứng đầu tên file · 1 = bản "n" không nhạc nền · 0 = số đoán từ cuối tên.
    // Cùng hạng: "069_4_3_1.mp3" chỉ đọc tiêu đề bài, "069_4_3_1_kaiwa.mp3" mới là bài nghe → lấy tên dài hơn.
    const track = (k, rank) => {
      const old = best.get(k);
      if (old && (rank < old.rank || (rank === old.rank && !(stem.length > old.stem.length && stem.startsWith(old.stem))))) return;
      best.set(k, { rank, stem });
      files.set(k, h);
    };
    if (withDir && parent) track(`${parent}/${name}`, 3);
    // tra theo số track của sách: "004_1_2_1[1].mp3" → "#004.mp3" (Học theo sách A2-1); "028n_…" là bản không nhạc nền → chỉ dùng khi không có bản thường
    const m = name.match(/^(\d{3})(n?)[_\-. ]/i);
    if (m) {
      const file = `${m[1]}.mp3`, rank = m[2] ? 1 : 2;
      track(`#${file}`, rank);
      // A2/B1: số track tính riêng trong từng thư mục Topic → "MarugotoPre-IntermediateMp3Topic1/#004.mp3"
      if (withDir && parent) track(`${parent}/#${file}`, rank);
      // A2-2 bản mới: "…ActivitiesMp3Lesson03/027_….mp3" → "Katsudou/027.mp3" · "…CompetencesMp3Lesson03/…" → "Rikai/…"
      const bk = withDir && (/activities|katsudou/i.test(parent) ? "Katsudou" : /competences|rikai/i.test(parent) ? "Rikai" : /katsudou/i.test(path) ? "Katsudou" : /rikai/i.test(path) ? "Rikai" : "");
      if (bk) track(`${bk}/${file}`, rank);
    }
    if (trackPair) {
      // 中級: tên file mở đầu bằng "Topic_track": "4_36_Pt2_No3gram3_1_washitsu.mp3" → "#4_36.mp3" (không phải 3_1 ở cuối tên)
      const lead = name.match(/^(\d{1,2})[_-](\d{1,3})(?=\.mp3$|[_\-. ]+[^\d_\-. ])/i);
      // tên kiểu khác ("Marugoto_1_10.mp3") → cặp số cuối cùng
      const p = lead || !m && name.match(/(\d{1,2})[_-](\d{1,3})\D*\.mp3$/i);
      // テストの問題例: "T_01_Q1_jikoshokai.mp3" → "#T_01.mp3"
      const t = !lead && name.match(/(?:^|[^a-z])T[_-]?(\d{1,2})(?!\d)/i);
      if (t) track(`#T_${t[1].padStart(2, "0")}.mp3`, 2);
      else if (p) track(`#${+p[1]}_${+p[2]}.mp3`, lead ? 2 : 0);
    }
  };
  const reset = () => {
    files.clear();
    best.clear();
    others.clear();
    catalog.clear();
    for (const url of urls.values()) URL.revokeObjectURL(url);
    urls.clear();
    count = 0;
  };

  async function saveHandle(h) {
    try { const db = await idb(); db.transaction(STORE, "readwrite").objectStore(STORE).put(h, slot); } catch {}
  }
  async function loadHandle() {
    try {
      const db = await idb();
      return await new Promise((res) => { const q = db.transaction(STORE).objectStore(STORE).get(slot); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); });
    } catch { return null; }
  }
  async function indexDir(dir, entries, depth = 0, prefix = "") {
    try {
      for await (const [name, h] of dir.entries()) {
        if (h.kind === "file" && /\.mp3$/i.test(name)) entries.push([name, dir.name, h, prefix + name]);
        else if (h.kind === "directory" && depth < 6) await indexDir(h, entries, depth + 1, prefix + name + "/"); // một thư mục con lỗi không làm mất cả thư viện
      }
    } catch {}
  }
  async function replaceDirectory(dir, version) {
    const entries = [];
    await indexDir(dir, entries);
    if (version !== generation) return false;
    reset();
    for (const args of entries) put(...args);
    emit();
    return true;
  }
  const urls = new Map();
  let restoring = null, asked = false;
  async function doRestore(ask) {
    const version = generation;
    const h = await loadHandle();
    if (!h || version !== generation) return count;
    let p = await h.queryPermission?.({ mode: "read" });
    if (p !== "granted" && ask) p = await h.requestPermission?.({ mode: "read" });
    if (p === "granted" && version === generation) await replaceDirectory(h, version);
    return count;
  }

  return {
    bookTitle,
    slot,
    title: bookTitle || libName || "Marugoto",
    tracks: () => ordered,
    trackOf: (key) => catalog.get(files.get(key)),
    onAudioChange: (f) => { subs.add(f); return () => subs.delete(f); },
    audioCount: () => count,
    otherBooks: () => [...others], // chọn nhầm thư mục của giáo trình khác
    hasFile: (name) => files.has(name),
    canPickDir,
    // Chọn thư mục (Chrome/Edge) — lưu quyền truy cập để lần sau khỏi chọn lại
    async pickFolder() {
      const dir = await window.showDirectoryPicker({ id: pickerId, mode: "read" });
      if (await replaceDirectory(dir, ++generation) && count) await saveHandle(dir);
      return count;
    },
    // Trình duyệt khác: <input type="file" webkitdirectory>
    setFileList(list) {
      generation++;
      reset();
      for (const f of list) {
        if (!/\.mp3$/i.test(f.name)) continue;
        const parts = (f.webkitRelativePath || "").split("/");
        put(f.name, parts.length > 1 ? parts[parts.length - 2] : "", f, parts.slice(1).join("/") || f.name);
      }
      emit();
      return count;
    },
    // Khôi phục thư mục đã chọn trước đó (nếu quyền còn hiệu lực)
    // Nhiều Player cùng gọi lúc mở trang → chỉ đọc thư mục một lần (hỏi quyền thì luôn chạy lại)
    restoreFolder(ask = false) {
      if (!ask && generation > 0) return Promise.resolve(count);
      if (!ask) return (restoring ||= doRestore(false)).then(() => count);
      return doRestore(true).then(() => count);
    },
    // Mở lại trang, trình duyệt có thể thu hồi quyền đọc thư mục đã chọn → bấm ▶ thì xin lại quyền (một lần mỗi lần mở trang)
    async reconnect() {
      if (count || asked) return count;
      if (!(await loadHandle())) return 0;
      asked = true;
      try { return await doRestore(true); } catch { return count; }
    },
    hasSavedFolder: async () => !!(await loadHandle()),
    async audioUrl(name) {
      if (urls.has(name)) return urls.get(name);
      const x = files.get(name);
      if (!x) return null;
      try {
        const f = x.getFile ? await x.getFile() : x;
        if (files.get(name) !== x) return null;
        const u = URL.createObjectURL(f);
        urls.set(name, u);
        return u;
      } catch { return null; } // file đã bị di chuyển/xóa hoặc mất quyền đọc → rơi về giọng máy thay vì báo lỗi
    },
  };
}

// A2-1 (giữ nguyên khóa "dir" để người dùng cũ không phải chọn lại thư mục)
export const A21_AUDIO = createAudioLib({ name: "Marugoto A2-1 Katsudou", only: "elementary1/activities", slot: "dir", pickerId: "marugoto-audio" });
// A2-2: file tham chiếu dạng "Katsudou/004.mp3" hoặc "Rikai/004.mp3"
export const A22_AUDIO = createAudioLib({ name: "Marugoto A2-2", only: "elementary2", slot: "dir-a22", pickerId: "marugoto-a22-audio", withDir: true });
// B1-1 (中級1): tra theo số track "1_10" của sách
export const B11_AUDIO = createAudioLib({ bookTitle: "Marugoto B1-1", only: "intermediate1", slot: "dir-b11", pickerId: "marugoto-b11-audio", trackPair: true });
export const B12_AUDIO = createAudioLib({ bookTitle: "Marugoto B1-2", only: "intermediate2", slot: "dir-b12", pickerId: "marugoto-b12-audio", trackPair: true });
// A2/B1: file tham chiếu dạng "MarugotoPre-IntermediateMp3Topic2/024_2_2_1[2]_tanaka_san.mp3"
export const AB1_AUDIO = createAudioLib({ name: "Marugoto A2/B1", only: "preintermediate", slot: "dir-ab1", pickerId: "marugoto-ab1-audio", withDir: true });
// A1: tên file không trùng (Katsudou saNNN.mp3, Rikai scNNN.mp3)
export const A1_AUDIO = createAudioLib({ name: "Marugoto A1", only: "starter", slot: "dir-a1", pickerId: "marugoto-a1-audio" });

// A2-1 Rikai (thư mục riêng) — A2-1 Katsudou dùng lại A21_AUDIO
export const A21R_AUDIO = createAudioLib({ name: "Marugoto A2-1 Rikai", only: "elementary1/competences", slot: "dir-a21r", pickerId: "marugoto-a21r-audio" });
// Gộp nhiều thư viện: khóa "K/tên.mp3" → libs.K, "R/tên.mp3" → libs.R
export function combineAudioLibs(libs) {
  const split = (key) => { const i = key.indexOf("/"); return [libs[key.slice(0, i)], key.slice(i + 1)]; };
  return {
    onAudioChange: (f) => { const offs = Object.values(libs).map((l) => l.onAudioChange?.(f)); return () => offs.forEach((o) => o?.()); },
    restoreFolder: (ask) => Promise.all(Object.values(libs).map((l) => l.restoreFolder?.(ask))),
    reconnect: (key) => split(key)[0]?.reconnect?.(),
    audioCount: (key) => (key ? split(key)[0]?.audioCount() || 0 : Object.values(libs).reduce((a, l) => a + l.audioCount(), 0)),
    trackOf: (key) => { const [l, n] = split(key); return l?.trackOf(n); },
    hasFile: (key) => { const [l, n] = split(key); return !!l?.hasFile(n); },
    audioUrl: (key) => { const [l, n] = split(key); return l ? l.audioUrl(n) : null; },
  };
}
export const A21C_AUDIO = combineAudioLibs({ K: A21_AUDIO, R: A21R_AUDIO });

// Khóa không có audio sách: luôn dùng giọng máy
export const NO_AUDIO = { hasFile: () => false, audioUrl: () => null };

export const { onAudioChange, audioCount, hasFile, pickFolder, setFileList, restoreFolder, hasSavedFolder, audioUrl } = A21_AUDIO;
