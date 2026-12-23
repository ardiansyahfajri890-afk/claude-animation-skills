# Kartun 3D reference

World units are metres, y up, the camera looks towards -z. A character is about 2.0 m tall at scale 1 and always faces the camera.

## story.js
```js
export const SET='desa';                       // default set
export const extra=S=>({group,update(o){}});   // optional: props only this story needs, driven by world options
export const SHOTS=[{name:'...', b:3.1,        // b = end second; the start is the previous end
  cut:true,                                    // optional: hard cut into this shot instead of a whip
  snap:1,                                      // optional: no smoothing in this shot, switches stay switches
  f:(t,lt)=>({                                 // t = video time, lt = time in this shot. Pure function: no state, no Math.random (use rng(seed))
    set:'ruangan', world:{night:1,...},
    cam:hand({pos:[x,y,z],look:[x,y,z],fov:46,roll:-.04},t),
    cards:[card({fit:FIT.ibu,face:'shock',...idle(t)},[x,0,z],{s:1})],
    ov(g){O.label(g,'TAHUN 1895',540,300,t-1.2)},   // 2D on top, always in 1080x1920 units
    flash:.3 })}];
```
`shot.js`: `W(line,word)` word start (`W('l2',0)`, `W('l2','kapal')` = the first word that contains "kapal", `-1` = last), `We` word end, `L.l2.t0/t1`, `LINES`, `DUR`, `idle(t)`, `blink(t)`, `walk(t,stepsPerSecond)` (the legs step towards the side the card moves to), `cheer(t)`, `headHold(t)` (hands on head), `hand(cam,t,amount)`, `kick(cam,secondsSinceHit,metres)`, `NT`/`WARM` card tints for moonlight / lamp light.
`util.js`: `lerp inv clamp smooth in2 in3 out3 io3 back elastic kf rng noise1`. `inv(a,b,t)` = progress 0..1. `kf(t,[[t0,v0],[t1,v1,ease]])`.

Framing that works: one character medium `pos:[x,1.6,z+5]`, fov 46, look y 1.8; close `z+4`, look y 1.75 with fov 42; two characters `z+6`; wide `z+10..18`, look y 3-4.

## Characters: card(P, [x,y,z] feet, extra)
P: `fit`, `face`, `L`/`R` hand positions in px from the hips (590 px = 1 m, up is negative, the hips are .56 m above the feet; default `[-190,-40]`, raised `[300,-640]`, on hip `[-215,-150]`, chin `[70,-350]`), `al` length of both arms (330, enough for `[300,-640]`; 600+ reaches above the head, but then turn the elbow outward, `br:1` right or `bl:-1` left, or the arm disappears behind the head), `bl`/`br` elbow side (1/-1), `armsTop:1` arms in front of the face, `back:'L'` arm behind the body, `held:{R:['hammer',angle,arg]}`, `lean`, `head` (tilt), `hx hy`, `turn` -1..1, `lx ly` look, `crouch`, `legL legR` the feet as `[x,y]` (default `[-62,0]` and `[62,0]`), `noLegs`, `sweat` 0..1, `t`.
extra: `s` scale (children .7), `sx sy` squash, `roll`, `tint`, `order`, `cache:'key'` for still crowd figures (much faster: painted once per shot; same key = same look), `snap:1` no smoothing for this card, `still:1` no breathing or tiny hand movement, `id:'a'` a name of its own for someone whose clothes another person in the shot wears too, `on:'car',at:[x,y,z]` to ride on a set's anchor instead of a position.

- fit: `jaka boni boniB ayah ibu anak anakcewek kakek nenek petani tukang guru bos pedagang raja c0..c13` (crowd). New: `FIT.dokter={kind:'c',shirt,shirt2,pat:'batik|stripe|kerah|jas|celemek',pants,gamis:1,hat:'hair|panjang|sanggul|hijab|peci|udeng|cap|caping|helm|mahkota'|(g,P,r)=>{},hatc,glasses:1,beard:'#hex',stache:true,skin:[light,mid,shade],own:['talk'],draw:(g,P,w,h)=>{}}` (all optional except `kind`; no `skin` = white). `draw` paints on the shirt: 0,0 is the middle of the hips, up is negative, the collar is at about `-h`, the trousers cover everything below `-h*.2`. A lamp on the chest that lights up while the voice speaks: `own:['talk'],draw:(g,P,w,h)=>{g.beginPath();g.arc(0,-h*.5,30+20*(P.talk||0),0,7);g.fillStyle=P.talk>.5?'#ffd23e':'#8a94a6';g.fill()}`, and in the story `talk:t>W('l1',2)?1:0`
- face: `happy smile proud smug worry shock scream strain flat think relief dazed joy calm dead sleep angry sad`; `mouth:` overrides `smile flat frown wavy o scream grin teeth`
- held: `hammer thumb phone uang buku tongkat mik cangkul papan(text) kelapa flag balloon`. New: `PROPS.nama=(g,arg)=>{}`, 0,0 is the hand

## Overlay (`O.`)
`label(g,text,x,y,t,{bg,fg,edge,size,end})` `count(g,x,y,t,dur,from,to,v=>v+' m',{col,size,end})` `bubble(g,'dua\nbaris',x,y,[world point],t,{think:true,end})` `mark(g,x,y,'!',t,colour,scale,end)` `arrow(g,x0,y0,x1,y1,width,colour)` `gauge(g,t,value)` `confetti(g,t)` `speed(g,t,strength,1|-1)` speed lines rushing to the left / right, `sparks(g,[world],t)` `puff(g,[world],t)` dust, `zzz(g,t,[world])` `star` `drop`. `t` is seconds since it appears; negative = not yet visible. `end` is the second, counted like `t`, at which it is gone again (it shrinks just before); without it, it stays until the shot ends. `O.proj(x,y,z)` gives `[px,py,pixels per metre]` of a point in the world, to hang a drawing on it. Captions are automatic.

