// STARTER: one plain shot per spoken line, so a new project renders at once. Replace it with a real story (see REFERENCE.md and example/).
import {L,LINES,W,We,DUR,blink,idle,walk,NT,WARM,hand,kick,cheer,headHold,card} from './shot.js';import {clamp,lerp,inv,smooth,out3,in2,in3,io3,back,elastic,kf,noise1,rng,TAU} from './util.js';import {FIT} from './cast.js';import * as O from './overlay.js';
export const SET='desa';
const faces=['happy','think','shock','proud'];
export const SHOTS=LINES.map((l,i)=>({name:l.id,b:LINES[i+1]?LINES[i+1].t0-.05:DUR+1,f:(t,lt)=>({cam:hand({pos:[-1.2+(i%2)*.8,1.7,9-lt*.12],look:[-.9,1.8,3],fov:44,roll:i%2?.03:-.03},t),cards:[card({fit:FIT.jaka,face:faces[i%4],...idle(t)},[-1,0,3.6])]})}));
