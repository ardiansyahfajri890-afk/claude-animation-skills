// Authoring helpers for story.js, and the edit itself (which shot is on screen, whip transitions).
import {WORDS,LINES,DUR} from './timing.js';import {noise1} from './util.js';
export {WORDS,LINES,DUR};
export const L=Object.fromEntries(LINES.map(l=>[l.id,l]));
// W('l3',2) = second at which word 2 (from 0) of line l3 is spoken; W('l3','kapal') finds the word by its text; We(...) = when it ends
const find=(id,k)=>{const ws=WORDS.filter(w=>w[3]===id);const w=typeof k==='number'?ws[k<0?ws.length+k:k]:ws.find(w=>w[2].toLowerCase().replace(/[^\p{L}\p{N}-]/gu,'').includes(k.toLowerCase()));if(!w)throw new Error('no word '+k+' in line '+id+': '+ws.map(w=>w[2]).join(' '));return w};
export const W=(id,k=0)=>find(id,k)[0],We=(id,k=0)=>find(id,k)[1];
export const blink=(t,s=0)=>{const q=(t+s*1.37)%2.7;return q<.14?Math.sin(q/.14*Math.PI):0};
export const NT=[.80,.86,1.06],WARM=[1.06,.97,.90];   // card tint under moonlight / lamp light
// camera: hand() adds a slight handheld drift, kick(cam, secondsSinceHit, metres) shakes it on an impact
export const hand=(c,t,k=1)=>({...c,pos:[c.pos[0]+noise1(t,1)*.03*k,c.pos[1]+noise1(t,2)*.03*k,c.pos[2]],roll:(c.roll||0)+noise1(t*.8,3)*.004*k});
export const kick=(c,dt,a)=>{if(dt<0||dt>.6)return c;const e=Math.exp(-dt*8.5)*(1-dt/.6)*a*1.15;return{...c,look:[c.look[0]+Math.sin(dt*52)*e*.7,c.look[1]-Math.sin(dt*63)*e,c.look[2]]}};
// cheering arms for a pose: {...P, ...cheer(t)}
export const cheer=(t,s=14)=>({L:[-330,-740+Math.sin(t*s)*25],R:[330,-740-Math.sin(t*s)*25],al:600,bl:-1,br:1});
// walking legs and bounce: {...P, ...walk(t)} ; speed in steps per second
export const walk=(t,speed=3.2)=>{const a=t*speed*Math.PI,f=k=>[Math.sin(a+k)*105,-Math.max(0,Math.cos(a+k))*62];return{legL:f(0),legR:f(Math.PI),hy:-Math.abs(Math.cos(a))*10,lean:.03*Math.sin(a)}};
// face the way you look: turn 1 = right, -1 = left ; idle breathing
export const idle=(t,s=0)=>({hy:Math.sin(t*4.2+s)*7,blink:blink(t,s)});
export const headHold=(t,k=5)=>({L:[-236,-690+Math.sin(t*36)*k],R:[236,-690-Math.sin(t*36)*k],al:640,bl:-1,br:1,armsTop:1});
// a card in the world: who(P, [x,y,z] feet, extra) ; extra: s scale, sx sy squash, roll, tint, cache:'key' for still crowd figures
export const card=(P,pos,o={})=>({P,pos,...o});
// ---- the edit: which shot is on screen, smoothing inside a shot, whip pans between shots ----
// Smoothing: a story may switch a pose, a face or the camera from one frame to the next (t>W(..)?A:B). Every such jump is found once per shot by
// scanning f(t) and bisecting, then bridged around the same moment: numbers glide on a spring, faces change behind a very short blink.
// Opt out with snap:1 on a card or a shot. A card that jumps more than 1.2 m, or a camera that jumps more than 1 m, is a cut and stays one.
const CARD=[['pos',3,.012,.05],['s',0,.012,0,1],['sx',0,.012,0,1],['sy',0,.012,0,1],['roll',0,.01,.05,0]];                     // field, size, smallest jump that counts, lead (s), default
const POSE=[['L',2,9,.055,[-190,-40]],['R',2,9,.055,[190,-40]],['al',0,9,.055,330],['bl',0,.15,.055,1],['br',0,.15,.055,-1],['head',0,.012,.05,0],['lean',0,.01,.05,0],['hx',0,3,.05,0],['hy',0,4,.03,0],['turn',0,.05,.05,0],['lx',0,.08,.03,0],['ly',0,.08,.03,0],['crouch',0,4,.05,0],['legL',2,8,.05,[-62,0]],['legR',2,8,.05,[62,0]]];
const CAM=[['pos',3,.02,.07],['look',3,.02,.07],['fov',0,.3,.07],['roll',0,.004,.07,0]];
const flat=(o,F)=>{const v=[];for(const[k,n,,,d]of F){const x=o[k]??d;if(n)for(let i=0;i<n;i++)v.push(x?x[i]??0:0);else v.push(x??0)}return v};
const EPSV=F=>F.flatMap(([,n,e])=>n?Array(n).fill(e):[e]),LEAD=F=>F.flatMap(([,n,,l])=>n?Array(n).fill(l):[l]),E1=EPSV(CARD),E2=EPSV(POSE),E3=EPSV(CAM),D1=LEAD(CARD),D2=LEAD(POSE),D3=LEAD(CAM);
const put=(o,F,v)=>{let j=0;for(const[k,n]of F){if(n){o[k]=v.slice(j,j+n);j+=n}else o[k]=v[j++]}};
const ids=new WeakMap(),fid=f=>{if(!ids.has(f))ids.set(f,[f.kind,f.shirt,f.shirt2,f.pat,f.hatc,typeof f.hat==='string'?f.hat:'',f.bandage].join());return ids.get(f)};   // who it is, also when a story builds the outfit anew every frame
const word=P=>[P.face,P.mouth,P.held&&P.held.L&&P.held.L[0],P.held&&P.held.R&&P.held.R[0]].join('|');
// what can jump in a frame: camera numbers and, per character, card numbers + pose numbers + face words
const snap=f=>{const m=new Map(),seen={};if(Array.isArray(f.cards))for(const c of f.cards){if(!c||c.snap)continue;const k0=(c.id??'')+'/'+(c.cache||fid(c.P.fit))+'/'+(c.on||''),k=k0+'#'+(seen[k0]=(seen[k0]||0)+1);c.key=k;m.set(k,{a:flat(c,CARD),b:c.cache?null:flat(c.P,POSE),w:c.cache?'':word(c.P),P:c.P})}return{cam:f.cam?flat(f.cam,CAM):null,m}};
const far=(a,b,e)=>{for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>e[i])return true;return false};
const differ=(A,B)=>{if(A.cam&&B.cam&&far(A.cam,B.cam,E3))return true;for(const[k,p]of A.m){const q=B.m.get(k);if(q&&(p.w!==q.w||far(p.a,q.a,E1)||(p.b&&far(p.b,q.b,E2))))return true}return false};
function scan(S){const J=[],ev=t=>snap(S.f(t,t-S.a)),n=Math.max(1,Math.ceil((S.b-S.a)*60)),h=(S.b-S.a)/n;
  const rec=(t0,A,t1,B,d)=>{if(!differ(A,B))return;if(d<13){const m=(t0+t1)/2,M=ev(m);rec(t0,A,m,M,d+1);rec(m,M,t1,B,d+1);return}
    const jump=(p,q,e)=>p.map((x,i)=>Math.abs(x-q[i])>e[i]?x-q[i]:0);let cut=false;
    if(A.cam&&B.cam&&far(A.cam,B.cam,E3)){const v=jump(A.cam,B.cam,E3);cut=Math.hypot(v[0],v[1],v[2])>1||Math.hypot(v[3],v[4],v[5])>1.5||Math.abs(v[6])>14;if(!cut)J.push({t:t1,cam:v})}
    if(!cut)for(const[k,p]of A.m){const q=B.m.get(k);if(!q)continue;const a=jump(p.a,q.a,E1);if(Math.hypot(a[0],a[1],a[2])>1.2)continue;const b=p.b&&jump(p.b,q.b,E2);if(p.w!==q.w||a.some(x=>x)||(b&&b.some(x=>x)))J.push({t:t1,k,a,b,w:p.w!==q.w?p.P:null})}};
  let t0=S.a+1e-6,A=ev(t0);for(let i=1;i<=n;i++){const t1=i<n?S.a+i*h:S.b-1e-6,B=ev(t1);rec(t0,A,t1,B,0);A=B;t0=t1}return J}
