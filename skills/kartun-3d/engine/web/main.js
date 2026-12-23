import * as T from './lib/three.module.min.js';
import {Stage} from './stage.js';import {SETS} from './sets/index.js';import {person,CW,CH,PXM} from './cast.js';import * as ST from './story.js';const {SHOTS,SET}=ST;import {frameOf} from './shot.js';import {captions,setProj} from './overlay.js';import {DUR} from './timing.js';import {clamp} from './util.js';
const W=1080,H=1920,SC=+(new URLSearchParams(location.hash.slice(1)).get('s')||1);
await document.fonts.load('80px ArchivoBlack');
const out=document.getElementById('out'),g2=out.getContext('2d'),glc=document.createElement('canvas');
const R=new T.WebGLRenderer({canvas:glc,antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W*SC,H*SC,false);R.outputColorSpace=T.LinearSRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.autoClear=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,W/H,.1,900),world=new Stage(scene);world.register(SETS);if(ST.extra){world.extra=ST.extra(world);world.g.add(world.extra.group)}const frame=frameOf(SHOTS);window.INFO={shots:SHOTS.map((s,i)=>({i:i+1,a:s.a,b:s.b,name:s.name||''})),sets:Object.keys(SETS)};
// ---- card pool -----
const pool=[];const geo=new T.PlaneGeometry(CW/PXM,CH/PXM);geo.translate(0,CH/PXM/2-96/PXM,0);
const mkCard=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;tx.premultiplyAlpha=true;const m=new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.03,side:2,premultipliedAlpha:true,fog:false});const me=new T.Mesh(geo,m);me.castShadow=true;me.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.5,side:2});scene.add(me);return{c,g:c.getContext('2d'),tx,m,me}};
const cache=new Map();
function paint(k,P,sc){k.g.setTransform(1,0,0,1,0,0);k.g.clearRect(0,0,k.c.width,k.c.height);k.g.setTransform(sc,0,0,sc,CW/2*sc,(CH-96)*sc);person(k.g,P);k.tx.needsUpdate=true}
function cards(list){let n=0;const used=new Set();for(const c of list){let k;if(c.cache){k=cache.get(c.cache);if(!k){k=mkCard(512,512);paint(k,c.P,512/CW);cache.set(c.cache,k)}used.add(k)}else{k=pool[n]||(pool[n]=mkCard(CW,CH));n++;paint(k,c.P,1)}
  const me=k.me;me.visible=true;const s=c.s||1;me.scale.set(s*(c.sx||1)*(c.flip?-1:1),s*(c.sy||1),1);
  if(c.on){const a=c.at||[0,0,0],o=world.anchor(c.on);o.updateWorldMatrix(true,false);o.getWorldQuaternion(me.quaternion);me.position.set(a[0],a[1],a[2]||0).applyMatrix4(o.matrixWorld)}
  else{me.position.set(...c.pos);me.rotation.set(0,Math.atan2(cam.position.x-c.pos[0],cam.position.z-c.pos[2])*(c.face??1),c.roll||0,'YXZ')}
  const t=c.tint||[1,1,1];k.m.color.setRGB(t[0],t[1],t[2]);me.renderOrder=c.order||0}
  for(let i=n;i<pool.length;i++)pool[i].me.visible=false;for(const k of cache.values())if(!used.has(k))k.me.visible=false}
