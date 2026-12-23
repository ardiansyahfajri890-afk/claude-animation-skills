// The renderer. One frame = pose the world -> 3D picture (HDR, 4x anti-aliased) -> contact shadows, glow, colour -> 2D drawings and captions on top.
// URL hash: w output width (1440 = 1440x2560) | s 3D resolution relative to the output | fps what the shutter is tuned for | blur open shutter, 0..1 of a frame (.5)
import * as T from './lib/three.module.min.js';
// Everything is lit in linear light but stored as sqrt(c/(1+max)): edges then blend in even visual steps, so 4x anti-aliasing looks smooth on ink outlines against a bright sky.
const PACK='sqrt(c/(1.+max(c.r,max(c.g,c.b))))',DEC='vec3 dec(vec3 y){y*=y;return y/max(1.-max(y.r,max(y.g,y.b)),.004);}';
T.ShaderChunk.premultiplied_alpha_fragment='{vec3 c=max(gl_FragColor.rgb,0.);gl_FragColor.rgb='+PACK+';}\n'+T.ShaderChunk.premultiplied_alpha_fragment;
T.ShaderMaterial.prototype.onBeforeCompile=function(s){if(!this.userData.raw&&!s.fragmentShader.includes('premultiplied_alpha_fragment'))s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(/,'void main0(')+`\nvoid main(){main0();vec3 c=max(gl_FragColor.rgb,0.);gl_FragColor.rgb=${PACK};}`};
// once per set: additive glow in this form keeps the brighter of the two instead of adding up; the wide ground is drawn late
const tame=g=>{if(!g.userData.tame){g.userData.tame=1;g.traverse(o=>{const p=o.geometry&&o.geometry.parameters;if(p&&o.geometry.type==='PlaneGeometry'&&p.width*p.height>5000&&!o.renderOrder)o.renderOrder=5e3;for(const m of[].concat(o.material||[]))if(m.blending===T.AdditiveBlending){m.blending=T.CustomBlending;m.blendEquation=T.MaxEquation;m.premultipliedAlpha=true}})}};
import {prepare,nearFirst,depthMap,SunShadow,cellGeo,cut,CELLS} from './fast.js';import {Stage} from './stage.js';import {SETS} from './sets/index.js';import {person,CW,CH,PXM} from './cast.js';import * as ST from './story.js';import {frameOf} from './shot.js';import {captions,setProj,setCuts} from './overlay.js';import {DUR} from './timing.js';import {clamp} from './util.js';
const {SHOTS,SET}=ST,Q=new URLSearchParams(location.hash.slice(1)),num=(k,d)=>Q.has(k)?+Q.get(k):d;
const W=1080,H=1920,OW=Math.round(num('w',1440)/18)*18,OH=OW*16/9,K=OW/W,SC=num('s',1),FPS=num('fps',60),SHUT=num('blur',.5)/FPS,w=Math.round(OW*SC),h=Math.round(OH*SC);
await document.fonts.load('80px ArchivoBlack');
// 2D contexts draw in 1080x1920 units whatever the output size; canvas shadows ignore the transform, so they are scaled here
const sharp=g=>{for(const p of['shadowBlur','shadowOffsetX','shadowOffsetY']){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,p);Object.defineProperty(g,p,{get(){return d.get.call(this)/K},set(v){d.set.call(this,v*K)}})}return g};
const canvas=(a,b,o)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return[c,c.getContext('2d',o)]};
const out=document.getElementById('out');out.width=OW;out.height=OH;const g2=sharp(out.getContext('2d',{alpha:false,willReadFrequently:true}));
const glc=document.createElement('canvas'),R=new T.WebGLRenderer({canvas:glc,antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(w,h,false);R.outputColorSpace=T.LinearSRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setClearColor(0,0);
R.setOpaqueSort(nearFirst);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,W/H,.1,900),world=new Stage(scene);world.sky.renderOrder=1e4;world.sun.shadow.map=depthMap(R,world.sun.shadow.mapSize.x);new SunShadow(R);world.register(SETS);if(ST.extra){world.extra=ST.extra(world);world.g.add(world.extra.group)}
const frame=frameOf(SHOTS);setCuts(SHOTS.slice(1).filter(s=>!s.cut).map(s=>s.a));
// key and src tell the render driver which shots changed since the last render
window.INFO={w:OW,h:OH,dur:DUR,shots:SHOTS.map((s,i)=>({i:i+1,a:s.a,b:s.b,name:s.name||'',src:String(s.f),key:JSON.stringify([s,!!(SHOTS[i+1]||{}).cut],(k,v)=>typeof v==='function'?String(v):v)})),sets:Object.keys(SETS)};
// ---- characters: a canvas each, just large enough that one canvas pixel is never bigger than a screen pixel -----
const SIZES=[384,512,768,1024,1280,1536,1920,2304,2688,3072,3584],pools=new Map(),crowd=new Map();let live=[];
const geo=new T.PlaneGeometry(CW/PXM,CH/PXM,CELLS,CELLS);geo.translate(0,CH/PXM/2-96/PXM,0);geo.computeBoundingSphere();
const CARDV='varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',CARDF=(skip,out)=>`uniform sampler2D map;uniform vec3 tint;varying vec2 q;void main(){vec4 t=texture2D(map,q);if(${skip})discard;vec3 c=t.rgb/t.a;c=mix(pow(c*.9478673+.0521327,vec3(2.4)),c*.0773994,vec3(lessThanEqual(c,vec3(.04045))))*tint;gl_FragColor=${out};}`;
// A card is drawn in two parts: the solid inside like any other object, then the soft edge blended over whatever stands behind it, so two people who
// overlap never show a bright seam. Alpha 0 in the picture marks "a drawing, not the world" for the contact shadows.
const mkCard=(n,mip)=>{const[c,g]=canvas(n,n,{willReadFrequently:true}),tx=new T.CanvasTexture(c);tx.premultiplyAlpha=true;tx.anisotropy=4;if(!mip){tx.generateMipmaps=false;tx.minFilter=T.LinearFilter}
  const uniforms={map:{value:tx},tint:{value:new T.Vector3(1,1,1)}},o={uniforms,vertexShader:CARDV,side:2,userData:{raw:1}},me=new T.Group();
  const core=new T.Mesh(cellGeo(geo),new T.ShaderMaterial({...o,fragmentShader:CARDF('t.a<.9',`vec4(${PACK},0.)`)}));core.renderOrder=-1;core.castShadow=true;Object.assign(core.material,{map:tx,alphaTest:.5});  // three.js copies these two to the shadow material
  core.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.5,side:2});
  const rim=new T.Mesh(cellGeo(geo),new T.ShaderMaterial({...o,fragmentShader:CARDF('t.a<.02||t.a>=.9',`vec4(${PACK}*t.a,t.a)`),transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}));
  me.add(core,rim);scene.add(me);return{c,g,n,tx,me,core,rim,grow:mip?2:1,tint:uniforms.tint.value}};
