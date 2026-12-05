"use client";
import { useId, useRef } from "react";
import { customInkStyle, isCustomInk } from "@/lib/worksheetInk";

// Store paths in cell coordinates so they scale with the grid when an iPad rotates.
const UNIT = 64;
const SVG = "http://www.w3.org/2000/svg";

export default function SheetPad({ cols, rows, cell, clearKey, ink }) {
  const gridId = useId(), layer = useRef(null), active = useRef(null);
  const width = cols * UNIT, height = rows * UNIT;
  function point(e, rect) {
    return [((e.clientX - rect.left) * width / rect.width).toFixed(2),
      ((e.clientY - rect.top) * height / rect.height).toFixed(2)].join(" ");
  }
  function weight(e) {
    const pressure = e.pointerType === "pen" && e.pressure > 0 ? 0.6 + e.pressure : 1;
    return Math.round(4 * pressure * 4) / 4;
  }
  function segment(stroke, end, thickness) {
    if (!stroke.path || stroke.thickness !== thickness || stroke.points >= 64) {
      stroke.path = document.createElementNS(SVG, "path");
      if (stroke.custom) {
        stroke.path.setAttribute("class", "kw-picked");
        for (const [key,value] of Object.entries(stroke.custom)) stroke.path.style.setProperty(key,value);
        stroke.path.setAttribute("stroke", "currentColor");
      } else {
        stroke.path.setAttribute("stroke", `var(--kw-ink-${stroke.ink})`);
      }
      stroke.path.setAttribute("stroke-width", thickness);
      stroke.d = "M" + stroke.last;
      stroke.points = 0;
      stroke.thickness = thickness;
      layer.current.appendChild(stroke.path);
    }
    stroke.d += "L" + end;
    stroke.points++;
    stroke.path.setAttribute("d", stroke.d);
    stroke.last = end;
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0 || active.current?.layer === layer.current) return;
    e.preventDefault();
    const start = point(e, e.currentTarget.getBoundingClientRect());
    const stroke = { id:e.pointerId, last:start, ink, layer:layer.current, custom:isCustomInk(ink)?customInkStyle(ink):null };
    active.current = stroke;
    e.currentTarget.setPointerCapture(e.pointerId);
    segment(stroke, start, weight(e));
  }
  function move(e) {
    const stroke = active.current;
    if (stroke?.id !== e.pointerId || stroke.layer !== layer.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const samples = e.nativeEvent.getCoalescedEvents?.();
    for (const sample of samples?.length ? samples : [e]) segment(stroke, point(sample, rect), weight(sample));
  }
  function end(e) {
    if (active.current?.id === e.pointerId) active.current = null;
  }
  return (
    <svg className="kwpad" width={cols*cell} height={rows*cell} viewBox={`0 0 ${width} ${height}`}
      aria-label="Ô tập viết" onPointerDown={down} onPointerMove={move}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      <defs><pattern id={gridId} width={UNIT} height={UNIT} patternUnits="userSpaceOnUse" fill="none">
        <path d="M64 0V64H0" stroke="var(--kw-line)" vectorEffect="non-scaling-stroke" />
        <path d="M32 0V64M0 32H64" stroke="var(--kw-guide)" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      </pattern></defs>
      <rect width={width} height={height} fill={`url(#${gridId})`} />
      <g key={clearKey} ref={layer} fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
    </svg>
  );
}
