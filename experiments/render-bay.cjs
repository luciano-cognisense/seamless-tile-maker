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
for(const [,f] of html.matchAll(/<script src="((?:caveaust-hd|enseada)\/[^"]+)"/g))vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const data=key=>ctx.window['__'+key];
(async()=>{
 Object.assign(w.CFG,project.config);
 for(const [key,url] of Object.entries(data('texHD')[world])){const im=await loadImage(url),cv=createCanvas(im.width,im.height);cv.getContext('2d').drawImage(im,0,0);w.BI[world+':'+key]={src:cv,rep:1,quant:false}}
 for(const [key,url] of Object.entries(data('bgHD')[world]))t.BGI[world+':'+key]=await loadImage(url);
 const K=w.buildKit(w.CFG);t.set(K,project);

 if(bay){
  const m=t.objMap();await Promise.all([...m.values()].map(it=>it.ready));
  for(const [x,part,y=0] of stage?project.fases[0].setores.map((s,i)=>[s.x-8,farol?'farol-'+i:'setor'+i,s.y-4.5]):[[0,'enseada'],[8,'guincho']]){
   const cv=createCanvas(1536,864);l.playRender(cv.getContext('2d'),1536,864,x*K.T,y*K.T,96/K.T,[],[],1.25);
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
