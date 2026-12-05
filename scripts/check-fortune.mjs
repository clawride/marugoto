import assert from "node:assert/strict";
import { lunarDate, localDay, skyAt, soundSpeed } from "../lib/fortune/sky.js";
import { natal, reading } from "../lib/fortune/reading.js";
import { dailyAdvice } from "../lib/fortune/dailyAdvice.js";
import { distanceKm, wheelLabels, wheelReading } from "../lib/fortune/wheel.js";
import { lifePeriods, housesForPeriod, palaceReadings, yearReading, recordEvent } from "../lib/fortune/retrospective.js";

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
const boundaryChart = natal("2024-02-09","12:00");
assert.equal(lifePeriods(boundaryChart,"2024-02-09").at(-1).end,1);
assert.equal(lifePeriods(boundaryChart,"2024-02-10").at(-1).end,2);
for (const asOf of ["2024-02-09","2024-02-10","2045-12-01","2090-12-01"]) {
  const periods=lifePeriods(boundaryChart,asOf);
  assert.equal(periods[0].from,boundaryChart.lunar.year);
  assert.equal(periods.at(-1).to,lunarDate(asOf).year);
  for (let i=1;i<periods.length;i++) {
    assert.equal(periods[i].from,periods[i-1].to+1);
    assert.equal(periods[i].start,periods[i-1].end+1);
  }
}
const firstTurns=lifePeriods(boundaryChart,"2070-01-01");
assert.deepEqual(housesForPeriod(boundaryChart,firstTurns[0],"both"),[]);
assert.deepEqual(housesForPeriod(boundaryChart,firstTurns[1],"both"),["Mệnh"]);
assert.deepEqual(housesForPeriod(boundaryChart,firstTurns[2],"forward"),["Phụ Mẫu"]);
assert.deepEqual(housesForPeriod(boundaryChart,firstTurns[2],"reverse"),["Huynh Đệ"]);
assert.equal(yearReading(boundaryChart,2024).branch,"Thìn");
for (let hour=0;hour<24;hour+=2) {
  const houses=palaceReadings(natal(birth,String(hour).padStart(2,"0")+":00"));
  assert.equal(new Set(houses.map(h=>h.palace)).size,12);
  for (const [i,h] of houses.entries()) {
    assert.equal(h.opposite.palace,houses[(i+6)%12].palace);
    assert.equal(h.partners.length,2);
    assert.ok(h.note.jp && h.note.rom);
    assert.ok(h.voices.every(v=>v.approach && v.quality && v.shadow));
    assert.deepEqual(h.voices.map(v=>v.star),h.stars.length?h.stars:h.opposite.stars);
  }
}
assert.equal(recordEvent("2024-02-09","Thành tựu"," Mốc A ",birth,"2024-02-10").year,2023);
assert.equal(recordEvent("2024-02-10","Sự kiện lớn","Mốc B",birth,"2024-02-10").year,2024);
for (const invalid of ["1999-01-01","2024-02-30","2024-02-11"])
  assert.throws(()=>recordEvent(invalid,"Thành tựu","Mốc",birth,"2024-02-10"));
assert.throws(()=>recordEvent("2024-02-10","Thất bại","  ",birth,"2024-02-10"));
assert.equal(distanceKm(location,location),0);
assert.ok(Math.abs(distanceKm({lat:0,lon:179},{lat:0,lon:-179})-222)<=1);
for(const [label,birth,date] of [
  ["Bình","1970-03-01","2026-12-04"],["Cát","1970-03-01","2026-12-01"],
  ["Đại cát","1970-03-01","2026-12-02"],["Hạn","1970-03-01","2026-12-08"],
  ["Đại hạn","1993-03-23","2026-12-04"],["Hãm địa","1970-03-04","2026-12-05"],
  ["Đắc địa","1971-03-15","2026-12-11"],
]){
  const r=reading({...person,birth},date,location),outcome=wheelReading(r,date);
  assert.equal(outcome.label,label);
  assert.equal(wheelLabels[outcome.index],label);
  assert.deepEqual(wheelReading(r,date),outcome);
}
const viewingDay = "2026-12-06";
const lan = reading(person, viewingDay, location);
const minh = reading({name:"Minh",birth:"2000-03-21",time:"06:00"}, viewingDay, location);
assert.equal(lan.type, minh.type);
assert.equal(wheelReading(lan, viewingDay).label, wheelReading(minh, viewingDay).label);
const lanAdvice = dailyAdvice(lan, viewingDay), minhAdvice = dailyAdvice(minh, viewingDay);
for (const part of ["action", "method", "checkpoint"]) {
  for (let lang=0; lang<3; lang++) assert.notEqual(lanAdvice[part][lang], minhAdvice[part][lang]);
}
assert.notDeepEqual(lanAdvice.topics["Quan Lộc"].example, minhAdvice.topics["Quan Lộc"].example);
assert.deepEqual(lanAdvice, dailyAdvice(reading(person, viewingDay, location), viewingDay));
const nextDay = "2026-12-07";
assert.notDeepEqual(lanAdvice.action, dailyAdvice(reading(person, nextDay, location), nextDay).action);

// Exercise every house, including houses reading the star across the chart.
const housesSeen = new Set();
let sawBorrowedStar = false;
for (let hour=0; hour<24; hour+=2) {
  const profile = {...person, time:String(hour).padStart(2,"0")+":00"};
  for (let d=1; d<=12; d++) {
    const date = "2026-12-"+String(d).padStart(2,"0");
    const sample = reading(profile,date,location), advice = dailyAdvice(sample,date);
    housesSeen.add(advice.house.palace);
    for (const item of [advice, ...Object.values(advice.topics)]) {
      const i = sample.chart.chart.indexOf(item.house);
      const source = sample.chart.chart[(i+(item.borrowed?6:0))%12];
      assert.ok(source.stars.includes(item.star));
      sawBorrowedStar ||= item.borrowed;
    }
    for (const line of [advice.action, advice.method, advice.checkpoint, ...Object.values(advice.topics).map(t=>t.example)]) {
      assert.equal(line.length, 3);
      assert.ok(line.every(s=>s.trim().length>0));
    }
  }
}
assert.equal(housesSeen.size,12);
assert.ok(sawBorrowedStar);
console.log("Calendar, sky, 12 palaces, life periods, wheel outcomes, location distances and personal daily advice passed.");
