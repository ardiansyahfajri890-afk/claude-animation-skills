// 2D cut-out people, painted with canvas and stood up in the 3D world. Units: px, origin = feet, y up is negative.
import {clamp,lerp,TAU,rng} from './util.js';
export const CW=1536,CH=1536,PXM=590;               // card canvas and px per metre
const INK='#1c1413',LIMB='#2b1f1d';
const st=(g,w,c=INK)=>{g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.stroke()};
const ell=(g,x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU)};
const poly=(g,p,close)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));close&&g.closePath()};
function limb(g,x0,y0,x1,y1,len,bend,w=25,c=LIMB){
  let dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1;const h=Math.sqrt(Math.max(0,len*len/4-d*d/4))*bend;
  const mx=(x0+x1)/2-dy/d*h*1.35,my=(y0+y1)/2+dx/d*h*1.35;
  g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(mx,my,x1,y1);st(g,w,c)}
const torsoPath=(g,w,h)=>{g.beginPath();g.moveTo(-w*.30,-h);g.bezierCurveTo(-w*.46,-h*.94,-w*.50,-h*.5,-w*.52,-h*.3);g.bezierCurveTo(-w*.55,h*.02,-w*.3,h*.03,0,h*.03);g.bezierCurveTo(w*.3,h*.03,w*.55,h*.02,w*.52,-h*.3);g.bezierCurveTo(w*.50,-h*.5,w*.46,-h*.94,w*.30,-h);g.closePath()};
const headPath=(g,r,seed)=>{g.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,k=r*(1+.022*Math.sin(2*a+seed)+.012*Math.sin(3*a+seed*2.3));const x=Math.cos(a)*k*1.03,y=Math.sin(a)*k*.98;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
const shade=(g,x0,y0,x1,y1,c='rgba(40,20,70,.28)')=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'rgba(255,255,255,.12)');q.addColorStop(.45,'rgba(0,0,0,0)');q.addColorStop(1,c);g.fillStyle=q;g.fillRect(-500,-900,1000,1200)};
// ---------- faces ----------
const eye=(g,x,y,e,k)=>{ // e: dot wide shut happy squint spiral star half
  g.fillStyle=INK;
  if(e==='dot'){ell(g,x+k.lx*12,y+k.ly*10,19,29*(1-k.blink*.93));g.fill();if(k.blink<.4){g.fillStyle='#fff';ell(g,x+k.lx*12+6,y+k.ly*10-11,6,8);g.fill()}}
  else if(e==='wide'){ell(g,x,y,46,50);g.fillStyle='#fff';g.fill();st(g,12);g.fillStyle=INK;ell(g,x+k.lx*16,y+k.ly*14,13,15);g.fill()}
  else if(e==='shut'){g.beginPath();g.moveTo(x-30,y);g.lineTo(x+30,y);st(g,13)}
  else if(e==='happy'){g.beginPath();g.moveTo(x-32,y+12);g.quadraticCurveTo(x,y-34,x+32,y+12);st(g,14)}
  else if(e==='sleep'){g.beginPath();g.moveTo(x-34,y-4);g.quadraticCurveTo(x,y+30,x+34,y-4);st(g,14)}
  else if(e==='squint'){const s=x<0?1:-1;poly(g,[[x-26*s,y-24],[x+20*s,y],[x-26*s,y+24]]);st(g,14)}
  else if(e==='half'){ell(g,x+k.lx*12,y+4,20,20);g.fill();g.beginPath();g.moveTo(x-34,y-10);g.lineTo(x+34,y-10);st(g,13)}
  else if(e==='spiral'){g.beginPath();for(let i=0;i<50;i++){const a=i*.36+(k.spin||0),r=4+i*.86;const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;i?g.lineTo(X,Y):g.moveTo(X,Y)}st(g,9)}
  else if(e==='star'){g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,r=i%2?21:48;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fillStyle='#ffc21f';g.fill();st(g,10)}};
