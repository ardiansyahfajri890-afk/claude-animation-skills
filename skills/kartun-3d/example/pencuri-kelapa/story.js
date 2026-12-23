// Example "Pencuri Kelapa": 6 shots in the village set, by night and by day. Every frame is a pure function of t.
import {L,W,We,DUR,blink,idle,walk,NT,WARM,hand,kick,cheer,headHold,card} from './shot.js';import {clamp,lerp,inv,smooth,out3,in2,in3,io3,back,elastic,kf,noise1,rng,TAU} from './util.js';import {FIT} from './cast.js';import * as O from './overlay.js';
import {T,V,L as Mat} from './stage.js';
export const SET='desa';
const darso=(t,o)=>({fit:FIT.petani,t,...idle(t),...o});
// things only this story needs: built once, driven by the same world options as a set
export const extra=S=>{const g=new T.Group(),palm=S.at(S.palm({h:4.6,lean:.5}),1.1,0,2.2),nut=new T.Mesh(new T.IcosahedronGeometry(.26,2),Mat('#7b9a35'));nut.castShadow=true;g.add(palm,nut);
  return{group:g,update(o){palm.rotation.z=o.shake||0;nut.visible=!!o.nut;if(o.nut)nut.position.set(...o.nut)}}};
const NIGHT={night:1,lights:[[-2.2,3.4,7,16],[3.5,3,5,12]],moon:[-.12,.42,-1]};
const fall=W('l4','jatuh'),hit=fall+.42;
export const SHOTS=[
{name:'satu pohon',b:L.l2.t0-.06,f(t,lt){const p=W('l1','satu');return{world:{shake:t>p?.05*Math.sin((t-p)*16)*Math.exp(-(t-p)*3):0},cam:hand({pos:[-.5,1.5,lerp(10.6,9.8,smooth(lt/2.6))],look:[-.05,2.35,2],fov:50,roll:-.05},t),cards:[card(darso(t,{face:t>p?'proud':'happy',R:t>p?[285,-600]:[190,-300],L:[-215,-150],lean:.04}),[-1.2,0,3.2])],ov(g){O.label(g,'1 POHON',760,300,t-p)}}}},
{name:'dicuri',b:L.l3.t0-.06,f(t,lt){const p=W('l2','mencuri'),u=inv(p,p+.55,t);return{world:{...NIGHT,nut:u>0&&u<1?[1.5+u*3,lerp(4.3,1.6,u*u),2.4]:null,shake:t>p?.07*Math.sin((t-p)*20)*Math.exp(-(t-p)*3):0},cam:kick({pos:[.2,1.3,9.8],look:[.1,2.5,2],fov:50,roll:.04},t-p,.05),cards:[card(darso(t,{face:'shock',...headHold(t)}),[-.7,0,3.1],{tint:NT,s:1-.02*u})],ov(g){if(t>p)O.label(g,'HILANG!',540,300,t-p,{fg:'#d3232b'})}}}},
{name:'begadang',b:L.l4.t0-.06,f(t,lt){const c=W('l3','cangkul');return{world:NIGHT,cam:hand({pos:[lerp(-2.5,-1.6,smooth(lt/3.5)),1.6,7.9],look:[-1.5,1.85,3],fov:46,roll:-.04},t),cards:[card(darso(t,{face:t>c-.1?'smug':'think',R:t>c-.1?[290,-640]:[70,-350],armsTop:t<=c-.1,L:[-215,-150],held:t>c-.1?{R:['cangkul',-.3]}:{},lean:.03*Math.sin(t*2)}),[-1.5,0,3.6],{tint:WARM})]}}},
{name:'jatuh',b:L.l5.t0-.06,f(t,lt){const u=in2(inv(fall,hit,t)),b=Math.max(0,t-hit),y=t<hit?lerp(4.3,.26,u):.26+Math.abs(Math.sin(b*7))*.7*Math.exp(-b*3.2);return{world:{...NIGHT,nut:[1.5+b*.25,y,2.6],shake:t>fall?.05*Math.sin((t-fall)*18)*Math.exp(-(t-fall)*3):0},cam:kick({pos:[1.1,.9,lerp(8.2,7.4,smooth(lt/2))],look:[1.0,1.75,2.4],fov:52,roll:.05},t-hit,.09),cards:[],flash:t>hit?.18*Math.exp(-(t-hit)*14):0}}},
{name:'pencurinya',b:W('l5','tidur')-.05,f(t,lt){const p=W('l5','Darso');return{world:{...NIGHT},cam:hand({pos:[.1,1.7,lerp(8.4,7.6,out3(lt/.9))],look:[.1,1.75,3],fov:42,roll:-.05},t,1.3),cards:[card(darso(t,{face:'sleep',L:[-70,-190],R:[70,-190],armsTop:1,held:{R:['kelapa',0]},hx:4*Math.sin(t*2)}),[.1,0,3],{tint:NT})],ov(g){O.label(g,'PENCURI',540,330,t-p,{fg:'#d3232b'})}}}},
{name:'jalan tidur',b:99,cut:true,f(t,lt){const x=lerp(2.4,-1.1,lt/2.45),e=W('l5','berjalan');return{world:{...NIGHT},cam:hand({pos:[lerp(1,-.6,smooth(lt/2.2)),1.5,9],look:[lerp(.9,-.7,smooth(lt/2.2)),1.9,2.6],fov:47,roll:.04},t),cards:[card(darso(t,{face:'sleep',...walk(t,2.6),turn:-1,L:[-400,-350],R:[-310,-300],armsTop:1}),[x,0,3.2],{tint:NT})],ov(g){O.zzz(g,t,[x,2.5,3.2])}}}}];
