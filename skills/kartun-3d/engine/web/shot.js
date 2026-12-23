// Authoring helpers for story.js, and the edit itself (which shot is on screen, whip transitions).
import {WORDS,LINES,DUR} from './timing.js';import {noise1,clamp,smooth,TAU} from './util.js';import {elbow,known} from './cast.js';
export {WORDS,LINES,DUR};
export const L=Object.fromEntries(LINES.map(l=>[l.id,l]));
// W('l3',2) = second at which word 2 (from 0) of line l3 is spoken; W('l3','kapal') finds the word by its text; We(...) = when it ends
const find=(id,k)=>{const ws=WORDS.filter(w=>w[3]===id);const w=typeof k==='number'?ws[k<0?ws.length+k:k]:ws.find(w=>w[2].toLowerCase().replace(/[^\p{L}\p{N}-]/gu,'').includes(k.toLowerCase()));if(!w)throw new Error('no word '+k+' in line '+id+': '+ws.map(w=>w[2]).join(' '));return w};
export const W=(id,k=0)=>find(id,k)[0],We=(id,k=0)=>find(id,k)[1];
export const blink=(t,s=0)=>{const q=(t+s*1.37)%2.7;return q<.14?Math.sin(q/.14*Math.PI):0};
export const NT=[.80,.86,1.06],WARM=[1.06,.97,.90];   // card tint under moonlight / lamp light
// camera: hand() adds a slight handheld drift, kick(cam, secondsSinceHit, metres) shakes it on an impact
export const hand=(c,t,k=1)=>({...c,pos:[c.pos[0]+noise1(t,1)*.03*k,c.pos[1]+noise1(t,2)*.03*k,c.pos[2]],roll:(c.roll||0)+noise1(t*.8,3)*.004*k});
export const kick=(c,dt,a)=>{if(dt<0||dt>.6)return c;const e=Math.exp(-dt*8.5)*(1-dt/.6)*a*1.15,x=Math.sin(dt*52)*e*.7,y=-Math.sin(dt*63)*e;return{...c,look:[c.look[0]+x,c.look[1]+y,c.look[2]],hit:Math.min(c.hit??9,dt),kx:(c.kx||0)+x,ky:(c.ky||0)+y}};
// cheering arms for a pose: {...P, ...cheer(t)}
export const cheer=(t,s=14)=>({L:[-330,-740+Math.sin(t*s)*25],R:[330,-740-Math.sin(t*s)*25],al:600,bl:-1,br:1});
// walking legs and bounce: {...P, ...walk(t)} ; speed in steps per second. The legs step towards the side the character really moves to
export const walk=(t,speed=3.2)=>{const a=t*speed*Math.PI,f=k=>[Math.sin(a+k)*105,-Math.max(0,Math.cos(a+k))*62];return{legL:f(0),legR:f(Math.PI),hy:-Math.abs(Math.cos(a))*10,lean:.03*Math.sin(a),gait:a}};
// face the way you look: turn 1 = right, -1 = left ; idle breathing
export const idle=(t,s=0)=>({hy:Math.sin(t*4.2+s)*7,blink:blink(t,s)});
export const headHold=(t,k=5)=>({L:[-236,-690+Math.sin(t*36)*k],R:[236,-690-Math.sin(t*36)*k],al:640,bl:-1,br:1,armsTop:1});
// a card in the world: who(P, [x,y,z] feet, extra) ; extra: s scale, sx sy squash, roll, tint, cache:'key' for still crowd figures
export const card=(P,pos,o={})=>({P,pos,...o});
// ---- the edit: which shot is on screen, smoothing inside a shot, whip pans between shots ----
// Smoothing: a story may switch a pose, a face or the camera from one frame to the next (t>W(..)?A:B). Every such jump is found once per shot by
// scanning f(t) and bisecting, then bridged around the same moment: numbers glide on a spring, hands travel on an arc, faces change behind a very short blink.
// A switch on a word starts .05 s early, so it is half done on the word; one that comes with a kick() is a hit and starts on it. A value that jumps and falls
// back by itself (a start of fright) stays snappy. Opt out with snap:1 on a card or a shot. A card that jumps more than 1.2 m, or a camera that jumps more than 1 m, is a cut and stays one.
const CARD=[['pos',3,.012,.05],['s',0,.012,0,1],['sx',0,.012,0,1],['sy',0,.012,0,1],['roll',0,.01,.05,0]];                     // field, size, smallest jump that counts, lead (s), default
const POSE=[['L',2,9,.05,[-190,-40]],['R',2,9,.05,[190,-40]],['eL',2,9,.05],['eR',2,9,.05],['head',0,.012,.05,0],['lean',0,.01,.05,0],['hx',0,3,.05,0],['hy',0,4,.03,0],['turn',0,.05,.05,0],['lx',0,.08,.03,0],['ly',0,.08,.03,0],['crouch',0,4,.05,0],['legL',2,8,.05,[-62,0]],['legR',2,8,.05,[62,0]],['aL',0,.06,.05,0],['aR',0,.06,.05,0]];   // aL aR: the angle of what the hand holds
const held=(P,k)=>P.held&&P.held[k]||[];
const CAM=[['pos',3,.02,.07],['look',3,.02,.07],['fov',0,.3,.07,46],['roll',0,.004,.07,0]];
const flat=(o,F)=>{const v=[];for(const[k,n,,,d]of F){const x=n?o[k]||d:o[k]??d;if(n)for(let i=0;i<n;i++)v.push(x?x[i]??0:0);else v.push(x??0)}return v};
const each=(F,g)=>F.flatMap(q=>q[1]?Array(q[1]).fill(g(q)):[g(q)]),MIN=F=>each(F,q=>q[2]),LEAD=F=>each(F,q=>q[3]),ONE=F=>each(F,q=>!q[1]),E1=MIN(CARD),E2=MIN(POSE),E3=MIN(CAM),D1=LEAD(CARD),D2=LEAD(POSE),D3=LEAD(CAM),S1=ONE(CARD),S2=ONE(POSE);
// numbers a character's own drawing uses glide too when the outfit names them: fit.own=['talk','wide'], at most 8
const NP=E2.length,own=P=>P.fit.own||[];for(let i=0;i<8;i++){E2.push(.02);D2.push(.05);S2.push(true)}
const put=(o,F,v)=>{let j=0;for(const[k,n]of F){if(n){o[k]=v.slice(j,j+n);j+=n}else o[k]=v[j++]}};
const ids=new WeakMap(),fid=f=>{if(!ids.has(f))ids.set(f,[f.kind,f.shirt,f.shirt2,f.pat,f.hatc,typeof f.hat==='string'?f.hat:'',f.bandage].join());return ids.get(f)};   // who it is, also when a story builds the outfit anew every frame
const word=P=>[P.face,P.mouth,P.held&&P.held.L&&P.held.L[0],P.held&&P.held.R&&P.held.R[0]].join('|');
// what can jump in a frame: camera numbers and, per character, card numbers + pose numbers + face words + whether the arms are in front + the drop of sweat
const snap=(f,all)=>{const m=new Map(),seen={};if(Array.isArray(f.cards))for(const[i,c]of f.cards.entries()){if(!c||(c.snap&&!all))continue;known(c.P);const k0=(c.id??'')+'/'+(c.cache||fid(c.P.fit))+'/'+(c.on||''),k=k0+'#'+(seen[k0]=(seen[k0]||0)+1),P=c.P;c.key=k;m.set(k,{a:flat(c,CARD),b:c.cache?null:[...flat({...P,eL:elbow('L',P),eR:elbow('R',P),aL:held(P,'L')[1],aR:held(P,'R')[1]},POSE),...own(P).map(k=>+P[k]||0)],w:c.cache?'':word(P),z:!c.cache&&!!P.armsTop,d:c.cache?0:+P.sweat||0,P,c,i})}return{cam:f.cam?flat(f.cam,CAM):null,set:f.set||'',m,n:seen}},same=(k,A,B)=>{const q=k.slice(0,k.lastIndexOf('#'));return A.n[q]===B.n[q]};   // when one of several look-alikes comes or goes, their numbers shift: nobody jumped
const far=(a,b,e)=>{for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>e[i])return true;return false};
const differ=(A,B)=>{if(A.set!==B.set)return true;if(A.cam&&B.cam&&far(A.cam,B.cam,E3))return true;for(const[k,p]of A.m){const q=B.m.get(k);if(q&&same(k,A,B)&&(p.w!==q.w||p.z!==q.z||Math.abs(p.d-q.d)>.1||far(p.a,q.a,E1)||(p.b&&far(p.b,q.b,E2))))return true}return false};
// the arc of a hand: sideways from the straight line, away from the face
const arc=(b,d,i)=>{const n=Math.hypot(d[i],d[i+1]);if(n<60)return[0,0];const x=d[i+1]/n,y=-d[i]/n,mx=b[i]+d[i]/2,my=b[i+1]+d[i+1]/2+571,k=(mx*x+my*y<0?-1:1)*Math.min(130,n*.18);return[x*k,y*k]};
const atHead=b=>[0,2,4,6].some(i=>Math.hypot(b[i],b[i+1]+571)<330);                                      // a hand or an elbow over the head
function scan(S){S.cuts=[];const J=[],end=S.b-1e-6,ev=t=>snap(S.f(t,t-S.a)),n=Math.max(1,Math.ceil((S.b-S.a)*60)),h=(S.b-S.a)/n;
  const rec=(t0,A,t1,B,d)=>{if(!differ(A,B))return;if(d<13){const m=(t0+t1)/2,M=ev(m);rec(t0,A,m,M,d+1);rec(m,M,t1,B,d+1);return}
    const jump=(p,q,e)=>p.map((x,i)=>Math.abs(x-q[i])>e[i]?x-q[i]:0),near=S.f(Math.min(t1+.02,end),Math.min(t1+.02,end)-S.a).cam,hit=!!near&&near.hit<=.04;let cut=A.set!==B.set,later=null;
    if(A.cam&&B.cam&&far(A.cam,B.cam,E3)){const v=jump(A.cam,B.cam,E3);cut=cut||S.snap||Math.hypot(v[0],v[1],v[2])>1||Math.hypot(v[3],v[4],v[5])>1.5||Math.abs(v[6])>14;if(!cut)J.push({t:t1,cam:v})}if(cut)S.cuts.push(t1);
    if(!cut)for(const[k,p]of A.m){const q=B.m.get(k);if(!q||!same(k,A,B))continue;const a=jump(p.a,q.a,E1);if(Math.hypot(a[0],a[1],a[2])>1.2)continue;const b=p.b&&jump(p.b,q.b,E2);if(b)for(const[h,i]of[['L',b.length-2],['R',b.length-1]])if(b[i])b[i]=held(p.P,h)[0]===held(q.P,h)[0]?((b[i]+TAU/2)%TAU+TAU)%TAU-TAU/2:0;const moved=a.some(x=>x)||(b&&b.some(x=>x)),wet=Math.abs(p.d-q.d)>.1;if(p.w===q.w&&p.z===q.z&&!moved&&!wet)continue;
      const j={t:t1,k,a,b,hit,w:p.w!==q.w?p.P:null,to:q.P,wet,z:p.z===q.z?0:q.z?1:-1,over:p.z!==q.z&&atHead(q.z?p.b:q.b),fa:[],fb:[]};if(moved){later=later||ev(Math.min(t1+.45,end));const r=t1+.45<end&&later.m.get(k),back=(d,one,was,now)=>d.map((x,i)=>!!x&&one[i]&&Math.abs(now[i]-was[i])<.35*Math.abs(x));if(r){j.fa=back(a,S1,p.a,r.a);if(b)j.fb=back(b,S2,p.b,r.b)}if(b)j.arc=[...arc(q.b,b,0),...arc(q.b,b,2)]}
      J.push(j)}};
  // everybody keeps his own breathing, also when somebody else comes in before him in the list
  const no=S.no=new Map(),meet=A=>{for(const[k,p]of A.m)if(!no.has(k)){const u=[...A.m.keys()].filter(q=>no.has(q)).map(q=>no.get(q));no.set(k,u.includes(p.i)?Math.max(...u)+1:p.i)}};
  let t0=S.a+1e-6,A=ev(t0);meet(A);for(let i=1;i<=n;i++){const t1=i<n?S.a+i*h:end,B=ev(t1);meet(B);rec(t0,A,t1,B,0);A=B;t0=t1}
  for(const j of J)if(j.w)j.quick=J.some(o=>o!==j&&o.w&&o.k===j.k&&Math.abs(o.t-j.t)<.28);return J}                                           // faces that change every few frames do not blink each time
