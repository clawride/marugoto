import assert from "node:assert/strict";
import { lunarDate, localDay, skyAt, soundSpeed } from "../lib/fortune/sky.js";
import { natal, reading } from "../lib/fortune/reading.js";

for (const [date, expected] of [
  ["1985-01-21", [1985, 1, 1, false]], // Vietnamese and Chinese New Year differed in 1985.
  ["2023-03-22", [2023, 2, 1, true]],
  ["2024-02-09", [2023, 12, 30, false]],
  ["2024-02-10", [2024, 1, 1, false]],
  ["2025-07-25", [2025, 6, 1, true]],
  ["2026-02-17", [2026, 1, 1, false]],
]) {
  const { year, month, day, leap } = lunarDate(date);
  assert.deepEqual([year,month,day,leap], expected, date);
}
const birth = "2000-03-20";
for (const [time,branch] of [["22:59","Hợi"],["23:00","Tý"],["00:59","Tý"],["01:00","Sửu"]]) {
  const chart = natal(birth,time);
  assert.equal(chart.hourLabel,branch);
  assert.equal(chart.chart[chart.life].palace,"Mệnh");
  assert.equal(new Set(chart.chart.flatMap(p=>p.stars)).size,14);
}
const person = {name:"Lan",birth,time:"08:30"}, location = {lat:21.03,lon:105.85};
assert.equal(reading(person,"2026-03-19",location).age,25);
assert.equal(reading(person,"2026-03-20",location).age,26);
assert.equal(localDay(Date.parse("2026-03-19T19:00Z"),"Asia/Tokyo"),"2026-03-20");
assert.equal(skyAt(Date.parse("2026-03-20T12:00Z"),0,0).phase,"Ban ngày");
assert.equal(skyAt(Date.parse("2026-03-20T00:00Z"),0,0).phase,"Ban đêm");
assert.equal(soundSpeed(null),null);
assert.ok(Math.abs(soundSpeed(20)-343.2)<0.5);
console.log("Fortune calendar, natal chart, local sky and acoustics checks passed.");
