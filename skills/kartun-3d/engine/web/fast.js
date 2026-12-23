// What makes a frame cheap on a computer without a graphics card, without changing the picture. main.js uses it; stories and sets never have to.
import * as T from './lib/three.module.min.js';
// ---- sun shadows: a map that holds only depth, compared by the texture unit itself -----
// The filter is a soft one over 5 x 5 texels (3 x 3 without WIDE: edges then show teeth), with 9 (4) reads per pixel. Surfaces turned away from the sun are not looked up at all,
// and shadows fade out towards the border of the map, so the border never shows as a straight cut across the ground.
const WIDE=true,C=T.ShaderChunk,swap=(k,a,b)=>{if(!C[k].includes(a))throw new Error('three.js changed: '+k);C[k]=C[k].replace(a,b)};
swap('shadowmap_pars_fragment','uniform sampler2D directionalShadowMap[','uniform highp sampler2DShadow directionalShadowMap[');
swap('shadowmap_pars_fragment','float texture2DCompare( sampler2D depths',`
#if NUM_DIR_LIGHT_SHADOWS > 0
  float getShadow(highp sampler2DShadow m,vec2 size,float strength,float bias,float radius,vec4 c){
    vec3 q=c.xyz/c.w;
    #ifdef DOUBLE_SIDED
    q.z+=bias;       // leaves, cloth: they stand in the map themselves and need the distance. Of solid things only the far side is in the map, so their shadow can begin right where they touch
    #endif
    vec2 e=abs(q.xy*2.-1.);float far=max(e.x,e.y);if(far>=.97||q.z>1.)return 1.;
    vec2 p=q.xy*size-.5,f=fract(p),k=p-f+.5,u=2.-f,v=1.+f;
    #define S(x,y) textureLod(m,vec3(vec2(x,y)/size,q.z),0.)
    ${WIDE?`vec2 a=k-2.+1./u,b=k+.5,d=k+2.+f/v;
    float s=(u.x*(u.y*S(a.x,a.y)+2.*S(a.x,b.y)+v.y*S(a.x,d.y))+2.*(u.y*S(b.x,a.y)+2.*S(b.x,b.y)+v.y*S(b.x,d.y))+v.x*(u.y*S(d.x,a.y)+2.*S(d.x,b.y)+v.y*S(d.x,d.y)))*.04;`
    :`vec2 a=k-1.+1./u,d=k+1.+f/v;float s=(u.x*(u.y*S(a.x,a.y)+v.y*S(a.x,d.y))+v.x*(u.y*S(d.x,a.y)+v.y*S(d.x,d.y)))/9.;`}
    #undef S
    return mix(1.,s,strength*(1.-smoothstep(.72,.97,far)));}
#endif
float texture2DCompare( sampler2D depths`);
swap('shadowmap_vertex','directionalLightShadows[ i ].shadowNormalBias, 0 )','directionalLightShadows[ i ].shadowNormalBias * AWAY, 0 )');C.shadowmap_vertex='#ifdef DOUBLE_SIDED\n#define AWAY 1.\n#else\n#define AWAY 0.\n#endif\n'+C.shadowmap_vertex;
swap('lights_fragment_begin','( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap','( directLight.visible && receiveShadow SUNNY ) ? getShadow( directionalShadowMap');
C.lights_fragment_begin='#if defined( LAMBERT ) || defined( PHONG )\n#define SUNNY && dot( geometryNormal, directLight.direction ) > 0.0\n#else\n#define SUNNY\n#endif\n'+C.lights_fragment_begin;
// three.js hands light.shadow.map.texture to the shader, so that is the depth texture itself
export function depthMap(R,n){const gl=R.getContext(),tx=gl.createTexture(),fb=gl.createFramebuffer();R.state.activeTexture(gl.TEXTURE0);R.state.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT32F,n,n);
  for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['COMPARE_MODE','COMPARE_REF_TO_TEXTURE'],['COMPARE_FUNC','LEQUAL']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);R.state.bindTexture(gl.TEXTURE_2D,null);
  R.state.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tx,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('this browser refuses a depth-only shadow map');R.state.bindFramebuffer(gl.FRAMEBUFFER,null);
  const d=new T.DepthTexture(n,n,T.FloatType);R.properties.get(d).__webglTexture=tx;const rt=new T.WebGLRenderTarget(n,n);rt.textures[0]=d;R.setRenderTargetFramebuffer(rt,fb);rt.fb=fb;return rt}