const spring=(x,w,z)=>{if(x<=0)return 1;const q=w*Math.sqrt(1-z*z);return Math.exp(-z*w*x)*(Math.cos(q*x)+z*w/q*Math.sin(q*x))};          // 1 -> 0, starts gently, overshoots a hair
// d = value before minus value after. Before the jump the value moves ahead, after it the rest of the way is still to go
const glide=(v,d,D,x,hit,fast=[],w=30,z=.75)=>{for(let i=0;i<v.length;i++)if(d[i]){const l=hit||fast[i]?0:D[i],u=x+l;if(u<0)continue;const k=fast[i]?spring(u,75,.9):spring(u,hit?36:l?w:w*1.4,z);v[i]+=x<0?d[i]*(k-1):d[i]*k}};
const SW=.07;                                                                                        // a new face opens in .07 s after its moment; the old one closes just before
function soften(f,S,t){if(S.snap)return f;const s=snap(f);let cv=null;
  for(const j of S.J){const x=t-j.t;if(x<-.4||x>.45)continue;if(j.cam){glide(cv||(cv=s.cam.slice()),j.cam,D3,x,false,[],20,.95);continue}const q=s.m.get(j.k);if(!q)continue;
    if(j.w&&!j.quick)q.lid=Math.min(q.lid??1,smooth((Math.abs(x)-.1)/.15));                         // no ordinary blink right next to a change of face
    if(j.wet)q.drip=Math.min(q.drip??1,smooth(x<0?-x/.09:x/.11));                                   // a drop that starts again at the top, comes or goes: small at that moment
    if(x<-.1)continue;glide(q.a,j.a,D1,x,j.hit,j.fa);if(q.b){glide(q.b,j.b,D2,x,j.hit,j.fb);const u=clamp(1-spring(x+(j.hit?0:.05),j.hit?36:30,.75)),k=4*u*(1-u);if(j.arc&&k>0)for(let i=0;i<4;i++){q.b[i]+=j.arc[i]*k;q.b[i+4]+=j.arc[i]*k*.6}}
    // arms pass from behind the head to the front while they are still clear of it, and back once they are; where they rest over the head: in the middle of the swing, never while they stand still
    if(j.z&&x>-.05&&x<.1){const m=j.over?j.hit?.03:0:j.z>0?-.05:.1;q.top=j.z>0?x>=m:x<m}
    if(j.w){const A=j.hit?.035:.06;if(x>-A&&x<SW)q.swap={u:x<0?(x+A)/A/2:.5+x/SW/2,other:x<0?j.to:j.w,lid:!j.quick};if(x>=0&&x<.2){const h=k=>(j.w.held&&j.w.held[k]&&j.w.held[k][0])!==(q.P.held&&q.P.held[k]&&q.P.held[k][0])?x/.2:1;q.grab={L:h('L'),R:h('R')}}}}
  if(cv){f.cam={...f.cam};put(f.cam,CAM,cv)}
  f.cards=Array.isArray(f.cards)?f.cards.map((c,i)=>{const q=c&&s.m.get(c.key);if(!q)return c;const o={...c};put(o,CARD,q.a);if(!c.pos)delete o.pos;
    if(q.b){i=S.no.get(c.key)??i;const P=o.P={...c.P};put(P,POSE,q.b);own(P).forEach((k,n)=>P[k]=q.b[NP+n]);if(P.held){const h=P.held={...P.held};for(const k of['L','R'])if(h[k])h[k]=[h[k][0],P['a'+k],...h[k].slice(2)]}if(q.swap)P.swap=q.swap;if(q.grab)P.grab=q.grab;if(q.top!=null)P.armsTop=q.top?1:0;if(q.drip<1)P.drip=q.drip;if(q.lid<1&&P.blink)P.blink*=q.lid;
      if(!c.still){const w=(k,a)=>noise1(t*.8+i*3.1,i*2.7+k)*a;for(const[k,e,a,b]of[['L','eL',w(1,6),w(2,7)],['R','eR',w(3,6),w(4,7)]]){P[k]=[P[k][0]+a,P[k][1]+b];P[e]=[P[e][0]+a*.5,P[e][1]+b*.5]}P.head+=w(5,.010);P.lean+=w(6,.006);P.breath=Math.sin(t*2.3+i*1.9)}}   // nobody ever freezes completely
    return o}):f.cards;return f}