const mouth=(g,m,y,t=0)=>{
  if(m==='smile'){g.beginPath();g.moveTo(-58,y-6);g.quadraticCurveTo(0,y+44,58,y-6);st(g,14)}
  else if(m==='flat'){g.beginPath();g.moveTo(-38,y+6);g.lineTo(38,y+6);st(g,14)}
  else if(m==='frown'){g.beginPath();g.moveTo(-50,y+28);g.quadraticCurveTo(0,y-22,50,y+28);st(g,14)}
  else if(m==='wavy'){g.beginPath();for(let i=0;i<=40;i++){const x=-60+i*3;g.lineTo(x,y+12+Math.sin(i*.62+t*20)*11)}st(g,13)}
  else if(m==='o'){ell(g,0,y+24,30,40);g.fillStyle='#4a1214';g.fill();st(g,13)}
  else if(m==='scream'){g.beginPath();g.moveTo(-60,y-4);g.quadraticCurveTo(0,y-34,60,y-4);g.quadraticCurveTo(66,y+96,0,y+100);g.quadraticCurveTo(-66,y+96,-60,y-4);g.fillStyle='#4a1214';g.fill();g.save();g.clip();g.fillStyle='#e8606a';ell(g,0,y+92,44,34);g.fill();g.restore();st(g,14)}
  else{ // grin / teeth
    const w=m==='grin'?92:70,d=m==='grin'?72:44,up=m==='grin'?-8:4;g.beginPath();g.moveTo(-w,y+up);
    if(m==='grin'){g.quadraticCurveTo(0,y+18,w,y+up);g.quadraticCurveTo(w*.7,y+d+14,0,y+d+14);g.quadraticCurveTo(-w*.7,y+d+14,-w,y+up)}
    else{g.lineTo(w,y+up);g.quadraticCurveTo(w+12,y+up+d/2,w,y+up+d);g.lineTo(-w,y+up+d);g.quadraticCurveTo(-w-12,y+up+d/2,-w,y+up)}
    g.closePath();g.fillStyle='#fff';g.fill();g.save();g.clip();if(m==='grin'){g.fillStyle='#5a1518';g.fillRect(-120,y+36,240,80);g.fillStyle='#e8606a';ell(g,0,y+88,46,26);g.fill()}
    g.beginPath();for(let x=-w+30;x<w;x+=31){g.moveTo(x,y-20);g.lineTo(x,y+(m==='grin'?36:80))}if(m!=='grin'){g.moveTo(-w,y+up+d/2);g.lineTo(w,y+up+d/2)}else{g.moveTo(-w,y+36);g.lineTo(w,y+36)}st(g,7);g.restore();
    g.beginPath();g.moveTo(-w,y+up);if(m==='grin'){g.quadraticCurveTo(0,y+18,w,y+up);g.quadraticCurveTo(w*.7,y+d+14,0,y+d+14);g.quadraticCurveTo(-w*.7,y+d+14,-w,y+up)}else{g.lineTo(w,y+up);g.quadraticCurveTo(w+12,y+up+d/2,w,y+up+d);g.lineTo(-w,y+up+d);g.quadraticCurveTo(-w-12,y+up+d/2,-w,y+up)}st(g,14)}};
const FACES={ // eye, mouth, brow [inner dy, outer dy]
  happy:['dot','grin',[-6,6]],smile:['dot','smile',[-4,4]],proud:['happy','grin',[-14,2]],smug:['half','smile',[14,-10]],worry:['dot','wavy',[-24,14]],shock:['wide','o',[-34,-16]],
  scream:['wide','scream',[-34,-10]],strain:['squint','teeth',[20,-8]],flat:['shut','flat',[0,0]],think:['half','flat',[10,-14]],relief:['happy','smile',[-16,8]],dazed:['spiral','wavy',null],joy:['star','grin',null],calm:['dot','smile',null],dead:['dot','flat',null],sleep:['sleep','o',[0,8]],angry:['dot','teeth',[22,-14]],sad:['dot','frown',[-26,10]]};
