// Old stone wall and a wide stone square in warm light (Yerusalem). Wall on z=-2, feet y 0, people stand z -1..4.
import {T,L,canvasTex} from '../stage.js';import {rng,lerp,TAU} from '../util.js';
export default S=>{const g=new T.Group(),{box}=S.tools(g),r=rng(12),cols=['#e6d0a0','#dcc290','#efdcb2','#d2b67f','#e9d6aa'];
  const fl=canvasTex(1024,1024,(c,w)=>{c.fillStyle='#b39c74';c.fillRect(0,0,w,w);const q=rng(3);for(let y=0;y<8;y++)for(let x=-1;x<6;x++){c.fillStyle=['#e2d0a8','#d8c498','#ead9b5'][Math.floor(q()*3)];c.beginPath();c.roundRect(x*200+(y%2)*100+4,y*128+4,192,120,8);c.fill()}},[9,9]);
  const f=new T.Mesh(new T.PlaneGeometry(120,120),L('#fff',{map:fl}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;g.add(f);
  box(60,16,1,L('#8d7650'),0,8,-2.75);let y=0;for(let j=0;y<14.5;j++){const h=j<7?1.05:.62;let x=-22+(j%2)*.7;while(x<22){const w=(j<7?1.7:.9)+r()*(j<7?1.1:.5);const b=box(w-.07,h-.07,.7,S['_st'+Math.floor(r()*5)]||(S['_st'+j%5]=L(cols[j%5])),x+w/2,y+h/2,-2.2+r()*.09);b.material=L(cols[Math.floor(r()*5)]);x+=w}y+=h}
  const bu=L('#6f9a3a');for(const[x,yy,s]of[[-5.4,6.4,.5],[3.4,7.4,.65],[7.8,5.3,.45],[-1.2,8.6,.5],[-9,8.4,.6]])for(let i=0;i<7;i++){const m=new T.Mesh(new T.IcosahedronGeometry(s*(.4+r()*.4),0),bu);m.position.set(x+(r()-.5)*s*1.8,yy-r()*s*1.3,-1.75+r()*.2);m.castShadow=true;g.add(m)}
  return{group:g,defaults:{sun:[-.7,.85,.75],focus:[0,2,0],shadowR:16},update(){}}};
