// node render.mjs <outdir> <t0-t1 | t,t,t (seconds) | 1x, 2x.. (stills per shot)>   env: SCALE (3D resolution), W=i/n (worker), FPS=30, RESUME=1
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright');
const [,,out,spec]=process.argv,FPS=+(process.env.FPS||30),[wi,wn]=(process.env.W||'0/1').split('/').map(Number);fs.mkdirSync(out,{recursive:true});

const root=path.dirname(new URL(import.meta.url).pathname),MT={'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{const p=path.join(root,path.normalize(decodeURIComponent(q.url.split('?')[0])));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':MT[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(s)}).listen(0);await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:540,height:960}});let bad=0;
pg.on('console',m=>{const t=m.text();if(!/GPU stall|GL Driver|404/.test(t))console.log('PAGE',t)});pg.on('pageerror',e=>{console.log('ERR',e.message,e.stack);bad=1});
await pg.goto(`http://localhost:${srv.address().port}/web/index.html#s=${process.env.SCALE||1}`);for(let i=0;i<600&&!bad&&!(await pg.evaluate(()=>window.ready));i++)await new Promise(r=>setTimeout(r,100));if(bad)process.exit(1);
let F=[];const INFO=await pg.evaluate(()=>window.INFO);if(/^\dx$/.test(spec)){const k=+spec[0];for(const S of INFO.shots)for(let j=0;j<k;j++)F.push(Math.round((S.a+(S.b-S.a)*(k===1?.6:(j+.5)/k))*FPS));if(!wi)console.log(INFO.shots.map(S=>`shot ${S.i} ${S.a.toFixed(2)}-${S.b.toFixed(2)} ${S.name}`).join('\n'))}else for(const p of spec.split(','))if(p.includes('-')){const[a,b]=p.split('-').map(Number);for(let f=Math.round(a*FPS);f<Math.round(b*FPS);f++)F.push(f)}else F.push(Math.round(+p*FPS));F=F.filter((_,i)=>i%wn===wi);
const t0=Date.now();let n=0;for(const f of F){const fn=path.join(out,`f${String(f).padStart(4,'0')}.jpg`);if(process.env.RESUME&&fs.existsSync(fn))continue;const d=await pg.evaluate(t=>{window.renderAt(t);return window.grab(.95)},f/FPS);fs.writeFileSync(fn,Buffer.from(d.split(',')[1],'base64'));n++}
console.log(`${n} frames, ${((Date.now()-t0)/1000/Math.max(1,n)).toFixed(2)} s/frame`);await b.close();srv.close();
