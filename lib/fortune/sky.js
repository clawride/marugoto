const RAD = Math.PI/180;
export const mod = (value,period) => ((value%period)+period)%period;
const sin = deg => Math.sin(deg*RAD);
const cos = deg => Math.cos(deg*RAD);
export const jdAt = ms => ms/86400000+2440587.5;
export const civilDay = iso => Math.floor(jdAt(Date.parse(iso+"T12:00:00Z")));
export function localDay(ms,zone) {
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(ms);
  const get = type => parts.find(p=>p.type===type).value;
  return [get("year"),get("month"),get("day")].join("-");
}
// Low-precision apparent position of the Sun, sufficient for the local compass.
export function sunAt(jd) {
  const days=jd-2451545;
  const anomaly=357.529+0.98560028*days;
  const longitude=mod(280.459+0.98564736*days+1.915*sin(anomaly)+0.020*sin(2*anomaly),360);
  const tilt=23.439-0.00000036*days;
  return {longitude,ra: Math.atan2(cos(tilt)*sin(longitude),cos(longitude))/RAD, dec:Math.asin(sin(tilt)*sin(longitude))/RAD};
}
const beacons = [
  ["Vega","Thiên Cầm",279.235,38.784],["Altair","Thiên Ưng",297.696,8.868],
  ["Deneb","Thiên Nga",310.358,45.280],["Sirius","Đại Khuyển",101.287,-16.716],
  ["Betelgeuse","Lạp Hộ",88.793,7.407],["Rigel","Lạp Hộ",78.634,-8.202],
  ["Antares","Thiên Yết",247.352,-26.432],["Canopus","Thuyền Để",95.988,-52.696],
  ["Capella","Ngự Phu",79.172,45.998],["Arcturus","Mục Phu",213.915,19.182],
  ["Polaris","Tiểu Hùng",37.955,89.264],["Achernar","Ba Giang",24.429,-57.237],
];
export function skyAt(ms,lat,lon) {
  const jd=jdAt(ms), sidereal=mod(280.46061837+360.98564736629*(jd-2451545)+lon,360);
  function horizon(ra,dec) {
    const h=sidereal-ra;
    const up=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(h);
    const east=-cos(dec)*sin(h), north=sin(dec)*cos(lat)-cos(dec)*sin(lat)*cos(h);
    return {alt:Math.asin(Math.max(-1,Math.min(1,up)))/RAD,az:mod(Math.atan2(east,north)/RAD,360)};
  }
  const sun=sunAt(jd), solar=horizon(sun.ra,sun.dec);
  return {sun:solar, phase:solar.alt>=0?"Ban ngày":solar.alt>=-6?"Chạng vạng":"Ban đêm",
    stars:beacons.map(([name,group,ra,dec])=>({name,group,...horizon(ra,dec)})).filter(s=>s.alt>=0).sort((a,b)=>b.alt-a.alt)};
}
export function direction(az) {return ["Bắc","Đông Bắc","Đông","Đông Nam","Nam","Tây Nam","Tây","Tây Bắc"][Math.round(az/45)%8];}
export function soundSpeed(temp) {return Number.isFinite(temp)?Math.sqrt(1.4*287.05*(temp+273.15)):null;}

// Mean phase and periodic corrections to the new moon (Meeus); local Vietnamese civil midnight is UTC+7.
const period=29.530588853;
function moonDay(k) {
  const t=k/1236.85,t2=t*t,t3=t2*t;
  const mean=2415020.75933+29.53058868*k+0.0001178*t2-0.000000155*t3+0.00033*sin(166.56+132.87*t-0.009173*t2);
  const m=359.2242+29.10535608*k-0.0000333*t2-0.00000347*t3;
  const p=306.0253+385.81691806*k+0.0107306*t2+0.00001236*t3;
  const f=21.2964+390.67050646*k-0.0016528*t2-0.00000239*t3;
  const correction=(0.1734-0.000393*t)*sin(m)+0.0021*sin(2*m)-0.4068*sin(p)+0.0161*sin(2*p)-0.0004*sin(3*p)
    +0.0104*sin(2*f)-0.0051*sin(m+p)-0.0074*sin(m-p)+0.0004*sin(2*f+m)-0.0004*sin(2*f-m)
    -0.0006*sin(2*f+p)+0.001*sin(2*f-p)+0.0005*sin(2*p+m);
  return Math.floor(mean+correction-(0.000265*t2+0.000262*t+0.000278)+0.5+7/24);
}
const sector = jdn => Math.floor(sunAt(jdn-0.5-7/24).longitude/30);
function monthEleven(year) {
  let k=Math.floor((civilDay(year+"-12-31")-2415021)/period);
  if (sector(moonDay(k))>=9) k--;
  return k;
}
export function lunarDate(iso) {
  const day=civilDay(iso),solarYear=Number(iso.slice(0,4));
  let k=Math.floor((day-2415020.75933)/period);
  while(moonDay(k)>day) k--;
  while(moonDay(k+1)<=day) k++;
  const winter=monthEleven(solarYear);
  const startYear=k<winter?solarYear-1:solarYear;
  const start=k<winter?monthEleven(startYear):winter, end=monthEleven(startYear+1);
  let leapAt=-1;
  if(end-start===13) for(let n=start+1;n<end;n++) {
    if(sector(moonDay(n))===sector(moonDay(n+1))){leapAt=n;break;}
  }
  const index=k-start-(leapAt>=0 && k>=leapAt?1:0);
  return {year:startYear+(index>=2?1:0),month:mod(10+index,12)+1,day:day-moonDay(k)+1,leap:k===leapAt};
}