const drop=k=>{scene.remove(k.me);k.tx.dispose();k.core.material.dispose();k.rim.material.dispose();k.core.customDepthMaterial.dispose();k.core.geometry.dispose();k.rim.geometry.dispose()};
const draw=(g,n,P,add)=>{const s=n/CW;if(!add){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,n,n)}g.setTransform(s,0,0,s,n/2,(CH-96)*s);person(g,P)};
let tmp;function paint(k,Ps){if(Ps.length===1)draw(k.g,k.n,Ps[0]);else{                               // a fast arm: the average of the poses it passes through
    if(!tmp||tmp[0].width!==k.n)tmp=canvas(k.n,k.n,{willReadFrequently:true});const g=k.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,k.n,k.n);g.globalCompositeOperation='lighter';g.globalAlpha=1/Ps.length;for(const P of Ps){draw(tmp[1],k.n,P);g.drawImage(tmp[0],0,0)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}k.tx.needsUpdate=true;cut(k.core.geometry,k.rim.geometry,(g,n)=>{for(const P of Ps)draw(g,n,P,true)},Ps.length>1,k.grow)}
const v3=new T.Vector3(),where=c=>{if(c.on){const a=c.at||[0,0,0],o=world.anchor(c.on);o.updateWorldMatrix(true,false);return v3.set(a[0],a[1],a[2]||0).applyMatrix4(o.matrixWorld)}return v3.set(...c.pos)};
function cards(f,t,sub){for(const k of live)k.me.visible=false;live=[];const used={},twins={};const px=h/2/Math.tan(cam.fov*Math.PI/360);
  for(const c of f.cards){const p=where(c),s=c.s||1,need=px/Math.max(.5,p.distanceTo(cam.position))*s*Math.max(c.sx||1,c.sy||1)*CW/PXM*1.06,n=SIZES.find(z=>z>=need)||SIZES[SIZES.length-1];let k;
    if(c.cache){const q=f.shot+'|'+c.cache,id=q+'#'+(twins[q]=(twins[q]||0)+1);k=crowd.get(id);if(!k||k.n<n){if(k)drop(k);k=mkCard(n,true);crowd.set(id,k);paint(k,[{...(still(f.shot,c.cache)||c.P),blink:0}])}}
    else{let l=pools.get(n);if(!l)pools.set(n,l=[]);const j=used[n]=(used[n]||0)+1;k=l[j-1]||(l[j-1]=mkCard(n));paint(k,sub&&sub.get(c.key)||[c.P])}
    const me=k.me;me.visible=true;live.push(k);me.scale.set(s*(c.sx||1)*(c.flip?-1:1),s*(c.sy||1),1);me.position.copy(p);
    if(c.on)world.anchor(c.on).getWorldQuaternion(me.quaternion);else me.rotation.set(0,Math.atan2(cam.position.x-c.pos[0],cam.position.z-c.pos[2])*(c.face??1),c.roll||0,'YXZ');
    if(c.cache&&!c.on&&!c.still){const q=c.pos[0]*3.1+c.pos[2]*1.7;me.scale.y*=1+.007*Math.sin(t*2.1+q);me.rotation.z+=.006*Math.sin(t*1.3+q*1.7)}      // a crowd breathes a little
    k.tint.set(...(c.tint||[1,1,1]));k.rim.renderOrder=c.order||0}}
