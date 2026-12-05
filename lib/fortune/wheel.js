import {civilDay,lunarDate,mod} from "./sky.js";
import {branches} from "./reading.js";

export const wheelLabels=["Bình","Cát","Đại cát","Hạn","Đại hạn","Hãm địa","Đắc địa"];
const solarStrength=["hãm","hãm","vượng","miếu","vượng","vượng","miếu","đắc","bình","hãm","hãm","hãm"];
export function wheelReading(r,date){
  const chart=r.chart, dayBranch=mod(civilDay(date)+49,12);
  const offset=mod(dayBranch-chart.life,12);
  const age=lunarDate(date).year-chart.lunar.year+1;
  const solar=chart.chart.findIndex(c=>c.stars.includes("Thái Dương"));
  const strength=solarStrength[solar];
  const good=r.type==="cat";
  let index,reason,action;
  if(age>=chart.cycleNumber && (age-chart.cycleNumber)%10===0 && offset===0){
    index=4;reason="Bạn đang ở năm đầu một chặng mười năm. Chi của hôm nay cũng trùng với cung Mệnh.";action="Hãy nghĩ xem trong chặng mới mình muốn học tốt điều gì.";
  }else if(solar===dayBranch && (strength==="hãm"||strength==="đắc")){
    index=strength==="hãm"?5:6;
    reason="Ngày "+branches[dayBranch]+" gặp sao Thái Dương ở cung "+branches[solar]+". Trong bảng tử vi, sao ở đây thuộc thế "+strength+".";
    action=index===5?"Giống như đọc sách khi thiếu đèn: hãy đi chậm và hỏi lại điều chưa rõ.":"Giống như đọc sách ở chỗ đủ sáng: hãy dùng điểm mạnh để giúp mình và người khác.";
  }else if(good && [0,4,8].includes(offset)){
    index=2;reason="Hành của ngày hợp với hành năm sinh. Chi của ngày và cung Mệnh cũng thuộc cùng một nhóm.";action="Chọn một việc đã chuẩn bị kỹ và thử bắt đầu.";
  }else if(good){
    index=1;reason="Hành của ngày giống hoặc nuôi dưỡng hành năm sinh trong cách đọc ngũ hành.";action="Hôm nay hãy tiến thêm một bước nhỏ ở việc mình đang học.";
  }else if(r.type==="hung"){
    index=3;reason="Theo cách ghép ngũ hành, hành của ngày khắc hành năm sinh.";action="Dành thêm một phút kiểm tra việc quan trọng trước khi quyết định.";
  }else{
    index=0;reason="Ngày này không có dấu hiệu nổi bật trong các quy tắc của vòng quay.";action="Làm tốt một việc quen thuộc, rồi nghỉ ngơi đúng lúc.";
  }
  return {index,label:wheelLabels[index],reason,action,solarBranch:branches[solar],strength};
}
export function distanceKm(a,b){
  const rad=Math.PI/180;
  const h=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
  return Math.round(12742*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h)))));
}
