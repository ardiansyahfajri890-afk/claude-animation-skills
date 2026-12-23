// The render driver. build.sh and stills.sh call it:
//   node render.mjs film                                draws the film with several browsers at once, as lossless pieces in work/<width>x<fps>/ ; list.txt there names them in order
//   node render.mjs stills <dir> <1x | 2x | t,t,t>      single frames as JPEG (1x = one per shot)
// env: W picture width (1440) | FPS (60) | WORKERS (one per processor core, fewer when memory is short: about 1.4 GB each at 1440, 1.1 GB at 1080) | BLUR open shutter 0..1 (.5)
// Run it again after a stop: it goes on where it was. Run it again after a change in story.js: only the shots that changed are drawn again.
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';import crypto from 'crypto';import {spawn,spawnSync} from 'child_process';import {fileURLToPath} from 'url';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright');
const [,,mode,out,spec]=process.argv,E=process.env,W=Math.round((+E.W||1440)/18)*18,H=W*16/9,FPS=+E.FPS||60,MEM=Math.min(os.totalmem(),process.constrainedMemory?.()||1/0),WORKERS=Math.max(1,+E.WORKERS||Math.min(os.cpus().length,Math.floor(MEM*.75/(.7e9+W*H*200)))),root=path.dirname(fileURLToPath(import.meta.url));
// stop means stop: without this a closed browser would only be opened again. When build.sh itself is gone, nobody waits for these frames any more
const stop=()=>{console.log('stopped; the finished pieces are kept, run the same command again');process.exit(143)},up=process.ppid;for(const s of['SIGTERM','SIGHUP','SIGINT'])process.on(s,stop);if(E.BUILD)setInterval(()=>process.ppid!==up&&stop(),1000).unref();
const die=m=>{console.error(m);process.exit(1)};if(!fs.existsSync(path.join(root,'web/timing.js')))die('no web/timing.js yet: run $PY tools/align.py <voice over> <script> first');
// ---- mistakes in the story or a set are told with file and line, each note only once -----
const told=new Set(),note=t=>{if(!told.has(t)){told.add(t);console.log('NOTE',t)}},all=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?all(path.join(d,e.name)):[path.join(d,e.name)]).sort();
const plain=m=>String(m).replace(/^(page\.evaluate: )?(\w*Error: )?/,'').split('\n').filter(l=>!/^\s*at /.test(l)).join('\n').trim();
const place=st=>{const m=/\/web\/([\w./-]+\.js)(?:\?[^:]*)?:(\d+)/.exec((st||'').split('\n').find(l=>/\/web\/(story|sets\/)/.test(l))||(st||'').split('\n').find(l=>/\/web\/(?!lib)/.test(l))||'');return m?`web/${m[1]} line ${m[2]}: `:''};
// a file that cannot be read at all: the browser does not say which one, node does
const typo=()=>{for(const f of all(path.join(root,'web')).filter(f=>f.endsWith('.js')&&!f.includes(`${path.sep}lib${path.sep}`))){const r=spawnSync(process.execPath,['--input-type=module','--check'],{input:fs.readFileSync(f)});if(!r.status)continue;const[l,code='',mark='']=String(r.stderr).split('\n'),x=Math.max(0,mark.search(/\S/)),a=Math.max(0,x-70);
  return`${path.relative(root,f)} line ${/:(\d+)$/.exec(l)?.[1]}: ${(/SyntaxError: .*/.exec(String(r.stderr))||['cannot be read'])[0]}\n  ${code.slice(a,x+50)}\n  ${' '.repeat(x-a)}^`}return''};
