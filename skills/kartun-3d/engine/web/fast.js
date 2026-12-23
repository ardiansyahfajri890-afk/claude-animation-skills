// What makes a frame cheap on a computer without a graphics card, without changing the picture. main.js uses it; stories and sets never have to.
import * as T from './lib/three.module.min.js';
// ---- sun shadows: a map that holds only depth, compared by the texture unit itself -----
// The filter is the usual soft one of three.js (3 x 3 texels, or 5 x 5 with WIDE), but with 4 (9) reads per pixel instead of 16. Surfaces turned away from the sun are not looked up at all,
// and shadows fade out towards the border of the map, so the border never shows as a straight cut across the ground.
const WIDE=false,C=T.ShaderChunk,swap=(k,a,b)=>{if(!C[k].includes(a))throw new Error('three.js changed: '+k);C[k]=C[k].replace(a,b)};
swap('shadowmap_pars_fragment','uniform sampler2D directionalShadowMap[','uniform highp sampler2DShadow directionalShadowMap[');
swap('shadowmap_pars_fragment','float texture2DCompare( sampler2D depths',`
#if NUM_DIR_LIGHT_SHADOWS > 0
  float getShadow(highp sampler2DShadow m,vec2 size,float strength,float bias,float radius,vec4 c){
    vec3 q=c.xyz/c.w;
    #ifdef DOUBLE_SIDED
    q.z+=bias;       // leaves, cloth: they stand in the map themselves and need the distance
    #else
    q.z+=bias*.25;   // solid things: their shadow begins right where they touch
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
swap('lights_fragment_begin','( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap','( directLight.visible && receiveShadow SUNNY ) ? getShadow( directionalShadowMap');
C.lights_fragment_begin='#if defined( LAMBERT ) || defined( PHONG )\n#define SUNNY && dot( geometryNormal, directLight.direction ) > 0.0\n#else\n#define SUNNY\n#endif\n'+C.lights_fragment_begin;
// three.js hands light.shadow.map.texture to the shader, so that is the depth texture itself
export function depthMap(R,n){const gl=R.getContext(),tx=gl.createTexture(),fb=gl.createFramebuffer();R.state.activeTexture(gl.TEXTURE0);R.state.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT32F,n,n);
  for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['COMPARE_MODE','COMPARE_REF_TO_TEXTURE'],['COMPARE_FUNC','LEQUAL']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);R.state.bindTexture(gl.TEXTURE_2D,null);
  R.state.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tx,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('this browser refuses a depth-only shadow map');R.state.bindFramebuffer(gl.FRAMEBUFFER,null);
  const d=new T.DepthTexture(n,n,T.FloatType);R.properties.get(d).__webglTexture=tx;const rt=new T.WebGLRenderTarget(n,n);rt.textures[0]=d;R.setRenderTargetFramebuffer(rt,fb);return rt}
// ---- order: nearest first, so what is hidden is never shaded; big things (ground, walls) after what stands on them -----
const far=o=>o._far||0;
export const nearFirst=(a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(a.z+far(a.object))-(b.z+far(b.object))||a.id-b.id;
// ---- grass, leaves and other things drawn hundreds of times: the camera gets only the ones in view, nearest first; the shadow map only those inside the sun's box -----
const _f=new T.Frustum(),_m=new T.Matrix4(),_c=new T.Vector3(),MANY=24;
class Field{
  constructor(m){this.m=m;const n=this.n=m.instanceMatrix.count,mk=()=>{const q=new T.InstancedMesh(m.geometry,m.material,n);q.frustumCulled=false;q.boundingSphere=new T.Sphere();q._field=true;m.add(q);return q};this.view=mk();this.shade=mk();if(m.instanceColor)this.view.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
    this.view.castShadow=false;this.shade.count=0;this.nS=0;this.shade.onBeforeShadow=()=>{this.shade.count=this.nS};this.shade.onAfterShadow=()=>{this.shade.count=0};m.layers.disableAll();this.v=-1;this.sp=new Float32Array(n*4);this.near=new Float32Array(n);this.ix=[]}
  // a ball around every plant, a little larger than the plant because the wind moves it
  spheres(){const m=this.m,a=m.instanceMatrix.array,g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center,r=g.boundingSphere.radius*1.15+.1,s=this.sp;for(let i=0;i<this.n;i++){_m.fromArray(a,i*16);_c.copy(c).applyMatrix4(_m);s[i*4]=_c.x;s[i*4+1]=_c.y;s[i*4+2]=_c.z;s[i*4+3]=r*_m.getMaxScaleOnAxis()}this.v=m.instanceMatrix.version;this.sun=null}
  pick(pv,n,sort){_f.setFromProjectionMatrix(_m.multiplyMatrices(pv,this.m.matrixWorld));const s=this.sp,ix=this.ix;ix.length=0;const p=_f.planes.map(q=>[q.normal.x,q.normal.y,q.normal.z,q.constant]);
    out:for(let i=0;i<n;i++){const x=s[i*4],y=s[i*4+1],z=s[i*4+2],r=s[i*4+3];for(let k=0;k<6;k++){const q=p[k];if(q[0]*x+q[1]*y+q[2]*z+q[3]<-r)continue out}ix.push(i)}
    if(sort){const e=_m.elements,k=this.near;for(const i of ix)k[i]=e[3]*s[i*4]+e[7]*s[i*4+1]+e[11]*s[i*4+2];ix.sort((a,b)=>k[a]-k[b]||a-b)}return ix}
  fill(q,ix){const copy=(a,b,k)=>{let o=0;for(const i of ix)for(let j=0;j<k;j++)b.array[o++]=a.array[i*k+j];b.clearUpdateRanges();b.addUpdateRange(0,Math.max(k,o));b.needsUpdate=true};copy(this.m.instanceMatrix,q.instanceMatrix,16);if(q.instanceColor)copy(this.m.instanceColor,q.instanceColor,3);return ix.length}
  update(pv,sun,key){const m=this.m,{view:v,shade:s}=this;if(this.v!==m.instanceMatrix.version)this.spheres();v.geometry=s.geometry=m.geometry;v.material=s.material=m.material;v.receiveShadow=m.receiveShadow;v.renderOrder=m.renderOrder;v.customDepthMaterial=s.customDepthMaterial=m.customDepthMaterial;
    const ix=this.pick(pv,m.count,true);v.count=this.fill(v,ix);if(ix.length){const i=ix[ix.length>>1]*4;v.boundingSphere.center.set(this.sp[i],this.sp[i+1],this.sp[i+2])}
    s.castShadow=m.castShadow;if(m.castShadow&&this.sun!==key){this.nS=this.fill(s,this.pick(sun,m.count,false));this.sun=key}}
}
const fields=new WeakMap(),_pv=new T.Matrix4(),_lp=new T.Matrix4();
// before every drawing of the scene, when everything stands in its place
export function prepare(scene,cam,sun){scene.updateMatrixWorld();cam.updateMatrixWorld();_pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const h=sun.shadow;h.updateMatrices(sun);_lp.multiplyMatrices(h.camera.projectionMatrix,h.camera.matrixWorldInverse);const key=_lp.elements.join();
  const F=[];scene.traverseVisible(o=>{if(!o.isMesh||o._field)return;if(o.isInstancedMesh){if(o.instanceMatrix.count>MANY){let f=fields.get(o);if(!f)fields.set(o,f=new Field(o));F.push(f)}return}
    const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();o._far=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()});
  for(const f of F){f.update(_pv,_lp,key);f.view.updateMatrixWorld(true);f.shade.updateMatrixWorld(true)}}
// ---- a painted character is a large plane that is mostly empty. It is cut into 64 x 64 cells: empty ones are not drawn, and only cells with an edge in them go through the soft-edge pass -----
const N=64,cell=document.createElement('canvas');cell.width=cell.height=N;const cg=cell.getContext('2d',{willReadFrequently:true});
export const cellGeo=plane=>{const g=new T.BufferGeometry();g.setAttribute('position',plane.attributes.position);g.setAttribute('uv',plane.attributes.uv);g.setIndex(new T.BufferAttribute(new Uint16Array(N*N*6),1));g.boundingSphere=plane.boundingSphere;return g};
export const CELLS=N;
// paint(g,n) draws the figure on an n x n canvas; all = every cell counts as an edge (a blend of several poses); grow = how many cells the soft edge may reach outwards
export function cut(core,rim,paint,all,grow){cg.setTransform(1,0,0,1,0,0);cg.clearRect(0,0,N,N);paint(cg,N);const d=cg.getImageData(0,0,N,N).data,A=core.index,B=rim.index,a=A.array,b=B.array;let p=0,q=0;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let lo=255,hi=0;for(let y=j-grow;y<=j+grow;y++)for(let x=i-grow;x<=i+grow;x++){const v=x<0||y<0||x>=N||y>=N?0:d[(y*N+x)*4+3];if(v<lo)lo=v;if(v>hi)hi=v}if(!hi)continue;const v=j*(N+1)+i,w=v+N+1;
    a[p++]=v;a[p++]=w;a[p++]=v+1;a[p++]=w;a[p++]=w+1;a[p++]=v+1;if(all||lo<255){b[q++]=v;b[q++]=w;b[q++]=v+1;b[q++]=w;b[q++]=w+1;b[q++]=v+1}}
  for(const[g,x,n]of[[core,A,p],[rim,B,q]]){x.clearUpdateRanges();x.addUpdateRange(0,Math.max(6,n));x.needsUpdate=true;g.setDrawRange(0,n)}}
