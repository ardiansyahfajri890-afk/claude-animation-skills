// The coaster track: approach -> loop (circle <-> teardrop) -> exit. Rebuilt whenever its shape changes.
import * as T from './lib/three.module.min.js';
import {lerp,clamp,TAU} from './util.js';
export const Y0=1.0,DZ=1.15,NL=180;
// pinch 0 = perfect circle, 1 = teardrop (gentle entry, tight top); H = loop height
export function makePath(pinch,H){
  const xs=[0],ys=[0];let th=0;const k=u=>lerp(1,.2+1.6*Math.pow(Math.sin(Math.PI*u),2),pinch);
  const sub=8;for(let i=0;i<NL;i++){let x=xs[i],y=ys[i];for(let j=0;j<sub;j++){const u=(i+(j+.5)/sub)/NL;const dt=k(u)*TAU/NL/sub;th+=dt/2;x+=Math.cos(th)/NL/sub;y+=Math.sin(th)/NL/sub;th+=dt/2}xs.push(x);ys.push(y)}
  const top=Math.max(...ys),sc=H/top,w=xs[NL]*sc;const P=[];const X0=-62,X1=62;
  const ax=-w/2,sx=lerp(1,.76,pinch);for(let x=X0;x<ax*sx-.4;x+=1)P.push([x,Y0,DZ]);const i0=P.length;
  for(let i=0;i<=NL;i++){const u=i/NL,e=u*u*(3-2*u);P.push([(ax+xs[i]*sc)*sx,Y0+ys[i]*sc,lerp(DZ,-DZ,e)])}
  const i1=P.length-1;for(let x=(ax+w)*sx+.8;x<X1;x+=1){const q=clamp((x-20)/34);P.push([x,Y0+6*Math.pow(Math.sin(q*Math.PI),2),-DZ])}
  const n=P.length,s=[0],tan=[],up=[];for(let i=1;i<n;i++)s.push(s[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);tan.push([dx/l,dy/l]);up.push([-dy/l,dx/l])}
  const at=q=>{q=clamp(q,0,s[n-1]-.001);let a=0,b=n-1;while(b-a>1){const m=a+b>>1;s[m]<=q?a=m:b=m}const f=(q-s[a])/(s[b]-s[a]),L=(A,j)=>lerp(A[a][j],A[b][j],f);return{x:L(P,0),y:L(P,1),z:L(P,2),tx:L(tan,0),ty:L(tan,1),ux:L(up,0),uy:L(up,1)}};
  return{P,s,tan,up,n,i0,i1,at,s0:s[i0],s1:s[i1],top:Y0+H,sAtX:x=>{for(let i=0;i<n-1;i++)if(P[i+1][0]>=x)return lerp(s[i],s[i+1],clamp((x-P[i][0])/(P[i+1][0]-P[i][0])));return s[n-1]}};
}
const RS=8;
export class Track{
  constructor(mats){this.g=new T.Group();this.m=mats;this.key='';this.parts=[0,1,2].map(()=>{const p={};for(const k of['rail','spine']){const me=new T.Mesh(new T.BufferGeometry(),mats[k]);me.castShadow=me.receiveShadow=true;me.frustumCulled=false;p[k]=me;this.g.add(me)}return p});
    this.ties=new T.InstancedMesh(new T.BoxGeometry(.16,.1,1.62),mats.tie,420);this.ties.castShadow=true;this.ties.frustumCulled=false;this.g.add(this.ties);
    this.web=new T.InstancedMesh(new T.CylinderGeometry(.05,.05,1,5),mats.spine,900);this.web.castShadow=true;this.web.frustumCulled=false;this.g.add(this.web);
    this.bulbs=new T.InstancedMesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial(),420);this.bulbs.frustumCulled=false;this.g.add(this.bulbs);
    this.trail=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:2}));this.trail.frustumCulled=false;this.g.add(this.trail)}
  tubes(mesh,i0,i1,tubes,dy){const p=this.path,n=i1-i0+1,pos=new Float32Array(n*RS*tubes.length*3),nor=new Float32Array(pos.length),idx=[];let v=0;
    tubes.forEach((t,ti)=>{for(let i=i0;i<=i1;i++){const c=p.P[i],u=p.up[i];for(let j=0;j<RS;j++){const a=j/RS*TAU,ca=Math.cos(a),sa=Math.sin(a);const l=t.l+ca*t.r,h=t.h+sa*t.r;pos[v]=c[0]+u[0]*h;pos[v+1]=c[1]+u[1]*h+dy;pos[v+2]=c[2]+l;nor[v]=u[0]*sa;nor[v+1]=u[1]*sa;nor[v+2]=ca;v+=3}}
      const o=ti*n*RS;for(let i=0;i<n-1;i++)for(let j=0;j<RS;j++){const a=o+i*RS+j,b=o+i*RS+(j+1)%RS,c=a+RS,d=b+RS;idx.push(a,b,c,b,d,c)}});
    mesh.geometry.dispose();const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setIndex(idx);mesh.geometry=g}
  set({pinch=0,H=16,gap=0,lit=0,time=0}){
    const key=[pinch.toFixed(4),H.toFixed(3),gap.toFixed(3)].join();const M=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),one=new T.Vector3(1,1,1),X=new T.Vector3(),U=new T.Vector3(),Z=new T.Vector3(0,0,1);
    if(key!==this.key){this.key=key;const p=this.path=makePath(pinch,H);
      const ga=p.i0+Math.round(NL*.43),gb=p.i0+Math.round(NL*.57);this.gapMid=p.at((p.s[ga]+p.s[gb])/2);const off=i=>i>=ga&&i<=gb?gap:0;
      [[0,ga],[ga,gb],[gb,p.n-1]].forEach(([a,b],k)=>{const dy=k===1?gap:0;this.tubes(this.parts[k].rail,a,b,[{l:-.62,h:0,r:.1},{l:.62,h:0,r:.1}],dy);this.tubes(this.parts[k].spine,a,b,[{l:0,h:-.55,r:.17}],dy)});
      const L=p.s[p.n-1],nt=420,step=L/nt;let w=0;for(let i=0;i<nt;i++){const a=p.at((i+.5)*step),s=(i+.5)*step,inG=s>p.s[ga]&&s<p.s[gb]?gap:0;X.set(a.tx,a.ty,0);U.set(a.ux,a.uy,0);M.makeBasis(X,U,Z);M.setPosition(a.x-a.ux*.08,a.y-a.uy*.08+inG,a.z);this.ties.setMatrixAt(i,M);
        if(i%1===0&&w<898)for(const sd of[-1,1]){const A=new T.Vector3(a.x,a.y+inG,a.z+sd*.62),B=new T.Vector3(a.x-a.ux*.55,a.y-a.uy*.55+inG,a.z);strutM(M,A,B,1);this.web.setMatrixAt(w++,M)}}
      this.web.count=w;this.ties.instanceMatrix.needsUpdate=this.web.instanceMatrix.needsUpdate=true;
      const nb=this.nb=200,LL=p.s1-p.s0;for(let i=0;i<nb;i++){const sd=i%2?1:-1,a=p.at(p.s0+LL*((i>>1)+.5)/(nb/2));const s=p.s0+LL*((i>>1)+.5)/(nb/2),inG=s>p.s[ga]&&s<p.s[gb]?gap:0;M.makeTranslation(a.x-a.ux*.2,a.y-a.uy*.2+inG,a.z+sd*.92);this.bulbs.setMatrixAt(i,M)}
      let c=nb;for(let i=0;i<110;i++){const x=-55+i,a=p.at(p.sAtX(x));if(Math.abs(x)<4)continue;M.makeTranslation(a.x,a.y-.35,a.z+.85);this.bulbs.setMatrixAt(c++,M)}this.bulbs.count=c;this.bulbs.instanceMatrix.needsUpdate=true}
    const C=new T.Color(),cols=['#ffb648','#ff5a4a','#58c8ff','#7dff8a','#ff7ad1'];const n=this.bulbs.count;for(let i=0;i<n;i++){const k=(i>>1)+Math.floor(time*3);C.set(i<this.nb?cols[(i>>1)%5]:'#ffc46a');C.multiplyScalar(lit?(i<this.nb?(k%3===0?5:2.2):3):.55);this.bulbs.setColorAt(i,C)}this.bulbs.instanceColor.needsUpdate=true;this.bulbs.visible=lit>=0}
  // glowing ribbon behind the car, from s=a (tail) to s=b (head)
  setTrail(a,b,col,k=1){const p=this.path;this.trail.visible=b-a>.05&&k>0;if(!this.trail.visible)return;const n=Math.max(8,Math.min(300,Math.ceil((b-a)*3))),pos=[],c=[],idx=[];const C=new T.Color(col);
    const strips=[[-.62,.13],[.62,.13]];strips.forEach(([l,r],si)=>{for(let i=0;i<=n;i++){const u=i/n,q=p.at(a+(b-a)*u),e=Math.pow(u,1.7)*k;for(const[dl,dh]of[[-r,.1],[r,.1],[0,.1+r],[0,.1-r]]){pos.push(q.x+q.ux*dh,q.y+q.uy*dh,q.z+l+dl);c.push(C.r*e*4,C.g*e*4,C.b*e*4)}}
      const o=si*(n+1)*4;for(let i=0;i<n;i++)for(const j of[0,2]){const a0=o+i*4+j;idx.push(a0,a0+1,a0+4,a0+1,a0+5,a0+4)}});
    this.trail.geometry.dispose();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);this.trail.geometry=g}
}
const _d=new T.Vector3(),_y=new T.Vector3(0,1,0),_q=new T.Quaternion(),_m=new T.Vector3(),_s=new T.Vector3();
export function strutM(M,a,b,r){_d.subVectors(b,a);const l=_d.length();_d.divideScalar(l||1);_q.setFromUnitVectors(_y,_d);_m.addVectors(a,b).multiplyScalar(.5);M.compose(_m,_q,_s.set(r,l,r));return M}
export function strut(mesh,a,b,r=1){strutM(mesh.matrix,a,b,r);mesh.matrixAutoUpdate=false;mesh.matrixWorldNeedsUpdate=true}
