export const inkChoices = { auto:"Tự động", blue:"Xanh dương", green:"Xanh lá", red:"Đỏ", purple:"Tím" };
export const isCustomInk = value => /^#[0-9a-f]{6}$/i.test(value);

const channels = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function luminance(rgb) {
  const [r,g,b] = rgb.map(n=>{
    const x=n/255;
    return x<=0.04045 ? x/12.92 : ((x+0.055)/1.055)**2.4;
  });
  return 0.2126*r+0.7152*g+0.0722*b;
}
// Keep the chosen hue and only adjust its shade if it would disappear into the paper.
export function customInkStyle(hex) {
  const rgb=channels(hex);
  function shade(background, target) {
    const paper=luminance(channels(background));
    for(let step=0;step<=20;step++) {
      const mix=rgb.map(n=>Math.round(n+(target-n)*step/20));
      const ink=luminance(mix);
      if((Math.max(ink,paper)+0.05)/(Math.min(ink,paper)+0.05)>=4.5)
        return "#"+mix.map(n=>n.toString(16).padStart(2,"0")).join("");
    }
    return target===0?"#000000":"#ffffff";
  }
  return {"--kw-picked-light":shade("#ffffff",0),"--kw-picked-dark":shade("#141922",255)};
}
