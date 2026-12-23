export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
export const inv=(a,b,x)=>clamp((x-a)/(b-a));
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}, out3=t=>1-Math.pow(1-clamp(t),3), in2=t=>{t=clamp(t);return t*t}, in3=t=>{t=clamp(t);return t*t*t};
export const io3=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
export const back=(t,s=1.9)=>{t=clamp(t);const u=t-1;return 1+(s+1)*u*u*u+s*u*u};
export const elastic=t=>{t=clamp(t);return t===0?0:t===1?1:Math.pow(2,-9*t)*Math.sin((t*7-.75)*TAU/3)+1};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// keyframes: kf(t,[[t0,v0],[t1,v1,ease],...]) ; values may be numbers or arrays
export const kf=(t,ks,e=smooth)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const a=ks[i-1],b=ks[i],u=(b[2]||e)(inv(a[0],b[0],t));return Array.isArray(a[1])?a[1].map((v,j)=>lerp(v,b[1][j],u)):lerp(a[1],b[1],u)}return ks[ks.length-1][1]};
export const noise1=(t,s=0)=>Math.sin(t*1.7+s*12.9)*.5+Math.sin(t*2.9+s*4.1)*.3+Math.sin(t*5.3+s*7.7)*.2;
// shadows and filters of a canvas ignore its transform: where one unit is k pixels wide their lengths are scaled here
export const sharp=(g,k)=>{const pr=CanvasRenderingContext2D.prototype,D=p=>Object.getOwnPropertyDescriptor(pr,p);for(const p of['shadowBlur','shadowOffsetX','shadowOffsetY']){const d=D(p);Object.defineProperty(g,p,{get(){return d.get.call(this)/k},set(v){d.set.call(this,v*k)}})}
  const f=D('filter'),by=q=>v=>String(v).replace(/([\d.]+)px/g,(_,a)=>a*q+'px');Object.defineProperty(g,'filter',{get(){return by(1/k)(f.get.call(this))},set(v){f.set.call(this,by(k)(v))}});return g};