// a cached crowd figure is painted once per shot, always from the first frame it appears in, so every render worker paints the same picture
const firsts=new Map();function still(i,key){const id=i+'|'+key;if(!firsts.has(id)){const S=SHOTS[i];let P=null;for(let t=S.a+1e-4;t<S.b&&!P;t+=.1){const f=S.f(t,t-S.a),l=typeof f.cards==='function'?[]:f.cards||[];P=l.find(c=>c.cache===key)?.P||null}firsts.set(id,P)}return firsts.get(id)}
let shotNow=-1;const tidy=i=>{if(i===shotNow)return;shotNow=i;for(const[id,k]of crowd)if(!id.startsWith(i+'|')){drop(k);crowd.delete(id)}};
// ---- one pose of everything -----
function pose(f,t,sub){world.update({time:t,...f.world},f.set||f.world.set||SET);tame(world.cur.group);const c=f.cam;cam.fov=c.fov;cam.position.set(...c.pos);cam.up.set(0,1,0);cam.lookAt(...c.look);if(c.roll)cam.rotateZ(c.roll);
  if(f.swing)cam.rotateY(-Math.atan(2*f.swing*Math.tan(cam.fov*Math.PI/360)*W/H));cam.updateProjectionMatrix();cam.updateMatrixWorld();world.sky.position.copy(cam.position);if(typeof f.cards==='function')f.cards=f.cards();cards(f,t,sub)}