const spring=(x,w,z)=>{if(x<=0)return 1;const q=w*Math.sqrt(1-z*z);return Math.exp(-z*w*x)*(Math.cos(q*x)+z*w/q*Math.sin(q*x))};          // 1 -> 0, starts gently, overshoots a hair
const glide=(v,d,D,x,w,z)=>{for(let i=0;i<v.length;i++)if(d[i]){const l=D[i],u=x+l;if(u<0)continue;const k=spring(u,l?w:w*1.5,z);v[i]+=x<0?-d[i]*(1-k):d[i]*k}};
const SWAP=.07;                                                                                      // a face change takes 2 x .07 s, centred on its moment
function soften(f,S,t){if(S.snap)return f;const J=S.J||(S.J=scan(S)),s=snap(f);let cv=null;
  for(const j of J){const x=t-j.t;if(x<-.1||x>.45)continue;if(j.cam){glide(cv||(cv=s.cam.slice()),j.cam,D3,x,20,.95);continue}const q=s.m.get(j.k);if(!q)continue;glide(q.a,j.a,D1,x,26,.8);if(q.b)glide(q.b,j.b,D2,x,27,.72);
    if(j.w){if(Math.abs(x)<SWAP)q.swap={u:(x+SWAP)/SWAP/2,other:x<0?j.to||(j.to=snap(S.f(j.t,j.t-S.a)).m.get(j.k)?.P):j.w};if(x>=0&&x<.2){const h=k=>(j.w.held&&j.w.held[k]&&j.w.held[k][0])!==(q.P.held&&q.P.held[k]&&q.P.held[k][0])?x/.2:1;q.grab={L:h('L'),R:h('R')}}}}
  if(cv){f.cam={...f.cam};put(f.cam,CAM,cv)}
  f.cards=Array.isArray(f.cards)?f.cards.map((c,i)=>{const q=c&&s.m.get(c.key);if(!q)return c;const o={...c};put(o,CARD,q.a);if(!c.pos)delete o.pos;
    if(q.b){const P=o.P={...c.P};put(P,POSE,q.b);if(q.swap)P.swap=q.swap;if(q.grab)P.grab=q.grab;
      if(!c.still){const w=(k,a)=>noise1(t*.8+i*3.1,i*2.7+k)*a;P.L=[P.L[0]+w(1,3.5),P.L[1]+w(2,4.5)];P.R=[P.R[0]+w(3,3.5),P.R[1]+w(4,4.5)];P.head+=w(5,.008);P.lean+=w(6,.004)}}            // nobody ever freezes completely
    return o}):f.cards;return f}
