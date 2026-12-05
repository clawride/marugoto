import { lunarDate, mod } from "./sky.js";
import { palaces } from "./reading.js";
import { palaceNote, starThemes } from "./palaceText.js";

export function palaceReadings(chart) {
  return palaces.map((name,order)=>{
    const i=mod(chart.life+order,12);
    const cell=chart.chart[i], opposite=chart.chart[mod(i+6,12)];
    const partners=[chart.chart[mod(i+4,12)],chart.chart[mod(i+8,12)]];
    const note=palaceNote(name);
    const stars=cell.stars.length?cell.stars:opposite.stars;
    const voices=stars.map(star=>{
      const [style,quality,shadow]=starThemes[star];
      return {star,quality,shadow,approach:note.approaches[style]};
    });
    return {...cell,note,opposite,partners,voices};
  });
}

export function lifePeriods(chart, asOf) {
  const firstYear=chart.lunar.year, lastYear=lunarDate(asOf).year;
  const age=lastYear-firstYear+1;
  const periods=[];
  for(let start=1;start<=age;) {
    const pre=start<chart.cycleNumber;
    const turn=pre?null:Math.floor((start-chart.cycleNumber)/10);
    const end=Math.min(age,pre?chart.cycleNumber-1:start+9);
    periods.push({start,end,from:firstYear+start-1,to:firstYear+end-1,turn});
    start=end+1;
  }
  return periods;
}

export function housesForPeriod(chart,period,direction) {
  if(period.turn===null)return [];
  const directions=direction==="both"?[1,-1]:[direction==="forward"?1:-1];
  return [...new Set(directions.map(d=>chart.chart[mod(chart.life+d*period.turn,12)].palace))];
}

export function yearReading(chart,year) {
  return chart.chart[mod(year-4,12)];
}

export const eventTypes=["Thành tựu","Thăng trầm","Thất bại","Sự kiện lớn"];
export function recordEvent(date,type,text,birth,today) {
  const stamp=Date.parse(date+"T12:00:00Z");
  if(!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0,10)!==date || date<birth || date>today)
    throw Error("Chọn ngày nằm trong khoảng từ ngày sinh đến hôm nay.");
  if(!eventTypes.includes(type) || !text.trim())throw Error("Hãy ghi ngắn gọn điều thực sự đã xảy ra.");
  return {date,type,text:text.trim(),year:lunarDate(date).year};
}