// an import that asks for a name the other file does not have
const lost=m=>{const[,mod,nm]=/module '(.+?)' does not provide an export named '(\w+)'/.exec(m)||[];if(!nm)return'';for(const f of all(path.join(root,'web')).filter(f=>f.endsWith('.js'))){const s=fs.readFileSync(f,'utf8'),i=s.search(new RegExp(`import[^;]*\\b${nm}\\b[^;]*from\\s*['"]${mod.replace(/[.\/]/g,'\\$&')}['"]`));if(i>=0)return`${path.relative(root,f)} line ${s.slice(0,i).split('\n').length}: ${mod} has no '${nm}'`}return''};
// ---- a small server: the project files, and the door through which finished frames come back -----
const MT={'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg'},sinks=new Map();
const srv=http.createServer((q,s)=>{if(q.method==='POST'){const f=sinks.get(q.url),no=()=>{q.unpipe();q.resume();if(!s.headersSent)s.writeHead(410).end()};if(!f||f.destroyed)return no();f.once('close',no);q.on('end',()=>{f.off('close',no);if(!s.headersSent)s.writeHead(204).end()});q.on('error',()=>{});q.pipe(f,{end:false});return}
  const p=path.join(root,path.normalize(decodeURIComponent(q.url.split('?')[0])));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':MT[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(s)}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));const base=`http://127.0.0.1:${srv.address().port}`;
const open=async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await b.newPage({viewport:{width:540,height:960}});let bad=null;
  pg.on('console',m=>{const t=m.text();if(!/GPU stall|GL Driver|404/.test(t))note(t)});pg.on('pageerror',e=>{bad=bad||(e.name==='SyntaxError'&&(lost(e.message)||typo()))||place(e.stack)+plain(e.message)});pg.on('response',r=>{if(r.status()===404&&r.url().endsWith('.js'))bad='there is no file '+new URL(r.url()).pathname.slice(1)+', but an import asks for it'});
  await pg.goto(`${base}/web/index.html#w=${W}&fps=${FPS}&blur=${E.BLUR||.5}`);for(let i=0;i<900&&!bad&&!(await pg.evaluate(()=>window.ready));i++)await new Promise(r=>setTimeout(r,100));if(!bad&&!(await pg.evaluate(()=>window.ready)))bad='the page did not start within 90 seconds';if(bad)die((/^web\//.test(bad)?'MISTAKE in ':'MISTAKE: ')+bad);return{b,pg,info:await pg.evaluate(()=>window.INFO)}};
const names=I=>I.shots.map(S=>`shot ${S.i} ${S.a.toFixed(2)}-${S.b.toFixed(2)} ${S.name}`).join('\n');

if(mode==='stills'){fs.mkdirSync(out,{recursive:true});const one=await open(),I=one.info;let F=[];
  if(/^\dx$/.test(spec)){const k=+spec[0];for(const S of I.shots)for(let j=0;j<k;j++)F.push(S.a+(S.b-S.a)*(k===1?.6:(j+.5)/k));console.log(names(I))}else F=spec.split(',').map(Number);
  const todo=F.map((t,i)=>[i,t]),work=async w=>{for(let q;q=todo.shift();){const d=await w.pg.evaluate(t=>{window.renderAt(t);return window.grab(.95)},q[1]);fs.writeFileSync(path.join(out,`f${String(q[0]).padStart(3,'0')}_${q[1].toFixed(2)}.jpg`),Buffer.from(d.split(',')[1],'base64'))}await w.b.close()};
  const n=Math.min(WORKERS,Math.ceil(F.length/2));await Promise.all([work(one),...Array.from({length:n-1},async()=>work(await open()))]).catch(e=>die(plain(e.message)));srv.close();process.exit(0)}

// ---- the film: pieces of at most a second, each inside one shot. The name of a piece holds a fingerprint of everything that can change its picture -----
if(mode!=='film')die('usage: see the top of render.mjs');
const wd=path.join(root,'work',`${W}x${FPS}`);fs.mkdirSync(wd,{recursive:true});
const sha=(...x)=>x.reduce((h,q)=>h.update(q).update('\0'),crypto.createHash('sha1')).digest('hex');
const first=await open(),I=first.info,total=Math.round(I.dur*FPS),pieces=[];console.log(names(I));
// what all shots share: every file in web/, and story.js without the shots themselves. The heads of the shots (name, end, cut) are in each shot's own key; they are left out here when they hold nothing else
const sf=path.join(root,'web/story.js');let rest=fs.readFileSync(sf,'utf8');for(const S of I.shots){const k=rest.indexOf(S.src);if(k>=0)rest=rest.slice(0,k)+'\u0001'+rest.slice(k+S.src.length)}
const between=rest.split('\u0001').map((p,i,A)=>i===0?p.replace(/(SHOTS\s*=\s*\[)\s*\{[^{}]*$/,'$1'):i<A.length-1&&/^[^{}]*\}\s*,\s*(\/\/[^\n]*\s*)*\{[^{}]*$/.test(p)?'':p);
const shared=sha(E.BLUR||'.5',...between,...all(path.join(root,'web')).filter(f=>f!==sf).flatMap(f=>[path.relative(root,f),fs.readFileSync(f)]));
for(const S of I.shots){const id=sha(shared,S.key).slice(0,8),a=Math.ceil(S.a*FPS-1e-6),b=Math.min(total,S.i===I.shots.length?total:Math.ceil(S.b*FPS-1e-6)),n=Math.ceil((b-a)/FPS);for(let j=0;j<n;j++){const x=a+Math.round((b-a)*j/n),y=a+Math.round((b-a)*(j+1)/n)-1;pieces.push({x,y,f:path.join(wd,`s${String(S.i).padStart(2,'0')}_${id}_${String(x).padStart(6,'0')}-${y}.mkv`),tries:0})}}
const keep=new Set(pieces.map(p=>p.f));for(const f of all(wd))if(!keep.has(f))fs.unlinkSync(f);
const todo=pieces.filter(p=>!fs.existsSync(p.f)),need=todo.reduce((s,p)=>s+p.y-p.x+1,0),t0=Date.now();let done=0,said=0;console.log(`${total} frames, ${W}x${H} at ${FPS} per second; to draw: ${need}${need<total?' (the rest is already there)':''}`);
// the pieces are lossless (up to 1.3 MB a frame at full size); when the disk is short they are only nearly so, at half the size
const free=(d=>d.bavail*d.bsize)(fs.statfsSync(wd)),LOSS=free>need*W*H*.5?['-qp','0']:['-crf','8'];if(free<need*W*H*.22)die(`not enough room on this disk: ${(free/1e9).toFixed(1)} GB free, about ${(need*W*H*.22/1e9).toFixed(1)} GB needed`);
const encode=(p,id)=>{const tmp=p.f.replace(/\.mkv$/,'.part'),ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',`${W}x${H}`,'-framerate',String(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv:out_h_chr_pos=0:out_v_chr_pos=128:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libx264','-preset','ultrafast',...LOSS,'-g',String(FPS),'-threads','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-chroma_sample_location','left','-f','matroska',tmp],{stdio:['pipe','inherit','inherit']});
  const end=new Promise((ok,no)=>{ff.on('close',c=>c?no(new Error('ffmpeg stopped with code '+c)):ok());ff.on('error',no)});end.catch(()=>{});ff.stdin.on('error',()=>{});sinks.set('/in/'+id,ff.stdin);return{ff,end,async finish(){sinks.delete('/in/'+id);ff.stdin.end();await end;fs.renameSync(tmp,p.f)},stop(){sinks.delete('/in/'+id);ff.kill('SIGKILL')}}};
async function worker(id,w){for(let p;p=todo.shift();){const e=encode(p,id);try{if(!w)w=await open();await Promise.race([w.pg.evaluate(([a,b,u])=>window.film(a,b,u),[p.x,p.y,'/in/'+id]),e.end.then(()=>{throw new Error('ffmpeg stopped too early')})]);await e.finish();done+=p.y-p.x+1;const s=(Date.now()-t0)/1000,pc=Math.floor(done/need*20);if(pc>said){said=pc;console.log(`${Math.round(done/need*100)}%  ${(done/s).toFixed(1)} frames/s, about ${Math.ceil((need-done)/(done/s)/60)} min left`)}}
    catch(err){e.stop();const m=plain(err.message);if(/^MISTAKE/.test(m))die(m+'\nThe finished pieces are kept: correct it and run the same command again');console.log(`piece ${path.basename(p.f)} failed: ${m.split('\n')[0]}`);if(++p.tries>2)die('gave up after three tries; the finished pieces are kept, run the same command again');todo.unshift(p);try{await w.b.close()}catch{}w=null}}
  if(w)await w.b.close()}
if(need)await Promise.all(Array.from({length:Math.min(WORKERS,todo.length)},(_,i)=>worker(i,i?null:first)));else await first.b.close();
srv.close();fs.writeFileSync(path.join(wd,'list.txt'),pieces.map(p=>`file '${path.basename(p.f)}'`).join('\n')+'\n');console.log('all frames drawn');process.exit(0);
