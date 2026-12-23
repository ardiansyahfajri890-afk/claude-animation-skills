// A (made-up) house behind a wall, on a quiet street. Pavement z .3..4.4 (feet y .1), road z 4.4..11, wall and gate on z=0, house at z=-9.
// Gate x -2.3..2.3 with bars you can look through from inside (camera z<0). World options: sign 'a'|'b' board over the gate, signY lift, flip angle, signs hidden when absent; banner; ticket:1 booth
import {T,V,L,canvasTex,signTex} from '../stage.js';import {rng,lerp,TAU} from '../util.js';
export default S=>{const g=new T.Group(),{box,beam}=S.tools(g);
  const gr=S.ground({paths:[],grass:[[1500,-14,14,-7,-1,.5,.9],[1800,-40,40,-24,-12,.8,1.3],[1500,-30,30,12.5,20,.7,1.2]],clear:[[-7,7,-14,-5],[-1.6,1.6,-14,0]]});g.add(gr);
  g.add(S.landscape({gm:gr.userData.gm,trees:[[-11,-8,1.3],[11.5,-9,1.5],[-15,-13,1.6],[16,-14,1.5],[-13,19,1.5],[2.5,21,1.5],[15,20,1.4],[-24,18,1.5],[25,18,1.5]]}));
  // road, pavement, path to the door
  const road=box(120,.06,6.6,L('#5d616e'),0,0,7.7);road.castShadow=false;for(let x=-36;x<38;x+=4)box(1.9,.02,.16,L('#f3efe2'),x,.04,7.7).castShadow=false;
  const pv=canvasTex(512,256,(c,w,h)=>{c.fillStyle='#d9cdb8';c.fillRect(0,0,w,h);const r=rng(5);for(let y=0;y<4;y++)for(let x=-1;x<8;x++){c.fillStyle=['#d3c4aa','#e2d6c0','#cdbb9f'][Math.floor(r()*3)];c.fillRect(x*64+(y%2)*32+2,y*64+2,60,60)}},[16,1]);
  box(120,.2,4.1,L('#fff',{map:pv}),0,0,2.35).castShadow=false;for(let x=-40;x<40;x+=2)box(1,.24,.22,L(x%4?'#f4f1ea':'#3a3a46'),x,0,4.5),box(1,.24,.22,L(x%4?'#3a3a46':'#f4f1ea'),x+1,0,4.5);
  box(2.6,.08,8,L('#c9b48f'),0,.02,-4).castShadow=false;box(120,.18,1.4,L('#d9cdb8'),0,0,11.7);
  // wall
  const plaster=canvasTex(1024,512,(c,w,h)=>{c.fillStyle='#f0e2c2';c.fillRect(0,0,w,h);const r=rng(8);for(let i=0;i<150;i++){c.globalAlpha=.05+r()*.07;c.fillStyle=r()>.5?'#fff8e6':'#b98f5e';c.beginPath();c.ellipse(r()*w,r()*h,20+r()*70,8+r()*26,r(),0,TAU);c.fill()}c.globalAlpha=1;c.strokeStyle='rgba(120,80,40,.35)';c.lineWidth=5;for(const y of[170,340]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}for(let y=0;y<3;y++)for(let x=0;x<4;x++){c.beginPath();c.moveTo(x*256+(y%2)*128,y*170);c.lineTo(x*256+(y%2)*128,y*170+170);c.stroke()}},[3,1]);
  const wm=L('#fff',{map:plaster}),cap=L('#a8482f'),base=L('#a58663');for(const s of[-1,1]){box(16,2.6,.36,wm,s*10.75,1.3,0);box(16,.4,.46,base,s*10.75,.2,0);box(16.1,.18,.62,cap,s*10.75,2.68,0);for(let x=6.6;x<19;x+=4){box(.5,2.95,.52,L('#e6d2a6'),s*x,1.47,0);box(.7,.18,.72,cap,s*x,3.02,0)}
    box(.72,3.3,.72,L('#e6d2a6'),s*2.7,1.65,0);box(.94,.2,.94,cap,s*2.7,3.38,0);const b=new T.Mesh(new T.SphereGeometry(.24,14,10),S._glow(new T.MeshBasicMaterial(),[6,4.4,2.4],[1,.95,.82]));b.position.set(s*2.7,3.7,0);g.add(b)}
  // gate
  {const m=S.dark,go=L('#e9b44c');for(const y of[.28,1.15,2.3])box(4.65,.09,.08,m,0,y,0);for(let i=0;i<14;i++){const x=-2.24+i*4.48/13,h=2.5+.28*Math.sin(i/13*Math.PI);beam([x,.12,0],[x,h,0],i%13?.026:.05,m);const t=new T.Mesh(new T.ConeGeometry(.06,.2,6),go);t.position.set(x,h+.08,0);g.add(t)}for(const x of[-1.12,1.12]){const r=new T.Mesh(new T.TorusGeometry(.26,.035,8,24),go);r.position.set(x,1.72,.0);g.add(r)}}
  // house: white walls, tiered joglo roof
  {const h=new T.Group();h.position.set(0,0,-10);g.add(h);const w=L('#fbf4e4'),rf=canvasTex(512,512,(c,W,H)=>{c.fillStyle='#b8492d';c.fillRect(0,0,W,H);for(let y=0;y<12;y++)for(let x=-1;x<13;x++){c.fillStyle=(x*7+y*5)%3?'rgba(60,10,0,.14)':'rgba(255,210,160,.18)';c.beginPath();c.roundRect(x*43+(y%2)*21,y*43,40,48,[0,0,18,18]);c.fill();c.strokeStyle='rgba(50,10,5,.45)';c.lineWidth=4;c.stroke()}},[4,2]),rm=L('#fff',{map:rf});
    box(12,.4,7,S.conc,0,.2,0,h);box(11,3.2,5,w,0,2,-.6,h);const tier=(r0,r1,hh,y)=>{const m=new T.Mesh(new T.CylinderGeometry(r1,r0,hh,4,1),rm);m.rotation.y=Math.PI/4;const q=new T.Group();q.add(m);q.scale.set(1,1,.62);q.position.set(0,y,0);m.castShadow=m.receiveShadow=true;h.add(q)};tier(10,6,1.3,4.1);tier(5.4,1.8,2.1,5.75);box(2.7,.22,1.3,L('#7d2f1d'),0,6.85,0,h);
    for(const x of[-5.2,-2.6,2.6,5.2]){beam([x,.4,3],[x,3.6,3],.15,S.wood,h);box(.5,.24,.5,S.conc,x,.5,3,h)}box(1.9,2.5,.12,L('#d08a48'),0,1.65,1.94,h);box(2.2,.16,.16,S.wood,0,2.98,1.96,h);box(.06,2.4,.14,S.dark,0,1.65,1.97,h);
    const win=S.windowM||(S.windowM=new T.MeshBasicMaterial({color:'#8fd0ee'}));for(const x of[-3.7,3.7]){const p=new T.Mesh(new T.PlaneGeometry(1.7,1.5),win);p.position.set(x,2.1,1.92);h.add(p);for(const[a,b,c,e]of[[1.9,.12,0,.8],[1.9,.12,0,-.8],[.12,1.7,.9,0],[.12,1.7,-.9,0],[.07,1.5,0,0]])box(a,b,.12,S.wood,x+c,2.1+e,1.95,h)}
    for(let i=0;i<3;i++)box(3,.14,.5,S.conc,0,.33-i*.12,3.7+i*.4,h)}
  // flag pole, palms, pots
  beam([-4.6,0,-3.4],[-4.6,6.2,-3.4],.055,S.white);const fl=new T.Group();fl.position.set(-4.55,5.6,-3.4);g.add(fl);const fm=[];for(const[c,y]of[['#d3232b',.28],['#ffffff',-.28]]){const p=new T.PlaneGeometry(1.7,.56,10,1);p.translate(.85,y,0);const m=new T.Mesh(p,L(c,{side:2}));m.castShadow=true;fl.add(m);fm.push(p)}
  for(const[x,z,h,l,r]of[[-8.6,-4,5.8,.9,.5],[8.4,-3.6,6.2,-1,0],[13.5,-6,6.6,.8,1]])g.add(S.at(S.palm({h,lean:l}),x,0,z,r));
  // the other side of the street
  for(const[x,w,wa,ro]of[[-9.5,5.4,'#bfe0d2','#a8432b'],[-2.6,5.2,'#f2c9a0','#8a5a33'],[5.2,5.6,'#f7efe0','#c8512f'],[12.6,5,'#cfe0f2','#a8432b']])g.add(S.at(S.house({w,wall:wa,roof:ro}),x,0,16,Math.PI));
  for(const x of[-10.5,10.5])g.add(S.at(S.lamp(4),x,0,-1.4));g.add(S.at(S.lamp(4),-6.2,.1,12.1));
  // board over the gate: two faces, turn it with flip
  const sg=new T.Group();g.add(sg);const mk=(tx,bg,fg,bo,ry)=>{const p=new T.Mesh(new T.PlaneGeometry(4.3,1.02),L('#fff',{map:signTex(tx,1214,288,bg,fg,{border:bo,fs:.5})}));p.rotation.x=ry;p.position.z=ry?-.09:.09;sg.add(p);return p};box(4.5,1.2,.15,S.woodD,0,0,0,sg);mk('KEDIAMAN PRESIDEN','#fff6e2',['#1c4fa8'],'#ffb91c',0);mk('TEMBOK RATAPAN SOLO','#fff6e2',['#d3232b','#1a1016','#d3232b'],'#e5303a',Math.PI);
  const chains=[];for(const s of[-1,1])chains.push(beam([s*1.8,2.3,0],[s*1.8,3.7,0],.06,S.dark));
  // ticket booth (for the shot that says it is NOT an attraction)
  const tk=S.stall('TIKET WISATA','#2f7fe0');tk.position.set(5.4,.1,1.4);tk.scale.setScalar(.82);g.add(tk);
  return{group:g,defaults:{shadowR:15,focus:[0,1.5,1]},update(o){sg.visible=!!o.sign;for(const c of chains)c.visible=sg.visible;sg.position.set(0,4.1+(o.signY||0),.1);sg.rotation.set((o.sign==='b'?Math.PI:0)+(o.flip||0),0,o.signR||0);tk.visible=!!o.ticket;
    const t=o.time||0;for(const p of fm){const a=p.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*3.4-t*6)*.13*a.getX(i));a.needsUpdate=true}}}};