// ---- order: nearest first, so what is hidden is never shaded; big things (ground, walls) after what stands on them -----
const far=o=>o._far||0;
export const LAST=2e4,nearFirst=(a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(a.renderOrder===LAST?a.material.id-b.material.id:(a.z+far(a.object))-(b.z+far(b.object)))||a.id-b.id;
// ---- grass, leaves and other things drawn hundreds of times: the camera gets only the ones in view, nearest first; the shadow map only those inside the sun's box -----
const _f=new T.Frustum(),_m=new T.Matrix4(),_c=new T.Vector3(),MANY=24;
class Field{
  constructor(m){this.m=m;const n=this.n=m.instanceMatrix.count,mk=()=>{const q=new T.InstancedMesh(m.geometry,m.material,n);q.frustumCulled=false;q.boundingSphere=new T.Sphere();q._field=true;m.add(q);return q};this.view=mk();this.shade=mk();this.view.layers.mask=m.layers.mask;if(m.instanceColor)this.view.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
    this.view.castShadow=false;this.shade.count=0;this.nS=0;this.shade.onBeforeShadow=()=>{this.shade.count=this.nS};this.shade.onAfterShadow=()=>{this.shade.count=0};m.layers.disableAll();this.v=-1;this.sp=new Float32Array(n*4);this.near=new Float32Array(n);this.ix=[]}
  // a ball around every plant, a little larger than the plant because the wind moves it
  spheres(){const m=this.m,a=m.instanceMatrix.array,g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center,r=g.boundingSphere.radius*1.15+.1,s=this.sp;for(let i=0;i<this.n;i++){_m.fromArray(a,i*16);_c.copy(c).applyMatrix4(_m);s[i*4]=_c.x;s[i*4+1]=_c.y;s[i*4+2]=_c.z;s[i*4+3]=r*_m.getMaxScaleOnAxis()}this.v=m.instanceMatrix.version;this.sun=null}
  pick(pv,n,sort){_f.setFromProjectionMatrix(_m.multiplyMatrices(pv,this.m.matrixWorld));const s=this.sp,ix=this.ix;ix.length=0;const p=_f.planes.map(q=>[q.normal.x,q.normal.y,q.normal.z,q.constant]);
    out:for(let i=0;i<n;i++){const x=s[i*4],y=s[i*4+1],z=s[i*4+2],r=s[i*4+3];for(let k=0;k<6;k++){const q=p[k];if(q[0]*x+q[1]*y+q[2]*z+q[3]<-r)continue out}ix.push(i)}
    if(sort){const e=_m.elements,k=this.near;for(const i of ix)k[i]=e[3]*s[i*4]+e[7]*s[i*4+1]+e[11]*s[i*4+2];ix.sort((a,b)=>k[a]-k[b]||a-b)}return ix}
  fill(q,ix){const copy=(a,b,k)=>{let o=0;for(const i of ix)for(let j=0;j<k;j++)b.array[o++]=a.array[i*k+j];b.clearUpdateRanges();b.addUpdateRange(0,Math.max(k,o));b.needsUpdate=true};copy(this.m.instanceMatrix,q.instanceMatrix,16);if(q.instanceColor)copy(this.m.instanceColor,q.instanceColor,3);return ix.length}
  update(pv,sun,key){const m=this.m,{view:v,shade:s}=this;if(this.v!==m.instanceMatrix.version)this.spheres();if(m.instanceColor&&!v.instanceColor)v.instanceColor=new T.InstancedBufferAttribute(new Float32Array(this.n*3),3);v.geometry=s.geometry=m.geometry;v.material=s.material=m.material;v.receiveShadow=m.receiveShadow;v.renderOrder=m.renderOrder;v.customDepthMaterial=s.customDepthMaterial=m.customDepthMaterial;
    const ix=this.pick(pv,m.count,!m.material.transparent);v.count=this.fill(v,ix);if(ix.length){const i=ix[ix.length>>1]*4;v.boundingSphere.center.set(this.sp[i],this.sp[i+1],this.sp[i+2])}
    s.castShadow=m.castShadow;const k=m.castShadow&&key+m.count+m.matrixWorld.elements;if(k&&this.sun!==k){this.nS=this.fill(s,this.pick(sun,m.count,false));this.sun=k}}
}
const fields=new WeakMap(),_pv=new T.Matrix4(),_lp=new T.Matrix4();
// before every drawing of the scene, when everything stands in its place (shapes that change, like a flag, get a new bounding ball: it decides what is in view and which part of the shadow map they touch)
export function prepare(scene,cam,sun){scene.updateMatrixWorld();cam.updateMatrixWorld();_pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const h=sun.shadow;h.updateMatrices(sun);_lp.multiplyMatrices(h.camera.projectionMatrix,h.camera.matrixWorldInverse);const key=_lp.elements.join();
  const F=[];scene.traverseVisible(o=>{if(!o.isMesh||o._field)return;if(o.isInstancedMesh){if(o.instanceMatrix.count>MANY&&!Object.values(o.geometry.attributes).some(a=>a.isInstancedBufferAttribute)){let f=fields.get(o);if(!f)fields.set(o,f=new Field(o));F.push(f)}else{const v=o.instanceMatrix.version+'/'+o.count;if(o._v!==v){o._v=v;o.computeBoundingSphere()}}return}
    const g=o.geometry,a=g.attributes.position;if(!a)return;const v=(a.data||a).version;if(g._v!==v||g._a!==a){g._v=v;g._a=a;g.computeBoundingSphere()}o._far=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()});
  for(const f of F){f.update(_pv,_lp,key);f.view.updateMatrixWorld(true);f.shade.updateMatrixWorld(true)}}
// ---- the sun's shadow map is kept between frames -----
// What stands still under the same light lies ready in a second map (base). A frame puts back the patches its moving things (characters, flags, props) covered last time and draws only
// those things. A depth map keeps the nearest surface whatever the order of drawing, so the result is the same to the last bit as drawing everything. An object counts as moving
// once its matrix, shape or material has changed; set object.live=true for one whose own shader moves it (nothing here does: the wind does not move the shadows).
const _s=new T.Vector3();
// a set may write a shape anew with setAttribute(): the version of the new list starts at 0 again, so the list itself gets a number too
let lists=0;const nos=new WeakMap(),no=a=>{if(!a)return 0;let i=nos.get(a);if(!i)nos.set(a,i=++lists);return i};
const trace=o=>{const g=o.geometry,m=o.material;return[g.id,no(g.attributes.position),no(g.index),no(o.instanceMatrix),(g.attributes.position.data||g.attributes.position).version,g.index?g.index.version:0,g.drawRange.start,g.drawRange.count,m.id,m.version,m.visible,m.side,m.alphaTest,m.map?m.map.id:0,m.map?m.map.version:0,o.instanceMatrix?o.instanceMatrix.version:0,o.count||0]};
export class SunShadow{
  constructor(R){this.R=R;this.S=new WeakMap();this.L=new Map();const SM=R.shadowMap,all=SM.render;
    SM.render=(lights,root,cam)=>{if(!SM.autoUpdate&&!SM.needsUpdate)return;const rest=lights.filter(l=>!l.isDirectionalLight),rt=R.getRenderTarget(),a=R.getActiveCubeFace(),b=R.getActiveMipmapLevel();if(rest.length)all.call(SM,rest,root,cam);for(const l of lights)if(l.isDirectionalLight)this.draw(l,root,cam,()=>all.call(SM,[l],root,cam));R.setRenderTarget(rt,a,b)}}
  casters(root,cam,fr){const out=[],go=o=>{if(!o.visible)return;if(o.castShadow&&o.isMesh&&o.geometry.attributes.position&&o.layers.test(cam.layers)&&(!o.frustumCulled||fr.intersectsObject(o)))out.push(o);for(const c of o.children)go(c)};go(root);return out}
  seen(o,key){const e=o.matrixWorld.elements,g=trace(o);let s=this.S.get(o);if(!s){this.S.set(o,s={m:e.slice(),g,n:0,key,live:!!(o.live||o.customDepthMaterial)});return s}
    if(s.m.some((x,i)=>x!==e[i])||s.g.some((x,i)=>x!==g[i])){if(s.key===key)s.live=true;s.m=e.slice();s.g=g;s.n++}s.key=key;return s}
  draw(l,root,cam,render){const R=this.R,gl=R.getContext(),h=l.shadow,N=h.mapSize.x;let M=this.L.get(l);if(!M||M.N!==N)this.L.set(l,M={N,base:depthMap(R,N),work:h.map&&h.map.fb?h.map:depthMap(R,N),key:'',last:'',list:new Map(),box:[]});
    h.updateMatrices(l);const key=h.matrix.elements.join(),fr=h.getFrustum(),still=[],live=[];for(const o of this.casters(root,cam,fr)){const s=this.seen(o,key);(s.live?live:still).push([o,s])}
    // a light that travels with the camera or a car: no use keeping anything, draw it all
    if(M.key!==key&&M.last!==key){M.last=key;M.key='';h.map=M.work;render();return}M.last=key;
    let ok=M.key===key&&M.list.size===still.length;if(ok)for(const[o,s]of still)if(M.list.get(o)!==s.n){ok=false;break}
    const hide=a=>a.forEach(q=>q[0].castShadow=false),back=a=>a.forEach(q=>q[0].castShadow=true);
    if(!ok){hide(live);h.map=M.base;render();back(live);M.key=key;M.list=new Map(still.map(([o,s])=>[o,s.n]));M.box=[[0,0,N,N]]}
    R.state.setScissorTest(false);R.state.bindFramebuffer(gl.READ_FRAMEBUFFER,M.base.fb);R.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER,M.work.fb);for(const[a,b,c,d]of M.box)gl.blitFramebuffer(a,b,c,d,a,b,c,d,gl.DEPTH_BUFFER_BIT,gl.NEAREST);R.state.bindFramebuffer(gl.FRAMEBUFFER,null);R.state.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
    const hc=h.camera,wx=(hc.right-hc.left)/hc.zoom/N,wy=(hc.top-hc.bottom)/hc.zoom/N,B=[];let sum=0,u=[N,N,0,0];for(const[o]of live){const b=o.boundingSphere||o.geometry.boundingSphere;if(!b||o.isInstancedMesh){B.length=0;B.push([0,0,N,N]);break}
      _s.copy(b.center).applyMatrix4(o.matrixWorld).applyMatrix4(h.matrix);const r=b.radius*o.matrixWorld.getMaxScaleOnAxis(),rx=r/wx+3,ry=r/wy+3,q=[Math.max(0,Math.floor(_s.x*N-rx)),Math.max(0,Math.floor(_s.y*N-ry)),Math.min(N,Math.ceil(_s.x*N+rx)),Math.min(N,Math.ceil(_s.y*N+ry))];if(q[2]<=q[0]||q[3]<=q[1])continue;B.push(q);sum+=(q[2]-q[0])*(q[3]-q[1]);u=[Math.min(u[0],q[0]),Math.min(u[1],q[1]),Math.max(u[2],q[2]),Math.max(u[3],q[3])]}
    M.box=B.length>1&&sum>(u[2]-u[0])*(u[3]-u[1])?[u]:B;h.map=M.work;if(live.length){hide(still);const c=R.clear;R.clear=()=>{};try{render()}finally{R.clear=c;back(still)}}}
}
// ---- a painted character is a large plane that is mostly empty. It is cut into 64 x 64 cells: empty ones are not drawn, and only cells with an edge in them go through the soft-edge pass -----
const N=64,cell=document.createElement('canvas');cell.width=cell.height=N;const cg=cell.getContext('2d',{willReadFrequently:true});
export const cellGeo=plane=>{const g=new T.BufferGeometry();g.setAttribute('position',plane.attributes.position);g.setAttribute('uv',plane.attributes.uv);g.setIndex(new T.BufferAttribute(new Uint16Array(N*N*6),1));g.boundingSphere=plane.boundingSphere;return g};
export const CELLS=N;
// paint(g,n) draws the figure on an n x n canvas; all = every cell counts as an edge (a blend of several poses); grow = how many cells the soft edge may reach outwards
export function cut(core,rim,paint,all,grow){cg.setTransform(1,0,0,1,0,0);cg.clearRect(0,0,N,N);paint(cg,N);const d=cg.getImageData(0,0,N,N).data,A=core.index,B=rim.index,a=A.array,b=B.array;let p=0,q=0;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let lo=255,hi=0;for(let y=j-grow;y<=j+grow;y++)for(let x=i-grow;x<=i+grow;x++){const v=x<0||y<0||x>=N||y>=N?0:d[(y*N+x)*4+3];if(v<lo)lo=v;if(v>hi)hi=v}if(!hi)continue;const v=j*(N+1)+i,w=v+N+1;
    a[p++]=v;a[p++]=w;a[p++]=v+1;a[p++]=w;a[p++]=w+1;a[p++]=v+1;if(all||lo<255){b[q++]=v;b[q++]=w;b[q++]=v+1;b[q++]=w;b[q++]=w+1;b[q++]=v+1}}
  for(const[g,x,n]of[[core,A,p],[rim,B,q]]){x.clearUpdateRanges();x.addUpdateRange(0,Math.max(6,n));x.needsUpdate=true;g.setDrawRange(0,n)}}