// ---- passes -----
const RT=(a,b,o={})=>new T.WebGLRenderTarget(Math.round(a),Math.round(b),{type:T.HalfFloatType,depthBuffer:false,...o}),LD={type:T.UnsignedByteType};
const main=RT(w,h,{samples:4,depthBuffer:true,depthTexture:new T.DepthTexture(w,h)}),b1=RT(270,480),b2=RT(270,480),b3=RT(90,160),b4=RT(90,160),a1=RT(w/2,h/2),a2=RT(w/2,h/2);let acc,l1,l2;
const vs='varying vec2 v;uniform float up;void main(){v=uv;gl_Position=vec4(position.x,position.y*(up<0.?-1.:1.),0.,1.);}',fsq=(u,f,o={})=>new T.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),vertexShader:vs,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false,side:2,userData:{raw:1},...o});
const V2=()=>new T.Vector2(),HASH='float hs(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
const mAdd=fsq({t:null,k:1},'uniform sampler2D t;uniform float k;void main(){gl_FragColor=texelFetch(t,ivec2(gl_FragCoord.xy),0)*k;}',{transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor});
const mB=fsq({t:null,p:V2()},DEC+'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<16;i++){vec2 o=(vec2(i&3,i>>2)-1.5)*.25;c+=min(dec(texture2D(t,v+o*p).rgb),vec3(6.));}c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.7,l),1.);}');
const bell=i=>Math.exp(-i*i/14),BELL=1+2*[1,2,3,4,5,6].reduce((s,i)=>s+bell(i),0),mG=fsq({t:null,d:V2()},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*'+(1/BELL).toFixed(7)+';'+[1,3,5].map(i=>{const p=bell(i),q=bell(i+1),o=((i*p+(i+1)*q)/(p+q)).toFixed(6);return`c+=(texture2D(t,v+d*${o}).rgb+texture2D(t,v-d*${o}).rgb)*${((p+q)/BELL).toFixed(7)};`}).join('')+'gl_FragColor=vec4(c,1.);}');   // 13 reads done as 7: one read between two pixels gives both
const mAll=fsq({a:null,b:null},'uniform sampler2D a,b;void main(){gl_FragColor=vec4(texture2D(a,v).rgb*.42+texture2D(b,v).rgb*.55,1.);}');
// contact shadows: how much of the half-metre around a point is filled by other things. 16 rotations in a 4x4 tile, which the 4x4 blur after it averages out completely
// (this picture is half size; it reads the depth of whole pixels, texel 2x,2y for its own pixel x,y, never a point between two of them)
const mA=fsq({z:null,m:null,k:V2(),px:V2(),c:V2()},`uniform highp sampler2D z;uniform sampler2D m;uniform vec2 k,px,c;vec3 at(ivec2 q){q=clamp(q,ivec2(0),textureSize(z,0)-1);float d=c.x*c.y/((c.y-c.x)*texelFetch(z,q,0).r-c.y);return vec3(((vec2(q)+.5)*px*2.-1.)*k*-d,d);}
 void main(){ivec2 h=ivec2(gl_FragCoord.xy)*2;vec3 p=at(h);gl_FragColor=vec4(1.,p.z,0.,1.);if(p.z<-40.||texelFetch(m,h,0).a==0.)return;vec3 a=at(h+ivec2(1,0))-p,b=p-at(h-ivec2(1,0)),e=at(h+ivec2(0,1))-p,f=p-at(h-ivec2(0,1));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(e.z)<abs(f.z)?e:f));
 const float R=.45;ivec2 g=ivec2(gl_FragCoord.xy)&3;float r=clamp(R/(2.*k.y*-p.z),.004,.11),w=float((g.x*4+g.y*7+(g.x^g.y)*2)&15)*.392699,s=0.,o=p.z*.0014-.010;vec2 u=vec2(cos(w),sin(w)),S=vec2(k.y/k.x,1.)*r/px;
 #define T(X,Y) {vec3 d=at(h+ivec2(floor(vec2(X*u.x-Y*u.y,Y*u.x+X*u.y)*S+.5)))-p;float l=dot(d,d),m=max(1.-l/(R*R),0.);s+=m*m*max(dot(d,n)+o,0.)/(l+.003);}
 T(0.037071,0.047178)T(-0.119357,0.106555)T(-0.184982,-0.182706)T(0.236406,-0.271500)T(0.365190,0.279708)T(-0.311943,0.465072)T(-0.570112,-0.332525)T(0.340955,-0.679227)T(0.791297,0.336823)T(-0.319815,0.905162)
 gl_FragColor.r=1.-min(s*.026,.8);}`);
