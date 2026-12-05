import { civilDay, lunarDate, mod } from "./sky.js";

export const branches="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
const stems="Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" ");
const stemElements="Mộc Mộc Hỏa Hỏa Thổ Thổ Kim Kim Thủy Thủy".split(" ");
const sounds="Kim Hỏa Mộc Thổ Kim Hỏa Thủy Thổ Kim Mộc Thủy Thổ Hỏa Mộc Thủy".split(" ");
const cycles={Thủy:2,Mộc:3,Kim:4,Thổ:5,Hỏa:6};
const stemBranch=n=>stems[mod(n,10)]+" "+branches[mod(n,12)];
const elementOf=n=>sounds[Math.floor(mod(n,60)/2)%15];
export const palaces=["Mệnh","Phụ Mẫu","Phúc Đức","Điền Trạch","Quan Lộc","Nô Bộc","Thiên Di","Tật Ách","Tài Bạch","Tử Tức","Phu Thê","Huynh Đệ"];
export function natal(iso,time) {
  const lunar=lunarDate(iso), hour=mod(Math.floor((Number(time.slice(0,2))+1)/2),12);
  const year=mod(lunar.year-4,60), day=mod(civilDay(iso)+49,60);
  const life=mod(2+lunar.month-1-hour,12);
  const palaceStem=mod((year%5)*2+2+mod(life-2,12),10);
  let pair=life;while(pair%10!==palaceStem)pair+=12;
  const cycle=elementOf(pair),n=cycles[cycle],padding=mod(-lunar.day,n);
  const emperor=mod(2+(lunar.day+padding)/n-1+(padding%2?-padding:padding),12), treasury=mod(4-emperor,12);
  const chart=branches.map((branch,i)=>({branch,palace:palaces[mod(i-life,12)],stars:[]}));
  for(const [base, offsets, names] of [[emperor,[0,-1,-3,-4,-5,-8],["Tử Vi","Thiên Cơ","Thái Dương","Vũ Khúc","Thiên Đồng","Liêm Trinh"]],
    [treasury,[0,1,2,3,4,5,6,10],["Thiên Phủ","Thái Âm","Tham Lang","Cự Môn","Thiên Tướng","Thiên Lương","Thất Sát","Phá Quân"]]]) {
    offsets.forEach((offset,i)=>chart[mod(base+offset,12)].stars.push(names[i]));
  }
  return {lunar,hour,year,day,life,chart,cycle,cycleNumber:n,element:elementOf(year),
    polarity:year%2?"Âm":"Dương",yearLabel:stemBranch(year),dayLabel:stemBranch(day),hourLabel:branches[hour]};
}
const trigrams=["Càn","Đoài","Ly","Chấn","Tốn","Khảm","Cấn","Khôn"];
const masks=[7,3,5,1,6,2,4,0];
const hexNames=[
  "Thuần Càn|Lý|Đồng Nhân|Vô Vọng|Cấu|Tụng|Độn|Bĩ",
  "Quải|Thuần Đoài|Cách|Tùy|Đại Quá|Khốn|Hàm|Tụy",
  "Đại Hữu|Khuê|Thuần Ly|Phệ Hạp|Đỉnh|Vị Tế|Lữ|Tấn",
  "Đại Tráng|Quy Muội|Phong|Thuần Chấn|Hằng|Giải|Tiểu Quá|Dự",
  "Tiểu Súc|Trung Phu|Gia Nhân|Ích|Thuần Tốn|Hoán|Tiệm|Quán",
  "Nhu|Tiết|Ký Tế|Truân|Tỉnh|Thuần Khảm|Kiển|Tỷ",
  "Đại Súc|Tổn|Bí|Di|Cổ|Mông|Thuần Cấn|Bác",
  "Thái|Lâm|Minh Di|Phục|Thăng|Sư|Khiêm|Thuần Khôn",
].map(s=>s.split("|"));
export function reading(person,date,place) {
  const chart=natal(person.birth,person.time);
  const active=mod(civilDay(date)+49,60),todayElement=stemElements[active%10];
  const age=Number(date.slice(0,4))-Number(person.birth.slice(0,4))-(date.slice(5)<person.birth.slice(5)?1:0);
  const letters=Array.from(person.name.normalize("NFC").trim().toLocaleLowerCase("vi"));
  const nameSum=letters.reduce((s,c)=>s+c.codePointAt(0),0);
  const upper=mod(nameSum+chart.lunar.month+chart.hour+civilDay(date),8);
  const lower=mod(chart.lunar.day+age+Math.round(place.lat)+Math.round(place.lon)+active,8);
  const elements=["Mộc","Hỏa","Thổ","Kim","Thủy"];
  const relation=mod(elements.indexOf(chart.element)-elements.indexOf(todayElement),5);
  const type=relation<=1?"cat":relation===2?"hung":"binh";
  const bits=masks[upper]*8+masks[lower];
  return {chart,age,birthDayElement:stemElements[chart.day%10],todayElement,todayLabel:stemBranch(active),type,upper:trigrams[upper],lower:trigrams[lower],
    hex:hexNames[upper][lower],lines:Array.from({length:6},(_,i)=>!!(bits&(1<<(5-i))))};
}