// Whip pan: the camera swings away faster and faster, the next shot swings in and settles. swing = offset in picture widths, speed = widths per second
const WO=.12,WI=.16,WD=1.15;
// SHOTS: [{b: end in seconds, f(t, tInShot){return {set, world, cam, cards, ov, flash}}, cut:true = hard cut instead of a whip into this shot}]. The start is the previous end.
export function frameOf(SHOTS){SHOTS.forEach((s,i)=>{s.a=i?SHOTS[i-1].b:0;if(!(s.b>s.a))throw new Error('shot '+(i+1)+' ends at '+s.b+' but starts at '+s.a)});const last=SHOTS[SHOTS.length-1];last.b=DUR;if(last.a>=DUR)throw new Error('the last shot starts after the voice ends');
  const at=t=>{let i=0;while(i<SHOTS.length-1&&t>=SHOTS[i].b)i++;return i};
  // frame(t): the shot on screen at t. frame(t,i): shot i, with t held inside it (used for the open shutter, which never looks across a cut)
  return(t,k)=>{const i=k??at(t),S=SHOTS[i],raw=t;t=Math.min(Math.max(t,S.a+1e-6),S.b-1e-6);const f=soften(S.f(t,t-S.a),S,t);f.world=f.world||{};f.shot=i;let x=0,v=0;
    if(i>0&&!S.cut&&raw-S.a<WI){const q=1-(raw-S.a)/WI;x=-WD*q*q*q;v=3*WD*q*q/WI}
    if(i<SHOTS.length-1&&!SHOTS[i+1].cut&&S.b-raw<WO){const q=1-(S.b-raw)/WO;x+=WD*q*q*q;v=Math.max(v,3*WD*q*q/WO)}
    f.swing=x;f.speed=v;return f}}