const mAB=fsq({t:null,d:V2()},`uniform sampler2D t;uniform vec2 d;void main(){ivec2 g=ivec2(gl_FragCoord.xy),m=textureSize(t,0)-1;float p=texelFetch(t,g,0).g,s=0.,w=0.;for(int i=0;i<4;i++){vec2 q=texelFetch(t,clamp(g+ivec2(d)*(i-1),ivec2(0),m),0).rg;float k=max(.001,1.-abs(q.g-p)*7./max(1.,-p*.22));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,p,0.,1.);}`);
const mC=fsq({t:null,a:null,o:null,up:1,ex:1,night:0,fl:0,tk:0},DEC+HASH+`uniform sampler2D t,a,o;uniform float ex,night,fl,tk;vec3 tone(vec3 x){vec3 y=max(x-.62,0.);return min(x,vec3(.62))+.38*(1.-exp(-y/.38));}
 void main(){vec2 px=floor(v*vec2(textureSize(t,0)));vec4 s=texelFetch(t,ivec2(px),0);vec3 c=dec(s.rgb);float k=mix(1.,texture2D(o,v).r,clamp(s.a,0.,1.));c*=mix(vec3(.16,.11,.20),vec3(1.),k);c+=texture2D(a,v).rgb;c*=ex;float l=dot(c,vec3(.25,.65,.1));c=max(mix(vec3(l),c,1.1),0.);c=tone(c);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.28);vec2 q=v-.5;c*=1.-dot(q,q)*mix(.32,.62,night);c=mix(c,vec3(1.,.98,.92),fl);gl_FragColor=vec4(c+(hs(px+.5+tk)-.5)/255.,1.);}`);
// whip pan: labels travel with the picture, then the whole picture is smeared along the swing (two passes, so the streaks have no steps)
const mO=fsq({t:null,o:null},'uniform sampler2D t,o;void main(){vec4 q=texture2D(o,v);gl_FragColor=vec4(texture2D(t,v).rgb*(1.-q.a)+q.rgb,1.);}');
const mW=fsq({t:null,d:0,up:1},'uniform sampler2D t;uniform float d;void main(){vec3 c=vec3(0.);for(int i=0;i<14;i++){float x=1.-abs(1.-mod(v.x+d*((float(i)+.5)/14.-.5),2.));c+=texture2D(t,vec2(x,v.y)).rgb;}gl_FragColor=vec4(c/14.,1.);}');
const qs=new T.Scene(),qm=new T.Mesh(new T.PlaneGeometry(2,2),mC),oc=new T.OrthographicCamera(-1,1,1,-1,0,1);qm.frustumCulled=false;qs.add(qm);
const pass=(m,rt,u={},clear=true)=>{for(const k in u){const x=m.uniforms[k];if(x.value&&x.value.isVector2)x.value.set(...u[k]);else x.value=u[k]}qm.material=m;R.setRenderTarget(rt);R.autoClear=clear;R.render(qs,oc);R.autoClear=true};
const blur=(a,b,x,n=1)=>{for(let i=0;i<n;i++){pass(mG,b,{t:a.texture,d:[x/a.width,0]});pass(mG,a,{t:b.texture,d:[0,x/a.height]})}};
const scenePass=()=>{prepare(scene,cam,world.sun);R.setRenderTarget(main);R.render(scene,cam)};
// ---- open shutter: how far do things travel on screen while it is open? -----
const cA=new T.PerspectiveCamera(),cB=new T.PerspectiveCamera(),pA=new T.Vector3(),pB=new T.Vector3();
const aim=(c,f)=>{const k=f.cam;c.fov=k.fov;c.aspect=W/H;c.near=.1;c.far=900;c.position.set(...k.pos);c.up.set(0,1,0);c.lookAt(...k.look);if(k.roll)c.rotateZ(k.roll);c.updateProjectionMatrix();c.updateMatrixWorld()};
const apart=(a,b)=>{pA.set(...a).project(cA);pB.set(...b).project(cB);if(pA.z>1||pB.z>1||Math.abs(pA.x)>1.3||Math.abs(pA.y)>1.2)return 0;return Math.hypot((pA.x-pB.x)*w,(pA.y-pB.y)*h)/2};
const boxes=()=>{const m=new Map();world.cur.group.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh){o.updateWorldMatrix(true,false);const s=o.geometry.boundingSphere||(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere);m.set(o,[0,1,2].map(i=>pA.copy(s.center).setComponent(i,s.center.getComponent(i)+s.radius).applyMatrix4(o.matrixWorld).toArray()))}});return m};
// a kick() shakes the camera hard; only a third of that is smeared, so the moment of impact stays readable
const calm=(q,f)=>{const a=q.cam,x=((f.cam.kx||0)-(a.kx||0))*.65,y=((f.cam.ky||0)-(a.ky||0))*.65;return x||y?{...q,cam:{...a,look:[a.look[0]+x,a.look[1]+y,a.look[2]]}}:q};
function travel(A,B,tA,tB){aim(cA,A);aim(cB,B);let m=0;const d=Math.hypot(...A.cam.pos.map((x,i)=>x-A.cam.look[i]));
  for(const[x,y]of[[0,0],[-.8,-.7],[.8,.7],[-.8,.7],[.8,-.7]])for(const z of[d,d*3]){const p=pB.set(x,y,.5).unproject(cA).sub(cA.position).normalize().multiplyScalar(z).add(cA.position).toArray();m=Math.max(m,apart(p,p))}
  if(Array.isArray(A.cards)&&Array.isArray(B.cards)){const by=new Map(B.cards.map(c=>[c.key,c]));for(const a of A.cards){const b=by.get(a.key);if(a.key&&b&&a.pos&&b.pos&&Math.hypot(...a.pos.map((x,i)=>x-b.pos[i]))<.6)for(const y of[0,1.8])m=Math.max(m,apart([a.pos[0]-Math.sin(a.roll||0)*y,a.pos[1]+y*(a.s||1)*(a.sy||1),a.pos[2]],[b.pos[0]-Math.sin(b.roll||0)*y,b.pos[1]+y*(b.s||1)*(b.sy||1),b.pos[2]]))}}
  if(JSON.stringify(A.world)!==JSON.stringify(B.world)){const st=A.set||A.world.set||SET;world.update({time:tA,...A.world},st);const p=boxes();world.update({time:tB,...B.world},st);for(const[o,b]of boxes()){const a=p.get(o);if(a)for(let i=0;i<3;i++)if(a[i][0]!==b[i][0]||a[i][1]!==b[i][1]||a[i][2]!==b[i][2])m=Math.max(m,apart(a[i],b[i]))}}
  return m}
