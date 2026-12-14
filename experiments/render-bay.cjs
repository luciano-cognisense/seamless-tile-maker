// Execute the actual editor renderer, not a mock composition.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),vm=require('vm');
const {createCanvas,ImageData,Image,loadImage}=require('@napi-rs/canvas');
const here=__dirname,root=path.resolve(here,'..'),out=process.argv[2]||'/tmp/w2test';
fs.mkdirSync(out,{recursive:true});
const farol=process.argv.includes('--farol'),stage=farol||process.argv.includes('--stage'),bay=stage||process.argv.includes('--bay');const world='w'+process.argv[3];const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),project=JSON.parse(fs.readFileSync(path.join(root,farol?'enseada/farol.json':stage?'enseada/travessia.json':bay?'enseada/fase.json':process.argv[3]==='1'?'experiments/w1_visual/village/fase_vila.json':'fase_demo_mundo'+process.argv[3]+'.json')));
function script(marker){const p=html.indexOf(marker),a=html.lastIndexOf('(()=>{',p),b=html.indexOf('</script>',p);assert(a>=0&&b>p);return html.slice(a,b)}
const ctx=vm.createContext({Blob,console,ImageData,Image,TextEncoder,atob,Uint8Array,Uint8ClampedArray,performance,document:{querySelector:()=>({classList:{toggle(){},add(){},remove(){}}}),createElement:n=>{assert.equal(n,'canvas');return createCanvas(1,1)}},window:{},localStorage:{getItem:()=>null},setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},clearInterval:()=>{}});
vm.runInContext(script('MODO CENÁRIOS — kits').replace('initUI();','').replace('initExtra();','window.__wld={CFG,buildKit,platformName,godot,composeDemo,sceneCanvas,rngf,BI,worldFiles};'),ctx);
vm.runInContext(fs.readFileSync(path.join(root,"godot-design.js"),"utf8"),ctx);
const makeZip=vm.runInContext(html.slice(html.indexOf('const crcT='),html.indexOf('const canvasBytes='))+';makeZip',ctx);
let download;
const w=ctx.window.__wld;ctx.window.__util={makeZip,saveBlob:b=>download=b,rngf:w.rngf,canvasBytes:async c=>c.toBuffer('image/png')};
vm.runInContext(script('MODO LEVEL — editor').replace('initUI();','window.test={set(K0,p){K=K0;restoreArt(p);PROJ.levels=p.fases.map(dec);PROJ.cur=p.atual;cache.clear();PAR=null;OBJC.clear()},select(i){PROJ.cur=i;cache.clear();PAR=null},nativeFiles,render,BGI,setCell,getParallax,parallaxFiles,levelGd,objectFiles,objMap,harborLightFiles};'),ctx);
const l=ctx.window.__lvl,t=ctx.window.test;
for(const [,f] of html.matchAll(/<script src="((?:caveaust-hd|enseada)\/[^"]+)"/g))vm.runInContext(fs.readFileSync(path.join(root,f.split('?')[0]),'utf8'),ctx);
const data=key=>ctx.window['__'+key];
(async()=>{
 Object.assign(w.CFG,project.config);
 for(const [key,url] of Object.entries(data('texHD')[world])){const im=await loadImage(url),cv=createCanvas(im.width,im.height);cv.getContext('2d').drawImage(im,0,0);w.BI[world+':'+key]={src:cv,rep:1,quant:false}}
 for(const [key,url] of Object.entries(data('bgHD')[world]))t.BGI[world+':'+key]=await loadImage(url);
 const K=w.buildKit(w.CFG);t.set(K,project);

 if(bay){
  const m=t.objMap();await Promise.all([...m.values()].map(it=>it.ready));
  // Use the same pose logic and outline as the in-browser playtest.
  const poses=farol?[[1.5,21],[18.3,19],[31.94,18],[40.65,14],[55.24,11],[66.25,4]]:
    [[1.5,6],[20.65,4],[35.8,5.08],[46.55,6],[69.24,3],[87.12,5]];
  const frames={};
  if(stage){
   ctx.window.document=ctx.document;
   for(const f of ['playassets/protagonista.js','playtest.js'])vm.runInContext(fs.readFileSync(path.join(root,f.split('?')[0]),'utf8'),ctx);
   const hero=ctx.window.CaveaustHero;
   for(const id of [...Object.values(hero).flat().filter(x=>typeof x==="string"),"cv_nilo","cv_nilo2","cv_rest"])frames[id]=await loadImage(path.join(root,'playassets',id+'.webp'));
   if(process.argv.includes('--motion')){
    // Exercise the live drawing path at 60 Hz, without UI or a second physics model.
    const P=ctx.window.CaveaustPlay,r=P.create(l.enc(l.cur())),s=r.s;
    const cv=createCanvas(1152,648),g=cv.getContext('2d');
    const ff=require('child_process').spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo',
     '-pixel_format','rgba','-video_size','1152x648','-framerate','60','-i','-','-an','-c:v','libx264',
     '-threads','4','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'movimento.mp4')],{stdio:['pipe','ignore','inherit']});
    const done=require('events').once(ff,'close');
    const exits=[3.6,11.55,16.4];let v=null,n=0,k=-1;
    for(let tick=0;tick<360;tick++){
     if(s.ground&&s.x>exits[0]){exits.shift();n++;k=0}
     r.step(1/60,{right:tick>=30&&s.x<20.8,action:tick===47,jump:k>=0&&(k<27||(n!==2&&k>=28&&k<=52))});
     if(k>=0)k++;
     v=P.stepCamera(r,v,1/60);
     P.drawScene(g,l,r,v,id=>frames[id]);
     if(!ff.stdin.write(cv.data()))await require('events').once(ff.stdin,'drain');
    }
    ff.stdin.end();assert.equal((await done)[0],0);
    assert(!s.deaths&&n===3&&s.ground&&s.x>20);
    return;
   }
   if(process.argv.includes('--saltos')){
    vm.runInContext(fs.readFileSync(path.join(root,'enseada/saltos.js'),'utf8'),ctx);
    const P=ctx.window.CaveaustPlay,J=ctx.window.CaveJumps,phase=l.enc(l.cur());
    const warm=farol?{x:17.6,y:19}:{x:3.6,y:6};
    const rt=P.create(phase),floors=rt.surfaces(),from=J.pick(floors,warm);
    assert(from);
    const hits=J.scan(phase,from,{},true),traces=[0,28].map(delay=>J.trace(phase,from,{delay,hold:farol?48:120}));
    console.log(traces.map(t=>[t.reason,t.distance,t.landing?.margin,t.height]));
    const cv=createCanvas(1152,648),g=cv.getContext('2d'),ts=72;
    const left=farol?14.4:0,top=farol?12.3:0;
    l.playRender(g,cv.width,cv.height,left*K.T,top*K.T,ts/K.T,[],[],0);
    J.draw(g,{from,floors,hits,traces,hero:(g,x,y,t)=>P.drawHero(g,x,y,t,{ground:true,time:0,face:1},true,id=>frames[id])},-left*ts,-top*ts,ts);
    fs.writeFileSync(path.join(out,farol?'salto-farol.webp':'salto-enseada.webp'),cv.toBuffer('image/webp',94));
    return;
   }
  }
  let n=0;
  for(const [x,part,y=0] of stage?project.fases[0].setores.map((s,i)=>[s.x-8,farol?'farol-'+i:'setor'+i,s.y-4.5]):[[0,'enseada'],[8,'guincho']]){
   const cv=createCanvas(1536,864);l.playRender(cv.getContext('2d'),1536,864,x*K.T,y*K.T,96/K.T,[],[],1.25);
   if(stage){
    const [px,py]=poses[n],jump=!farol&&n===2;
    ctx.window.CaveaustPlay.drawHero(cv.getContext('2d'),(px-x)*96,(py-y)*96,96,
     {ground:!jump,time:1.25,face:1,walk:1.5,vx:n===1||n===4?4:0,vy:jump?-5:0},true,id=>frames[id]);
    n++;
   }
   fs.writeFileSync(path.join(out,(farol?'':'w1-')+part+'.webp'),cv.toBuffer('image/webp',94))
  }
 }
 if(process.argv.includes('--zip')){
  const o=l.cur().obj.find(o=>o.id==='moinho');
  if(o&&process.argv.includes('--hit')){o.hit={kind:'oneway',w:3.2,h:.15,x:.3,y:-2.8};o.f=1}
  await l.exportZip();assert(download);
  fs.writeFileSync(path.join(out,K.cfg.slug+'.zip'),Buffer.from(await download.arrayBuffer()));console.log('PASS ZIP',world);return;
 }
})().catch(err=>{console.error(err);process.exit(1)});