// legs of walk() step towards the side the body moves to on screen; without this a person going left would walk backwards
function stride(f,S,t){if(!Array.isArray(f.cards)||!f.cards.some(c=>c&&c.pos&&c.P.gait!=null))return;snap(f,1);const at=x=>{x=clamp(x,S.a+1e-6,S.b-1e-6);return[x,snap(S.f(x,x-S.a),1)]},X=[at(t-.03),at(t),at(t+.03)],c=f.cam,fx=c.look[0]-c.pos[0],fz=c.look[2]-c.pos[2],n=Math.hypot(fx,fz)||1;
  f.cards=f.cards.map(c=>{if(!c||!c.key||!c.pos)return c;const u=same(c.key,X[0][1],X[1][1])?0:1,w=u===0&&!same(c.key,X[1][1],X[2][1])?1:2,[t0,A]=X[u],[t1,B]=X[w],a=A.m.get(c.key),b=B.m.get(c.key);if(!a||!b||!(t1>t0)||a.P.gait==null||b.P.gait==null)return c;const p=a.c.pos,q=b.c.pos,v=((q[0]-p[0])*-fz+(q[2]-p[2])*fx)/n/(t1-t0)*Math.sign(b.P.gait-a.P.gait)*(c.flip?-1:1),k=1-2*smooth((-v-.05)/.3);
    return k<1?{...c,P:{...c.P,legL:[c.P.legL[0]*k,c.P.legL[1]],legR:[c.P.legR[0]*k,c.P.legR[1]]}}:c})}
