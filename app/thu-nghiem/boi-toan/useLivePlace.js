"use client";
import {useEffect,useState} from "react";

export default function useLivePlace(){
  const [enabled,setEnabled]=useState(false),[fix,setFix]=useState(null),[note,setNote]=useState("");
  useEffect(()=>{
    if(!enabled)return;
    let active=true,watch;
    const geo=navigator.geolocation;
    const failed=message=>{setNote(message);setEnabled(false);};
    if(!geo){failed("Thiết bị chưa hỗ trợ định vị. Bạn có thể chọn thành phố hoặc nhập tọa độ.");return;}
    try {
      watch=geo.watchPosition(pos=>{
        if(!active)return;
        const lat=Number(pos.coords.latitude.toFixed(3)),lon=Number(pos.coords.longitude.toFixed(3));
        setFix({lat,lon,source:"gps",zone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",label:"Vị trí thiết bị",accuracy:Math.round(pos.coords.accuracy),time:pos.timestamp});
        setNote("");
      },err=>{
        if(!active)return;
        if(err.code===1)failed("Thiết bị chưa cho phép định vị. Bạn vẫn có thể chọn vị trí bằng tay.");
        else setNote("Chưa nhận được vị trí mới. Đang chờ tín hiệu; bạn cũng có thể dừng và nhập vị trí bằng tay.");
      },{enableHighAccuracy:true,maximumAge:15000,timeout:20000});
    }catch{failed("Không thể bật định vị trong trình duyệt này.");}
    return ()=>{active=false;if(watch!=null)geo.clearWatch(watch);};
  },[enabled]);
  return {enabled,fix,note,start(){setFix(null);setNote("");setEnabled(true);},stop(){setEnabled(false);setNote("");}};
}