// poses a character passes through while the shutter is open, when its hands or head move fast enough to see
function limbs(f,i,t){if(!Array.isArray(f.cards))return null;const F=[-.4,-.2,0,.2,.4].map(k=>k?frame(t+k*SHUT,i):f),M=F.map(x=>new Map(x.cards.map(c=>[c.key,c]))),px=h/2/Math.tan(f.cam.fov*Math.PI/360),r=new Map();
  for(const c of f.cards){if(!c.key||c.cache)continue;const L=M.map(m=>m.get(c.key));if(L.some(x=>!x))continue;const a=L[0].P,b=L[4].P,dist=c.pos?Math.hypot(...c.pos.map((x,j)=>x-f.cam.pos[j])):6,q=px/dist/PXM*(c.s||1);
    const go=Math.max(...['L','R','legL','legR'].map(k=>a[k]&&b[k]?Math.hypot(a[k][0]-b[k][0],a[k][1]-b[k][1]):0),Math.abs((a.head||0)-(b.head||0))*400,Math.abs((a.lean||0)-(b.lean||0))*700)*q*1.25;if(go>5)r.set(c.key,go>14?L.map(x=>x.P):[L[0].P,L[2].P,L[4].P])}
  return r.size?r:null}
let ov,ovT,px,px8,mid;window.STAT={n:0,sub:0};
window.renderAt=t=>{const f=frame(t),i=f.shot,whip=f.speed>0;tidy(i);let src=main,N=1,sub=null;
  if(SHUT>0&&!whip){const A=calm(frame(t-SHUT/2,i),f),B=calm(frame(t+SHUT/2,i),f),m=travel(A,B,t-SHUT/2,t+SHUT/2);N=m<5?1:Math.min(12,Math.ceil(m/4.5));if(N===1)sub=limbs(f,i,t)}
  if(N===1){pose(f,t,sub);scenePass()}else{acc=acc||RT(w,h);src=acc;const mid=N>>1;for(let j=0;j<N;j++){const k=j===N-1?mid:j>=mid?j+1:j,s=t+((k+.5)/N-.5)*SHUT;pose(calm(frame(s,i),f),s);scenePass();pass(mAdd,acc,{t:main.texture,k:1/N},j===0)}}
  window.STAT.n++;window.STAT.sub+=N;
  const c=[cam.near,cam.far],ty=Math.tan(cam.fov*Math.PI/360);pass(mA,a1,{z:main.depthTexture,m:main.texture,k:[ty*W/H,ty],px:[1/w,1/h],c});pass(mAB,a2,{t:a1.texture,d:[1,0]});pass(mAB,a1,{t:a2.texture,d:[0,1]});
  pass(mB,b1,{t:src.texture,p:[1/270,1/480]});blur(b1,b2,1.1);pass(mG,b3,{t:b1.texture,d:[1/b1.width,0]});blur(b3,b4,1.3,2);pass(mAll,b2,{a:b1.texture,b:b3.texture});
  const pv=new T.Vector3(),flat=f.swing?(aim(cA,f),cA):cam;setProj((x,y,z)=>{pv.set(x,y,z).project(flat);const d=flat.position.distanceTo(new T.Vector3(x,y,z));return[(pv.x+1)/2*W,(1-pv.y)/2*H,H/2/Math.tan(flat.fov*Math.PI/360)/d,pv.z<1]});
  const top=g=>{if(!f.ov)return;g.save();f.ov(g);g.restore()};
  if(whip){l1=l1||RT(w,h,LD);l2=l2||RT(w,h,LD);if(!ov){ov=canvas(OW,OH,{willReadFrequently:true});sharp(ov[1]);ovT=new T.CanvasTexture(ov[0]);ovT.premultiplyAlpha=true;ovT.generateMipmaps=false;ovT.minFilter=T.LinearFilter}
    const g=ov[1];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,OW,OH);g.setTransform(K,0,0,K,-f.swing*OW,0);top(g);ovT.needsUpdate=true}
  pass(mC,whip?l1:null,{up:whip?1:-1,t:src.texture,a:b2.texture,o:a1.texture,ex:f.ex||1,night:f.world.night||0,fl:f.flash||0,tk:Math.round(t*FPS)*5.588%64});
  if(whip){const d=Math.min(.8,f.speed/FPS*.92);pass(mO,l2,{t:l1.texture,o:ovT});pass(mW,l1,{up:1,t:l2.texture,d});pass(mW,null,{up:-1,t:l1.texture,d:d/14})}
  if(!px)px=new ImageData(w,h);const gl=R.getContext();gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px8||(px8=new Uint8Array(px.data.buffer)));g2.setTransform(1,0,0,1,0,0);if(w===OW&&h===OH)g2.putImageData(px,0,0);else{if(!mid)mid=canvas(w,h,{alpha:false,willReadFrequently:true});mid[1].putImageData(px,0,0);g2.imageSmoothingQuality='high';g2.drawImage(mid[0],0,0,OW,OH)}g2.setTransform(K,0,0,K,0,0);if(!whip)top(g2);captions(g2,t)};