// ---- post -----
const RT=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,...o});const w=W*SC,h=H*SC,main=RT(w,h,{samples:4}),b1=RT(w/4,h/4),b2=RT(w/4,h/4),b3=RT(w/12,h/12),b4=RT(w/12,h/12);
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fsq=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
const mB=fsq({t:{value:null},p:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;c+=min(texture2D(t,v+o*p).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.7,l),1.);}');
const mG=fsq({t:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;float s=.2;for(int i=1;i<7;i++){float w=.2*exp(-float(i*i)/14.);c+=(texture2D(t,v+d*float(i)).rgb+texture2D(t,v-d*float(i)).rgb)*w;s+=2.*w;}gl_FragColor=vec4(c/s,1.);}');
const mC=fsq({t:{value:null},a:{value:null},b:{value:null},whip:{value:new T.Vector2()},ex:{value:1},night:{value:0},fl:{value:0},time:{value:0}},`uniform sampler2D t,a,b;uniform vec2 whip;uniform float ex,night,fl,time;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 tone(vec3 x){vec3 y=max(x-.62,0.);return min(x,vec3(.62))+.38*(1.-exp(-y/.38));}void main(){vec3 c=vec3(0.);if(dot(whip,whip)>1e-7){for(int i=0;i<18;i++){vec2 q=v+whip*(float(i)/17.-.5+(h(v*900.)-.5)/17.);q=1.-abs(1.-mod(q,2.));c+=texture2D(t,q).rgb;}c/=18.;}else c=texture2D(t,v).rgb;
 c+=texture2D(a,v).rgb*.42+texture2D(b,v).rgb*.55;c*=ex;float l=dot(c,vec3(.25,.65,.1));c=max(mix(vec3(l),c,1.1),0.);c=tone(c);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.28);vec2 q=v-.5;c*=1.-dot(q,q)*mix(.32,.62,night);c+=(h(v*vec2(1080.,1920.)+time)-.5)*.018;c=mix(c,vec3(1.,.98,.92),fl);gl_FragColor=vec4(c,1.);}`);
const qs=new T.Scene(),qm=new T.Mesh(new T.PlaneGeometry(2,2),mC),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);qm.frustumCulled=false;qs.add(qm);const pass=(m,rt)=>{qm.material=m;R.setRenderTarget(rt);R.render(qs,oc)};
const blur=(a,b,x,n=1)=>{for(let i=0;i<n;i++){mG.uniforms.t.value=a.texture;mG.uniforms.d.value.set(x/a.width,0);pass(mG,b);mG.uniforms.t.value=b.texture;mG.uniforms.d.value.set(0,x/a.height);pass(mG,a)}};
window.renderAt=t=>{const f=frame(t,world);world.update({time:t,...f.world},f.set||f.world.set||SET);const c=f.cam;cam.fov=c.fov;cam.position.set(...c.pos);cam.up.set(0,1,0);cam.lookAt(...c.look);if(c.roll)cam.rotateZ(c.roll);cam.updateProjectionMatrix();cam.updateMatrixWorld();world.sky.position.copy(cam.position);
  cards(typeof f.cards==='function'?f.cards():f.cards||[]);R.setRenderTarget(main);R.render(scene,cam);
  mB.uniforms.t.value=main.texture;mB.uniforms.p.value.set(1/w,1/h);pass(mB,b1);mB.uniforms.p.value.set(1/w,1/h);blur(b1,b2,1.1);mG.uniforms.t.value=b1.texture;mG.uniforms.d.value.set(1/b1.width,0);pass(mG,b3);blur(b3,b4,1.3,2);
  const u=mC.uniforms;u.t.value=main.texture;u.a.value=b1.texture;u.b.value=b3.texture;u.whip.value.set(f.whip||0,0);u.ex.value=f.ex||1;u.night.value=f.world.night||0;u.fl.value=f.flash||0;u.time.value=t%7;pass(mC,null);
  g2.setTransform(1,0,0,1,0,0);g2.drawImage(glc,0,0,W,H);const pv=new T.Vector3();setProj((x,y,z)=>{pv.set(x,y,z).project(cam);const d=cam.position.distanceTo(new T.Vector3(x,y,z));return[(pv.x+1)/2*W,(1-pv.y)/2*H,H/2/Math.tan(cam.fov*Math.PI/360)/d,pv.z<1]});if(f.ov){g2.save();f.ov(g2);g2.restore()}captions(g2,t)};
window.grab=(q=.95)=>out.toDataURL('image/jpeg',q);window.DUR=DUR;window.ready=true;
if(!navigator.webdriver){const a=document.getElementById('a');let run=false;window.renderAt(0);out.onclick=()=>{run=!run;run?a.play():a.pause();const k=()=>{if(!run)return;window.renderAt(clamp(a.currentTime,0,DUR-.01));requestAnimationFrame(k)};k()}}