// Whip pan: the camera swings away faster and faster, the next shot swings in and settles. swing = offset in picture widths, speed = widths per second
const WO=.12,WI=.16,WD=1.15;
// SHOTS: [{b: end in seconds, f(t, tInShot){return {set, world, cam, cards, ov, flash}}, cut:true = hard cut instead of a whip into this shot}]. The start is the previous end.
export function frameOf(SHOTS){SHOTS.forEach((s,i)=>{s.a=i?SHOTS[i-1].b:0;if(typeof s.f!=='function')throw new Error('shot '+(i+1)+' has no f(t,lt)');if(!(s.b>s.a))throw new Error('shot '+(i+1)+' ends at '+s.b+' but starts at '+s.a)});const last=SHOTS[SHOTS.length-1];last.b=DUR;if(last.a>=DUR)throw new Error('the last shot starts after the voice ends');
  const at=t=>{let i=0;while(i<SHOTS.length-1&&t>=SHOTS[i].b)i++;return i};
  // frame(t): the shot on screen at t. frame(t,i): shot i, with t held inside it (used for the open shutter, which never looks across a cut)
  return(t,k)=>{const i=k??at(t),S=SHOTS[i],raw=t;t=Math.min(Math.max(t,S.a+1e-6),S.b-1e-6);if(!S.J){const J=scan(S);S.J=S.snap?[]:J}for(const j of S.J)if(t<j.t&&j.t-t<1e-5)t=j.t;     // exactly on a jump counts as after it
    const f={...S.f(t,t-S.a)};if(!f.cam||!f.cam.pos||!f.cam.look)throw new Error('f(t,lt) must return cam:{pos,look,fov}');if(!f.cam.fov)f.cam={...f.cam,fov:46};soften(f,S,t);stride(f,S,t);if(typeof f.cards!=='function')f.cards=(f.cards||[]).filter(Boolean);f.world=f.world||{};f.shot=i;let x=0,v=0;
    if(i>0&&!S.cut&&raw-S.a<WI){const q=1-(raw-S.a)/WI;x=-WD*q*q*q;v=3*WD*q*q/WI}
    if(i<SHOTS.length-1&&!SHOTS[i+1].cut&&S.b-raw<WO){const q=1-(S.b-raw)/WO;x+=WD*q*q*q;v=Math.max(v,3*WD*q*q/WO)}
    f.swing=x;f.speed=v;return f}}