window.grab=(q=.95)=>out.toDataURL('image/jpeg',q);window.raw=()=>g2.getImageData(0,0,OW,OH).data;window.DUR=DUR;
// frames first..last as raw pixels to the render server, in order; one is on its way while the next is being drawn
window.film=async(first,last,url)=>{let sent=null;for(let f=first;f<=last;f++){try{window.renderAt(f/FPS)}catch(e){throw new Error(`at ${(f/FPS).toFixed(2)} s, shot ${frame(f/FPS).shot+1}: ${e.message}`)}const d=new Blob([window.raw()]);await sent;sent=fetch(url,{method:'POST',body:d}).then(r=>{if(!r.ok)throw new Error('frame '+f+' was not accepted')})}await sent};window.ready=true;if(Q.has('dbg'))window.X={T,R,scene,cam,world,main,frame,pose,scenePass,travel,limbs,SHUT,pass,blur,mA,mAB,mB,mG,mC,mAll,a1,a2,b1,b2,b3,b4,SET};
if(!navigator.webdriver){const a=document.getElementById('a');let run=false;window.renderAt(0);out.onclick=()=>{run=!run;run?a.play():a.pause();const k=()=>{if(!run)return;window.renderAt(clamp(a.currentTime,0,DUR-.01));requestAnimationFrame(k)};k()}}
