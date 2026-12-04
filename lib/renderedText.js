// Keep React's original text nodes, including ruby, nested links and inline formatting.
const skip = "script,style,noscript,textarea,input,select,[contenteditable=true],[aria-hidden=true],[data-no-text-edit],svg,canvas,.hall-champion,.hall-row";
const originals = new WeakMap();
const eligible = node => node?.nodeType === 3 && node.data.trim() && node.data.length <= 20000 && !node.parentElement?.closest(skip);
function walk(element, visit) {
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node=walker.nextNode(); node; node=walker.nextNode()) if (eligible(node)) visit(node);
}
function sourceOf(node) {
  const saved = originals.get(node);
  return saved && node.data === saved.value ? saved.source : node.data;
}
function anchorOf(root,node,scope) {
  const steps = [];
  const parent = node.parentElement;
  for (let el=parent; el && el!==root; el=el.parentElement) {
    if (el.id) { steps.push(["id",el.id]); break; }
    const itemKey=el.getAttribute("data-text-key");
    if(itemKey){steps.push(["item",itemKey]);break;}
    let ordinal=0;
    for (let s=el.previousElementSibling; s; s=s.previousElementSibling) {
      if (s.localName===el.localName && !s.hasAttribute("data-no-text-edit") &&
          s.hasAttribute("data-reading-for")===el.hasAttribute("data-reading-for")) ordinal++;
    }
    steps.push([el.localName,ordinal,el.getAttribute("data-reading-for") || ""]);
  }
  return JSON.stringify([scope,steps.reverse(),Array.from(parent.childNodes).filter(n=>n.nodeType===3).indexOf(node)]);
}
export function describeText(root,node,scope,entries) {
  if (!eligible(node) || !root.contains(node)) return null;
  const source=sourceOf(node),anchor=anchorOf(root,node,scope);
  const saved=entries.find(e=>e.anchor===anchor && e.source===source);
  return saved || {source,anchor,value:source,stamp:null};
}
export function choicesAt(root,event,scope,entries) {
  if (!root.contains(event.target)) return [];
  const doc=root.ownerDocument;
  const caret=doc.caretPositionFromPoint?.(event.clientX,event.clientY)?.offsetNode ||
    doc.caretRangeFromPoint?.(event.clientX,event.clientY)?.startContainer;
  if (caret && event.target.contains(caret)) {
    const selected=describeText(root,caret,scope,entries);
    if (selected) return [selected];
  }
  const choices=[];
  walk(event.target,n=>choices.push(describeText(root,n,scope,entries)));
  return choices.filter(Boolean);
}
export function searchText(root,term,scope,entries) {
  const result=[], q=term.trim().toLocaleLowerCase();
  walk(root,n=>{
    if (result.length<60 && n.data.toLocaleLowerCase().includes(q) && n.parentElement.getClientRects().length) {
      result.push(describeText(root,n,scope,entries));
    }
  });
  return result.filter(Boolean);
}
export function displayCorrections(root,entries,scope) {
  if (!entries.length) return () => {};
  const bySource=new Map(), changed=new Set();
  for(const e of entries) {
    if(!bySource.has(e.source)) bySource.set(e.source,new Map());
    bySource.get(e.source).set(e.anchor,e);
  }
  function refresh(node) {
    const source=sourceOf(node);
    const group=bySource.get(source);
    const entry=group && root.contains(node) && group.get(anchorOf(root,node,scope));
    if (entry) {
      changed.add(node); originals.set(node,entry);
      if(node.data!==entry.value) node.data=entry.value;
    } else if (changed.delete(node)) {
      if(node.data!==source) node.data=source;
      originals.delete(node);
    }
  }
  walk(root,refresh);
  const observer=new MutationObserver(records=>{
    const parents=new Set();
    for(const r of records) {
      if(r.type==="characterData") { if(eligible(r.target) || changed.has(r.target)) refresh(r.target); }
      else parents.add(r.target);
    }
    for(const p of parents) if(root.contains(p)) walk(p,refresh);
    if(parents.size) for(const n of changed) if(!root.contains(n)) refresh(n);
  });
  observer.observe(root,{subtree:true,childList:true,characterData:true});
  return ()=>{
    observer.disconnect();
    for(const n of changed) {const old=originals.get(n);if(old && n.data===old.value)n.data=old.source;originals.delete(n);}
  };
}