## World options (all sets)
`night` 0/1, `sun:[x,y,z]`, `sunI`, `hemiI`, `moon:[x,y,z]` direction, `lights:[[x,y,z,intensity,'#hex'],...]` (max 2, intensity 8-20), `focus:[x,y,z]` + `shadowR` when the action is far from the centre (shadows only fall inside that radius), `set`.

- **desa**: path along z=4, open yard round 0,0,3, houses, well at 1.2,-3.2, rice field x -30..-15 z -12..2, river x 15..21 with a bridge at z=4 (feet at y .9 mid-bridge).
- **ruangan**: `room:'rumah'|'kelas'|'warung'`, `wall`, `papan:'text'`, `meja:false`, `lampOn`. 11 x 7 m, camera z 6..9. Shopkeeper stands at `[x,.3,-1.9]`.
- **pasar_malam**: roller coaster with a loop, station, ferris wheel, stalls, crane. Options `H pinch gap car carDy trail crane winch crank bench boltDown lever opened plaza ferris station`, anchor `car`. See example/loop-tetes-air.

## A new set
`web/sets/kota.js`, then add it to `sets/index.js`:
```js
import {T,V,L} from '../stage.js';
export default S=>{const g=new T.Group(),{box,beam,wall}=S.tools(g);
  const gr=S.ground({paths:[{w:3,pts:[[-50,4],[0,4],[50,4]]}],clear:[[-8,-2,-8,-2]]});g.add(gr);
  g.add(S.landscape({gm:gr.userData.gm,trees:[[-12,-9,1.4]]}));
  g.add(S.at(S.house({wall:'#bfe0d2'}),-5,0,-5,.1));
  return{group:g,defaults:{},anchors:{},update(o){}}};
```
Kit: `house({w,h,d,wall,roof,door})` `palm({h,lean})` `table` `chair` `sign(text,{w,h,y,posts})` `stall(text,colour)` `fence(len)` `lamp(h)` `bulbs(a,b,{n,sag})` `bunting(a,b)` `water(w,d,colour)` `at(object,x,y,z,rotY,scale)`; `box(w,h,d,material,x,y,z,parent)`, `beam([a],[b],radius,material,parent)`, `wall(w,h,d,material,x,y,z,[[holeX,holeBottomY,holeW,holeH]])` a wall in one piece with openings for windows and doors, which may touch the ground or each other. In both x,y,z is the middle; holes use the same coordinates: `wall(6,3,.2,m,0,1.5,-4,[[0,0,1,2],[-2,1,1,1]])` stands on the ground with a door in the middle and a window at x -2, 1 m up; materials `L('#hex')`, `S.wood woodD post steel white yellow dark conc`; textures for `L('#fff',{map:...})`: `plankTex(base,dark,[repeatX,repeatY],planks)` `stripeTex(a,b,stripes)` `brickTex([repeatX,repeatY])` `signTex(text,w,h,background,[colours],{border})` `canvasTex`. Saturated colours, simple shapes, something at three depths. Flat single-sided shapes need `side:2`. `canvasTex(w,h,draw,repeat)` paints in w x h units and stores the picture twice as large. Boxes get a small bevel, round shapes enough sides; cylinders and balls with 6 sides or fewer, cones and discs with 8 or fewer stay angular. Plants and other things that stand there many times: `scatter(geometry,material,[[x,y,z,scale,rotY,heightFactor],...])`; `windy(material,S.wind,sway)` lets them sway, in metres at 1 m height (grass .4, trees .02); import both from stage.js. `clear:[[x0,x1,z0,z1]]` keeps grass away. Light that adds up (halo, trail): `new T.MeshBasicMaterial({color,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false})`. A cone of light under a lamp needs a picture that fades to black, or it looks like a glass tube; its narrow end belongs inside the lamp (`g`, `T` and `canvasTex` as above):
```js
const fade=canvasTex(8,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fff');q.addColorStop(1,'#000');c.fillStyle=q;c.fillRect(0,0,w,h)});
const cone=new T.Mesh(new T.CylinderGeometry(.1,1.1,3,48,1,true).translate(0,-1.5,0),new T.MeshBasicMaterial({color:'#ffd58a',map:fade,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false,side:2}));
cone.position.set(1.6,3.2,1);g.add(cone);   // S.lamp(3.2) stands at 1.6,0,1; by day: update(o){cone.visible=o.night>.5}
```

## audio.py
`music([(start,end,mood),...],bpm=126,key=0)` moods `day soft night tense work run`; change bpm (96-140) and key (-4..5) per video.
`put(fx,sound,second,gain,pan)`. Sounds and usual gain: `thud() .5` `thud(.3,90) .3` `clang(700) .2` `whoosh(.5) .4` `pop() .2` `ding() .2` `spark([84,88,91]) .12` `coin() .15` `boing() .16` `crunch() .4` `slide(from,to,seconds) .08` `rattle(sec,rate0,rate1) .25` `steps(n,gap) .25` `splash() .35` `water(sec) .12` `drum(n) .3` `cheer(sec) .3` `tak() .15` `clap() .2` `fail() .07`. `whip(t)`, `ending()` final chord, `finish()`.
