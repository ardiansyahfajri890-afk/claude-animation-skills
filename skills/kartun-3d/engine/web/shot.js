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
export const kick=(c,dt,a)=>{if(dt<0||dt>.5)return c;const e=Math.exp(-dt*9)*a;return{...c,look:[c.look[0]+Math.sin(dt*70)*e,c.look[1]+Math.cos(dt*83)*e,c.look[2]]}};
// cheering arms for a pose: {...P, ...cheer(t)}
export const cheer=(t,s=14)=>({L:[-330,-740+Math.sin(t*s)*25],R:[330,-740-Math.sin(t*s)*25],al:600,bl:-1,br:1});
// walking legs and bounce: {...P, ...walk(t)} ; speed in steps per second
export const walk=(t,speed=3.2)=>{const a=t*speed*Math.PI,f=k=>[Math.sin(a+k)*105,-Math.max(0,Math.cos(a+k))*62];return{legL:f(0),legR:f(Math.PI),hy:-Math.abs(Math.cos(a))*10,lean:.03*Math.sin(a)}};
// face the way you look: turn 1 = right, -1 = left ; idle breathing
export const idle=(t,s=0)=>({hy:Math.sin(t*4.2+s)*7,blink:blink(t,s)});
export const headHold=(t,k=5)=>({L:[-236,-690+Math.sin(t*36)*k],R:[236,-690-Math.sin(t*36)*k],al:640,bl:-1,br:1,armsTop:1});
// a card in the world: who(P, [x,y,z] feet, extra) ; extra: s scale, sx sy squash, roll, tint, cache:'key' for still crowd figures
export const card=(P,pos,o={})=>({P,pos,...o});
const WHIP=.1;
// SHOTS: [{b: end in seconds, f(t, tInShot){return {set, world, cam, cards, ov, flash}}, cut:true = hard cut instead of a whip into this shot}]. The start is the previous end.
export function frameOf(SHOTS){SHOTS.forEach((s,i)=>{s.a=i?SHOTS[i-1].b:0;if(!(s.b>s.a))throw new Error('shot '+(i+1)+' ends at '+s.b+' but starts at '+s.a)});const last=SHOTS[SHOTS.length-1];last.b=DUR;if(last.a>=DUR)throw new Error('the last shot starts after the voice ends');
  return t=>{let i=0;while(i<SHOTS.length-1&&t>=SHOTS[i].b)i++;const S=SHOTS[i],f=S.f(t,t-S.a);let w=0;if(i>0&&!S.cut)w=Math.max(w,1-(t-S.a)/WHIP);if(i<SHOTS.length-1&&!SHOTS[i+1].cut)w=Math.max(w,1-(S.b-t)/WHIP);if(w>0)f.whip=w*w*.55;f.world=f.world||{};return f}}