// ---------- stencil face (Jokowi): traced from the picture the user supplied, 480x480 px. P.smile 0..1, P.talk 0..1, P.blink, P.wide ----------
const JF=(()=>{const RAW={Rn:[310,48,329,48,356,55,372,55,384,51,394,51,405,56,409,62,413,80,415,107,408,105,394,93,368,78,348,72,337,73,315,84,306,92,302,93,301,96,296,95,296,116,293,114,290,115,295,151,303,176,331,240,320,235,320,233,304,221,295,210,268,160,252,116,252,96,264,77,280,66,280,64,292,58,296,53],Lb:[128,52,158,54,176,62,176,64,186,69,202,83,203,88,200,105,168,105,177,104,177,102,173,96,163,88,147,82,125,80,100,83,91,86,87,91,87,107,75,113,67,112,67,110,62,107,59,88,59,73,64,65,70,61,85,57],Le:[128,102,200,104,200,108,196,123,192,127,179,128,172,125,165,125,152,138,136,136,128,127,120,127,107,131,98,142,89,145,82,141,87,120,104,108],Re:[296,95,320,100,371,102,394,113,400,118,407,128,409,135,370,123,366,123,363,128,356,133,343,135,334,131,326,120,304,122,296,118],Ns:[300,249,320,251,330,256,333,260,336,260,348,275,348,280,344,282,320,282,278,272,248,270,237,270,235,273,229,275,226,269,226,260,233,256],Mo:[256,322,268,322,282,328,293,328,315,322,331,323,344,332,350,339,377,355,379,364,376,373,374,373,371,381,365,386,360,394,350,402,341,406,330,408,304,407,272,400,263,394,264,388,325,393,336,388,347,373,335,365,312,360,272,361,208,372,201,352,201,342,207,339,225,340,231,338]};const sub=a=>a.flatMap((p,i)=>{const q=a[(i+1)%a.length];return[[.75*p[0]+.25*q[0],.75*p[1]+.25*q[1]],[.25*p[0]+.75*q[0],.25*p[1]+.75*q[1]]]});const R={};for(const k in RAW){let a=[];for(let i=0;i<RAW[k].length;i+=2)a.push([RAW[k][i],RAW[k][i+1]]);R[k]=sub(sub(a))}return R})();
const stencil=(g,P)=>{const s=.76,sm=t=>{t=clamp(t);return t*t*(3-2*t)},sl=P.smile??.35,tk=P.talk||0,bk=P.blink||0,br=P.wide?-9:0;g.save();g.translate((P.turn||0)*30-4,-84);g.scale(s,s);g.translate(-240,-47);
  const draw=(a,f)=>{g.beginPath();a.forEach((q,i)=>{const[x,y]=f?f(q[0],q[1]):q;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fillStyle='#120d10';g.fill()};
  const ey=top=>(x,y)=>[x+(P.lx||0)*9,top+(y-top)*(1-.82*bk)*(P.wide?1.35:1)];
  draw(JF.Lb,(x,y)=>[x,y+br]);draw(JF.Rn,(x,y)=>[x,y+br*(1-sm((y-105)/80))]);draw(JF.Le,ey(104));draw(JF.Re,ey(100));draw(JF.Ns);
  const m=(x,y)=>{const a=(x-290)/89;return[x,y-20*sl*a*a+tk*34*(sm((y-362)/30)-.4)]};
  if(tk>.05){g.beginPath();[[222,360],[260,354],[310,352],[345,362],[350,380],[320,398],[270,396],[236,384]].forEach((q,i)=>{const[x,y]=m(...q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fillStyle='#5a1518';g.fill()}
  draw(JF.Mo,m);g.restore()};
const face=(g,P,brow=true)=>{const o=P.fit,r=238;if(o.stencil)return stencil(g,P);const f=FACES[P.face]||FACES.smile,k={lx:P.lx||0,ly:P.ly||0,blink:P.blink||0,spin:P.spin||0},fx=(P.turn||0)*46;g.save();g.translate(fx,0);
  const gap=f[0]==='wide'||f[0]==='star'||f[0]==='spiral'?66:62;eye(g,-gap,6,f[0],k);eye(g,gap,6,f[0],k);
  if(brow&&f[2]){for(const s of[-1,1]){g.beginPath();const by=f[0]==='wide'?-72:-56;g.moveTo(s*(gap-30),by+f[2][0]);g.quadraticCurveTo(s*gap,by-20+(f[2][0]+f[2][1])/2,s*(gap+38),by+f[2][1]);st(g,17)}}
  mouth(g,P.mouth||f[1],brow?112:92,P.t||0);
  if(o.beard){g.save();g.beginPath();g.moveTo(-r*.98,r*.1);g.bezierCurveTo(-r*.8,r*1.0,-r*.4,r*1.3,0,r*1.34);g.bezierCurveTo(r*.4,r*1.3,r*.8,r*1.0,r*.98,r*.1);g.bezierCurveTo(r*.6,r*.42,r*.45,r*.26,0,r*.27);g.bezierCurveTo(-r*.45,r*.26,-r*.6,r*.42,-r*.98,r*.1);g.closePath();g.fillStyle=o.beard;g.fill();st(g,16);g.restore();mouth(g,P.mouth||f[1],112,P.t||0)}
  if(o.glasses)for(const s of[-1,1]){ell(g,s*66,6,54,50);g.fillStyle='rgba(190,230,255,.28)';g.fill();st(g,12);g.beginPath();g.moveTo(s*120,0);g.lineTo(s*200,-18);s<0&&(g.moveTo(-14,0),g.lineTo(14,0));st(g,11)}
  if(P.stache){const y=88;g.fillStyle=INK;g.beginPath();g.moveTo(0,y-14);g.bezierCurveTo(26,y-36,64,y-22,96,y-22);g.bezierCurveTo(80,y+16,26,y+14,0,y-2);g.bezierCurveTo(-26,y+14,-80,y+16,-96,y-22);g.bezierCurveTo(-64,y-22,-26,y-36,0,y-14);g.fill()}
  if(P.sweat){const q=P.sweat;g.save();g.translate(178,-40+q*46);g.beginPath();g.moveTo(0,-44);g.bezierCurveTo(34,4,28,34,0,34);g.bezierCurveTo(-28,34,-34,4,0,-44);g.fillStyle='#7fd0ff';g.fill();st(g,9);g.fillStyle='#fff';ell(g,-8,10,6,10,.4);g.fill();g.restore()}
  g.restore()};
// ---------- outfits ----------
const batik=(g,w,h,a,b)=>{g.fillStyle=a;g.fillRect(-w,-h,2*w,2*h);g.fillStyle=b;for(let y=-h,j=0;y<h;y+=38,j++)for(let x=-w+(j%2)*22;x<w;x+=44){for(let k=0;k<4;k++){ell(g,x+Math.cos(k*TAU/4+.78)*9,y+Math.sin(k*TAU/4+.78)*9,8,4,k*TAU/4+.78);g.fill()}}};
function headgear(g,P,r){const o=P.fit;
  if(o.hat==='udeng'){ // batik head wrap
    g.fillStyle=INK;for(const s of[-1,1]){ell(g,s*(r*.97),-r*.16,26,58,s*-.12);g.fill()}
    g.save();g.translate(r*.86,-r*.5);g.rotate(.15+(P.flap||0));for(const k of[-.5,.35]){g.save();g.rotate(k);g.beginPath();g.moveTo(0,-22);g.quadraticCurveTo(90,-46,150,-14);g.quadraticCurveTo(96,10,0,24);g.closePath();g.fillStyle='#8f2f22';g.fill();st(g,17);g.restore()}g.restore();
    const cap=()=>{g.beginPath();g.moveTo(-r*1.05,-r*.2);g.bezierCurveTo(-r*1.12,-r*.95,-r*.6,-r*1.2,-r*.12,-r*1.2);g.lineTo(r*.02,-r*1.44);g.lineTo(r*.2,-r*1.19);g.bezierCurveTo(r*.7,-r*1.16,r*1.12,-r*.9,r*1.05,-r*.2);g.quadraticCurveTo(0,-r*.68,-r*1.05,-r*.2);g.closePath()};
    cap();g.save();g.clip();batik(g,320,420,'#a33a26','#e9b44c');const q=g.createLinearGradient(-r,-r,r,0);q.addColorStop(0,'rgba(255,220,150,.22)');q.addColorStop(1,'rgba(30,0,30,.42)');g.fillStyle=q;g.fillRect(-400,-450,800,800);
    g.beginPath();g.moveTo(-r*1.05,-r*.3);g.quadraticCurveTo(0,-r*.78,r*1.05,-r*.3);st(g,20,'#f0c257');g.restore();cap();st(g,20);
    g.beginPath();g.moveTo(-r*.5,-r*.72);g.quadraticCurveTo(-r*.2,-r*.96,r*.02,-r*1.36);st(g,9)}
  else if(o.hat==='peci'){g.beginPath();g.moveTo(-r*.93,-r*.34);g.lineTo(-r*.78,-r*1.2);g.quadraticCurveTo(0,-r*1.36,r*.78,-r*1.2);g.lineTo(r*.93,-r*.34);g.quadraticCurveTo(0,-r*.72,-r*.93,-r*.34);g.fillStyle='#26232c';g.fill();st(g,18)}
  else if(o.hat==='cap'){g.beginPath();g.moveTo(-r*1.0,-r*.3);g.bezierCurveTo(-r*1.0,-r*1.35,r*1.0,-r*1.35,r*1.0,-r*.3);g.quadraticCurveTo(0,-r*.7,-r*1.0,-r*.3);g.fillStyle=o.hatc;g.fill();st(g,18);g.beginPath();g.moveTo(-r*.3,-r*.55);g.quadraticCurveTo(-r*1.3,-r*.55,-r*1.42,-r*.2);g.quadraticCurveTo(-r*.8,-r*.3,-r*.2,-r*.46);g.closePath();g.fillStyle=o.hatc;g.fill();st(g,18)}
  else if(o.hat==='caping'){g.beginPath();g.moveTo(-r*1.62,-r*.3);g.quadraticCurveTo(-r*.5,-r*.95,0,-r*1.62);g.quadraticCurveTo(r*.5,-r*.95,r*1.62,-r*.3);g.quadraticCurveTo(0,-r*.62,-r*1.62,-r*.3);g.closePath();g.fillStyle=o.hatc||'#e8c37a';g.fill();g.save();g.clip();g.strokeStyle='rgba(120,70,20,.45)';g.lineWidth=6;for(let i=-5;i<=5;i++){g.beginPath();g.moveTo(0,-r*1.62);g.lineTo(i*r*.36,0);g.stroke()}for(const k of[.6,.9,1.2]){g.beginPath();g.moveTo(-r*1.7,-r*(1.35-k));g.quadraticCurveTo(0,-r*(1.95-k),r*1.7,-r*(1.35-k));g.stroke()}g.restore();g.beginPath();g.moveTo(-r*1.62,-r*.3);g.quadraticCurveTo(-r*.5,-r*.95,0,-r*1.62);g.quadraticCurveTo(r*.5,-r*.95,r*1.62,-r*.3);g.quadraticCurveTo(0,-r*.62,-r*1.62,-r*.3);g.closePath();st(g,20)}
  else if(o.hat==='helm'){g.beginPath();g.moveTo(-r*1.02,-r*.34);g.bezierCurveTo(-r*1.05,-r*1.42,r*1.05,-r*1.42,r*1.02,-r*.34);g.quadraticCurveTo(0,-r*.7,-r*1.02,-r*.34);g.fillStyle=o.hatc||'#ffc21f';g.fill();st(g,18);g.beginPath();g.moveTo(-r*1.2,-r*.26);g.quadraticCurveTo(0,-r*.78,r*1.2,-r*.26);st(g,44);g.beginPath();g.moveTo(-r*1.2,-r*.26);g.quadraticCurveTo(0,-r*.78,r*1.2,-r*.26);st(g,20,o.hatc||'#ffc21f');g.beginPath();g.moveTo(0,-r*1.12);g.lineTo(0,-r*.6);st(g,30,'rgba(255,255,255,.55)')}
  else if(o.hat==='mahkota'){g.beginPath();g.moveTo(-r*.92,-r*.36);g.lineTo(-r*1.02,-r*1.25);g.lineTo(-r*.5,-r*.92);g.lineTo(0,-r*1.5);g.lineTo(r*.5,-r*.92);g.lineTo(r*1.02,-r*1.25);g.lineTo(r*.92,-r*.36);g.quadraticCurveTo(0,-r*.72,-r*.92,-r*.36);g.closePath();g.fillStyle=o.hatc||'#ffc93a';g.fill();st(g,20);for(const[x,y,c]of[[0,-r*.82,'#e5303a'],[-r*.55,-r*.68,'#2f7fe0'],[r*.55,-r*.68,'#37a372']]){ell(g,x,y,24,28);g.fillStyle=c;g.fill();st(g,10)}}
  else if(o.hat==='panjang'){g.beginPath();g.moveTo(-r*1.06,-r*.02);g.bezierCurveTo(-r*1.2,-r*1.28,r*1.2,-r*1.28,r*1.06,-r*.02);g.bezierCurveTo(r*.86,-r*.5,r*.45,-r*.66,r*.05,-r*.72);g.bezierCurveTo(-r*.4,-r*.62,-r*.85,-r*.46,-r*1.06,-r*.02);g.closePath();g.fillStyle=o.hatc||'#2a201d';g.fill();st(g,16)}
  else if(o.hat==='sanggul'){ell(g,0,-r*1.18,r*.42,r*.34);g.fillStyle=o.hatc||'#2a201d';g.fill();st(g,18);headgear(g,{...P,fit:{...o,hat:'hair'}},r)}
  else if(typeof o.hat==='function')o.hat(g,P,r);
  else if(o.hat==='hair'){g.beginPath();g.moveTo(-r*1.06,-r*.02);g.bezierCurveTo(-r*1.2,-r*1.25,r*1.2,-r*1.25,r*1.06,-r*.02);g.bezierCurveTo(r*.9,-r*.6,r*.3,-r*.62,-r*.1,-r*.6);g.bezierCurveTo(-r*.5,-r*.55,-r*.85,-r*.5,-r*1.06,-r*.02);g.closePath();g.fillStyle=o.hatc||'#2a201d';g.fill();st(g,16)}}
const hijabBack=(g,o,r)=>{g.beginPath();g.moveTo(0,-r*1.26);g.bezierCurveTo(r*1.5,-r*1.26,r*1.4,r*.5,r*1.02,r*1.62);g.quadraticCurveTo(0,r*1.95,-r*1.02,r*1.62);g.bezierCurveTo(-r*1.4,r*.5,-r*1.5,-r*1.26,0,-r*1.26);g.fillStyle=o.hatc;g.fill();st(g,18)};
function torso(g,P,w,h){const o=P.fit;torsoPath(g,w,h);g.save();g.clip();
  if(o.kind==='stripe'){g.fillStyle='#fff6ea';g.fillRect(-300,-700,600,900);g.fillStyle='#d3232b';for(let y=-h;y<40;y+=62){g.beginPath();g.moveTo(-300,y+8);g.quadraticCurveTo(0,y+26,300,y+8);g.lineTo(300,y+38);g.quadraticCurveTo(0,y+58,-300,y+38);g.fill()}
    if(P.rear){g.fillStyle='#2b2933';g.fillRect(-300,-h*1.1,600,h*.92)}
    // black open vest, sarong
    for(const s of[-1,1]){g.beginPath();g.moveTo(s*w*.16,-h*1.05);g.quadraticCurveTo(s*w*.30,-h*.6,s*w*.24,-h*.2);g.lineTo(s*w*.8,-h*.18);g.lineTo(s*w*.8,-h*1.1);g.closePath();g.fillStyle='#2b2933';g.fill();st(g,12);g.fillStyle='#f0c257';for(const y of[-h*.62,-h*.42]){ell(g,s*w*.34,y,9,9);g.fill()}}
    g.save();g.beginPath();g.rect(-300,-h*.23,600,400);g.clip();g.fillStyle='#1f7a6d';g.fillRect(-300,-h*.23,600,400);g.lineWidth=9;for(let x=-280;x<300;x+=46){g.strokeStyle='#f4d58a';g.beginPath();g.moveTo(x,-200);g.lineTo(x,100);g.stroke()}g.strokeStyle='#0e4a44';g.lineWidth=14;for(let y=-60;y<60;y+=44){g.beginPath();g.moveTo(-300,y);g.lineTo(300,y);g.stroke()}g.restore();
    g.beginPath();g.moveTo(-300,-h*.24);g.quadraticCurveTo(0,-h*.2,300,-h*.24);st(g,20,'#6b3b1d');g.beginPath();g.moveTo(-300,-h*.24-12);g.quadraticCurveTo(0,-h*.2-12,300,-h*.24-12);st(g,7)}
  else if(o.kind==='dummy'){g.fillStyle='#f6b91f';g.fillRect(-300,-700,600,900);g.fillStyle='#e09a10';g.fillRect(-300,-h*.16,600,300);g.beginPath();g.moveTo(-300,-h*.17);g.lineTo(300,-h*.17);st(g,12);target(g,0,-h*.55,66);if(o.bandage){g.save();g.translate(0,-h*.28);g.rotate(-.18);g.fillStyle='#fdf6ea';g.fillRect(-300,-24,600,48);g.beginPath();g.moveTo(-300,-24);g.lineTo(300,-24);g.moveTo(-300,24);g.lineTo(300,24);st(g,9);g.restore()}}
  else{g.fillStyle=o.shirt;g.fillRect(-300,-700,600,900);if(o.pat==='batik'){batik(g,300,700,o.shirt,o.shirt2)}else if(o.pat==='stripe'){g.fillStyle=o.shirt2;for(let y=-h;y<20;y+=70)g.fillRect(-300,y,600,32)}
    else if(o.pat==='kerah'){g.beginPath();g.moveTo(-70,-h*1.06);g.lineTo(0,-h*.8);g.lineTo(70,-h*1.06);g.closePath();g.fillStyle=o.shirt2;g.fill();st(g,11);g.beginPath();g.moveTo(0,-h*.8);g.lineTo(0,-h*.2);st(g,8);g.fillStyle=INK;for(const y of[.66,.5,.34]){ell(g,0,-h*y,8,8);g.fill()}}
    else if(o.pat==='jas'){g.beginPath();g.moveTo(-64,-h*1.06);g.lineTo(0,-h*.5);g.lineTo(64,-h*1.06);g.closePath();g.fillStyle='#fff';g.fill();st(g,11);g.beginPath();g.moveTo(-16,-h*.95);g.lineTo(16,-h*.95);g.lineTo(22,-h*.62);g.lineTo(0,-h*.54);g.lineTo(-22,-h*.62);g.closePath();g.fillStyle=o.shirt2;g.fill();st(g,8);g.beginPath();g.moveTo(0,-h*.5);g.lineTo(0,-h*.2);st(g,9)}
    else if(o.pat==='celemek'){g.beginPath();g.roundRect(-92,-h*.8,184,h*.95,18);g.fillStyle=o.shirt2;g.fill();st(g,12);g.beginPath();g.moveTo(-80,-h*.8);g.lineTo(-60,-h*1.05);g.moveTo(80,-h*.8);g.lineTo(60,-h*1.05);st(g,12)}
    if(typeof o.draw==='function')o.draw(g,P,w,h)
    if(!o.gamis){g.fillStyle=o.pants||'#39435e';g.fillRect(-300,-h*.2,600,300);g.beginPath();g.moveTo(-300,-h*.2);g.lineTo(300,-h*.2);st(g,12)}}
  shade(g,-w*.5,-h,w*.62,0);g.restore();torsoPath(g,w,h);st(g,21)}
const target=(g,x,y,r)=>{g.save();g.translate(x,y);ell(g,0,0,r,r);g.fillStyle='#fff8e6';g.fill();g.fillStyle=INK;for(const a of[0,Math.PI]){g.beginPath();g.moveTo(0,0);g.arc(0,0,r,a,a+Math.PI/2);g.closePath();g.fill()}ell(g,0,0,r,r);st(g,12);g.restore()};
// ---------- hand props ----------
export const PROPS={
  hammer(g){g.beginPath();g.moveTo(0,90);g.lineTo(0,-330);st(g,42);g.beginPath();g.moveTo(0,90);g.lineTo(0,-330);st(g,22,'#d99a4e');g.beginPath();g.roundRect(-92,-404,184,100,16);const q=g.createLinearGradient(0,-404,0,-304);q.addColorStop(0,'#d7dde6');q.addColorStop(1,'#77808f');g.fillStyle=q;g.fill();st(g,18);g.beginPath();g.moveTo(-50,-400);g.lineTo(-50,-308);g.moveTo(50,-400);g.lineTo(50,-308);st(g,9)},
  thumb(g){g.beginPath();g.moveTo(0,-8);g.lineTo(4,-52);st(g,26,LIMB)},
  kelapa(g){ell(g,0,-40,86,96);g.fillStyle='#8aa83e';g.fill();g.fillStyle='rgba(255,255,255,.28)';ell(g,-28,-78,18,30,.5);g.fill();ell(g,0,-40,86,96);st(g,18);g.beginPath();g.moveTo(-24,-128);g.quadraticCurveTo(0,-104,24,-128);st(g,14)},
  phone(g){g.beginPath();g.roundRect(-34,-104,68,124,12);g.fillStyle='#2b2933';g.fill();st(g,12);g.fillStyle='#8fe0ff';g.fillRect(-24,-90,48,88)},
  uang(g){for(const a of[-.35,0,.35]){g.save();g.rotate(a);g.beginPath();g.roundRect(-38,-150,76,140,8);g.fillStyle='#e5545a';g.fill();st(g,10);ell(g,0,-80,18,22);g.fillStyle='#ffe3d6';g.fill();g.restore()}},
  buku(g,c){g.beginPath();g.roundRect(-66,-140,132,160,8);g.fillStyle=c||'#2f7fe0';g.fill();st(g,14);g.fillStyle='#fff6e2';g.fillRect(-40,-112,80,34)},
  tongkat(g){g.beginPath();g.moveTo(0,300);g.lineTo(0,-120);st(g,32);g.beginPath();g.moveTo(0,300);g.lineTo(0,-120);st(g,14,'#a86f3e')},
  mik(g){g.beginPath();g.moveTo(0,40);g.lineTo(0,-60);st(g,30);ell(g,0,-92,36,40);g.fillStyle='#8b93a3';g.fill();st(g,13)},
  cangkul(g){g.beginPath();g.moveTo(0,150);g.lineTo(0,-320);st(g,40);g.beginPath();g.moveTo(0,150);g.lineTo(0,-320);st(g,20,'#b77b42');g.beginPath();g.moveTo(-18,-330);g.lineTo(150,-300);g.lineTo(130,-200);g.lineTo(-10,-290);g.closePath();g.fillStyle='#8b93a3';g.fill();st(g,15)},
  papan(g,t){g.beginPath();g.moveTo(0,60);g.lineTo(0,-140);st(g,28);g.beginPath();g.roundRect(-190,-330,380,200,14);g.fillStyle='#fff6e2';g.fill();st(g,18);g.fillStyle=INK;let fs=92;g.textAlign='center';g.textBaseline='middle';do g.font=(fs-=4)+'px ArchivoBlack';while(g.measureText(t||'').width>330);g.fillText(t||'',0,-226)},
  flag(g){g.beginPath();g.moveTo(0,40);g.lineTo(0,-200);st(g,14);g.beginPath();g.moveTo(4,-200);g.quadraticCurveTo(60,-225,130,-195);g.lineTo(130,-115);g.quadraticCurveTo(60,-145,4,-118);g.closePath();g.fillStyle='#fff';g.fill();g.save();g.clip();g.fillStyle='#d3232b';g.fillRect(0,-240,150,82);g.restore();st(g,12)},
  balloon(g,c){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(26,-120,6,-250);st(g,7);ell(g,6,-340,84,98);g.fillStyle=c||'#e5303a';g.fill();st(g,15);g.fillStyle='rgba(255,255,255,.7)';ell(g,-24,-376,16,28,.5);g.fill()}};
// PROPS.nama=(g,arg)=>{...} adds one: origin = the hand, up is negative y, 590 px = 1 m
// P: {fit, face, L:[x,y], R:[x,y], bl, br, legL, legR, lean, head, hx, hy, turn, blink, sweat, held:{R:['hammer',ang]}, sheet}
export const FIT={
  jaka:{kind:'stripe',hat:'udeng',skin:['#fffdf9','#efe3e4','#cdb9cf']},
  boni:{kind:'dummy',skin:['#ffe08a','#f7c02f','#cf8f17']},
  boniB:{kind:'dummy',bandage:1,skin:['#ffe08a','#f7c02f','#cf8f17']}};
const SK={skin:['#fffdf9','#efe3e4','#cdb9cf']};
// ready-made people; make your own the same way: FIT.nama={kind:'c',shirt,shirt2,pat:'batik|stripe|kerah|jas|celemek',pants,gamis:1,hat,hatc,glasses:1,beard:'#..',stache:true,...}
Object.assign(FIT,{
  ayah:{kind:'c',shirt:'#2f6fd0',shirt2:'#fff',pat:'kerah',hat:'hair',stache:true,...SK}, ibu:{kind:'c',shirt:'#e87fa9',shirt2:'#fff',pat:'batik',hat:'hijab',hatc:'#8a5bc7',gamis:1,...SK},
  anak:{kind:'c',shirt:'#ffb91c',shirt2:'#e2584a',pat:'stripe',pants:'#2f6fd0',hat:'hair',...SK}, anakcewek:{kind:'c',shirt:'#e2584a',shirt2:'#ffe3b0',pat:'stripe',gamis:1,hat:'panjang',hatc:'#3b2a22',...SK},
  kakek:{kind:'c',shirt:'#6b8f3a',shirt2:'#e9d9a4',pat:'batik',hat:'peci',beard:'#e9e6ee',glasses:1,...SK}, nenek:{kind:'c',shirt:'#8a5bc7',shirt2:'#e9b44c',pat:'batik',gamis:1,hat:'sanggul',hatc:'#c9c6d2',glasses:1,...SK},
  petani:{kind:'c',shirt:'#37a372',shirt2:'#bfe8c9',pat:'kerah',pants:'#5b4636',hat:'caping',...SK}, tukang:{kind:'c',shirt:'#f08a2c',shirt2:'#ffe08a',pat:'stripe',hat:'helm',...SK},
  guru:{kind:'c',shirt:'#c9b48a',shirt2:'#fff',pat:'kerah',hat:'hair',glasses:1,...SK}, bos:{kind:'c',shirt:'#39435e',shirt2:'#d3232b',pat:'jas',pants:'#2d2d38',hat:'hair',...SK},
  pedagang:{kind:'c',shirt:'#e2584a',shirt2:'#fff6e2',pat:'celemek',hat:'cap',hatc:'#37a372',...SK}, raja:{kind:'c',shirt:'#8c1f3a',shirt2:'#ffc93a',pat:'batik',gamis:1,hat:'mahkota',beard:'#4a332a',...SK}});
FIT.jokowi={kind:'c',stencil:1,shirt:'#ffffff',shirt2:'#ffffff',pat:'kerah',pants:'#22222c',hat:'peci',...SK};
FIT.ajudan={kind:'c',shirt:'#3b4252',shirt2:'#1c4fa8',pat:'jas',pants:'#23262f',hat:'hair',...SK};
PROPS.hp=g=>{g.beginPath();g.roundRect(-46,-150,92,170,14);g.fillStyle='#2b2933';g.fill();st(g,14);g.fillStyle='#e9f6ff';g.fillRect(-32,-132,64,124);ell(g,0,-88,17,17);g.fillStyle='#e5303a';g.fill();g.beginPath();g.moveTo(-14,-78);g.lineTo(14,-78);g.lineTo(0,-46);g.fill()};
PROPS.hpb=g=>{g.beginPath();g.roundRect(-50,-150,100,170,16);g.fillStyle='#39435e';g.fill();st(g,14);ell(g,-22,-122,13,13);g.fillStyle='#8fe0ff';g.fill();st(g,8)};
PROPS.teh=g=>{g.beginPath();g.moveTo(-44,-70);g.lineTo(44,-70);g.lineTo(34,14);g.lineTo(-34,14);g.closePath();g.fillStyle='#c8772e';g.fill();st(g,13);g.beginPath();g.arc(50,-30,22,-1.3,1.4);st(g,11);g.fillStyle='#fff6e2';g.fillRect(-36,-66,72,12)};
PROPS.tisu=g=>{g.beginPath();g.moveTo(-20,-60);g.quadraticCurveTo(-46,-140,6,-120);g.quadraticCurveTo(50,-150,28,-60);g.closePath();g.fillStyle='#fff';g.fill();st(g,11);g.beginPath();g.roundRect(-74,-66,148,84,12);g.fillStyle='#7bc7f2';g.fill();st(g,14)};
// crowd: c0..c13
{const r=rng(5),S=['#2f6fd0','#e2584a','#37a372','#f0a92c','#8a5bc7','#e87fa9','#36a9b8','#f3ead8'],H=['#e86f8e','#4a8fd6','#f2c14e','#59b38a','#a06bd1'];
 for(let i=0;i<14;i++){const h=['hair','peci','hijab','cap','hair','hijab','hair'][i%7];FIT['c'+i]={kind:'c',shirt:S[(i*3+1)%8],shirt2:S[(i*3+4)%8],pat:['','batik','stripe'][i%3],pants:['#39435e','#5b4636','#2d2d38'][i%3],hat:h,hatc:h==='hijab'?H[i%5]:h==='cap'?S[(i*5)%8]:['#2a201d','#3b2a22'][i%2],skin:['#fffdf9','#efe3e4','#cdb9cf']}}}
export function person(g,P){if(P.rear)P={...P,back:'LR',fit:{...P.fit,pat:/batik|stripe/.test(P.fit.pat||'')?P.fit.pat:'',draw:null}};const o=P.fit,W=o.kind==='c'?280:300,H=400,hip=-330+(P.crouch||0),lean=P.lean||0;
  g.save();
  const lL=P.legL||[-62,0],lR=P.legR||[62,0];
  if(!P.noLegs)for(const[s,q]of[[-1,lL],[1,lR]]){limb(g,s*52,hip+8,q[0],q[1]-10,335,s*(P.crouch?-1:-.35),29);g.beginPath();g.moveTo(q[0],q[1]-9);g.lineTo(q[0]+s*30,q[1]-9);st(g,24,LIMB)}
  g.translate(0,hip);g.rotate(lean);
  const sh=-H*.80,L=P.L||[-190,-40],R=P.R||[190,-40],bl=P.bl??1,br=P.br??-1,r=238;
  if(o.hat==='hijab'||o.hat==='panjang'){g.save();g.translate(P.hx||0,-H-r*.72);g.rotate(P.head||0);hijabBack(g,{...o,hatc:o.hatc||'#2a201d'},r);g.restore()}
  const back=P.back||'';
  const arm=k=>{const A=k==='L'?L:R,s=k==='L'?-1:1;limb(g,s*W*.33,sh,A[0],A[1],P.al||330,k==='L'?bl:br,27);const h=P.held&&P.held[k];if(h){g.save();g.translate(A[0],A[1]);g.rotate(h[1]||0);PROPS[h[0]](g,h[2]);g.restore()}ell(g,A[0],A[1],27,27);g.fillStyle=LIMB;g.fill()};
  if(back.includes('L'))arm('L');if(back.includes('R'))arm('R');
  torso(g,P,W,H);
  if(P.sheet)P.sheet(g);
  if(!back.includes('L')&&!P.armsTop)arm('L');if(!back.includes('R')&&!P.armsTop)arm('R');
  g.save();g.translate(P.hx||0,-H-r*.72+(P.hy||0));g.rotate(P.head||0);
  if(o.kind==='dummy'){g.save();g.translate(0,r*.86);g.fillStyle='#3a3a46';g.fillRect(-46,-20,92,60);g.restore()}
  headPath(g,r,o.kind==='c'?P.seed||1:1);const q=g.createRadialGradient(-r*.3,-r*.35,r*.2,-r*.05,-r*.05,r*1.2);o.skin.forEach((c,i)=>q.addColorStop([.1,.68,1][i],c));g.fillStyle=q;g.fill();
  g.save();g.clip();
  if(o.kind==='dummy'){target(g,0,-r*.62,54);if(o.bandage){g.save();g.rotate(.24);g.translate(0,-r*.44);g.fillStyle='#fdf6ea';g.fillRect(-300,-34,600,58);g.beginPath();g.moveTo(-300,-34);g.lineTo(300,-34);g.moveTo(-300,24);g.lineTo(300,24);st(g,9);g.restore()}}
  if(P.rear&&o.hat!=='hijab'){g.beginPath();g.moveTo(-r*1.2,-r*1.2);g.lineTo(r*1.2,-r*1.2);g.lineTo(r*1.2,r*.2);g.quadraticCurveTo(r*.7,r*.62,0,r*.6);g.quadraticCurveTo(-r*.7,r*.62,-r*1.2,r*.2);g.closePath();g.fillStyle=(o.hat==='hair'||o.hat==='panjang')&&o.hatc||'#2a201d';g.fill();st(g,12)}
  if(P.rear&&o.hat==='hijab'){g.fillStyle=o.hatc;g.fillRect(-400,-400,800,900);g.beginPath();g.moveTo(-r*.5,r*.9);g.quadraticCurveTo(0,r*.3,r*.5,r*.9);st(g,9)}
  else if(o.hat==='hijab'){g.beginPath();g.rect(-400,-400,800,900);g.ellipse(0,r*.16,r*.8,r*.82,0,0,TAU,true);g.fillStyle=o.hatc;g.fill();ell(g,0,r*.16,r*.8,r*.82);st(g,14)}
  g.restore();headPath(g,r,o.kind==='c'?P.seed||1:1);st(g,22);
  if(o.hat&&o.hat!=='hijab')headgear(g,P,r);
  g.save();if(o.hat)g.translate(0,o.hat==='udeng'?26:14);if(!P.rear)face(g,{...P,stache:o.stache??o.hat==='udeng'},o.kind!=='dummy');g.restore();g.restore();
  if(P.armsTop){arm('L');arm('R')}
  g.restore()}
