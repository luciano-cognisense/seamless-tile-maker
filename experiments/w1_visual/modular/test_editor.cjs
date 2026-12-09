// Execute real editor functions with a native Canvas backend, without browser UI.
// Requires npm @napi-rs/canvas (available in the development environment).
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),vm=require('vm');
const {createCanvas,ImageData,Image,loadImage}=require('@napi-rs/canvas');
const here=__dirname,root=path.resolve(here,'../../..'),out=process.argv[2]||'/tmp/w1-test';
fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const project=JSON.parse(fs.readFileSync(process.env.CAVEAUST_PROJECT||path.join(here,'fase_pier_continuo.json')));
function script(marker){
 const p=html.indexOf(marker),a=html.lastIndexOf('(()=>{',p),b=html.indexOf('</script>',p);assert(a>=0&&b>p);
 return html.slice(a,b);
}
const ctx=vm.createContext({console,ImageData,Image,TextEncoder,atob,Uint8Array,Uint8ClampedArray,performance,
 document:{createElement:n=>{assert.equal(n,'canvas');return createCanvas(1,1)}},window:{},localStorage:{getItem:()=>null},
 setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},clearInterval:()=>{}});
const world=script('MODO CENÁRIOS — kits').replace('initUI();','').replace('initExtra();',`window.__wld={CFG,buildKit,platformName,godot,composeDemo,sceneCanvas,rngf,BI,worldFiles};`);
vm.runInContext(world,ctx);
const w=ctx.window.__wld;ctx.window.__util={rngf:w.rngf,canvasBytes:async c=>c.toBuffer('image/png')};
const level=script('MODO LEVEL — editor').replace('initUI();',`window.test={set(K0,p){K=K0;PROJ.levels=p.fases.map(dec);PROJ.cur=p.atual;cache.clear();PAR=null;OBJC.clear()},select(i){PROJ.cur=i;cache.clear();PAR=null},render,BGI,setCell,getParallax,parallaxFiles,levelGd,objectFiles};`);
vm.runInContext(level,ctx);
const l=ctx.window.__lvl,t=ctx.window.test;
const data=(key)=>JSON.parse(html.match(new RegExp('window\\.__'+key+'=(.*?);\\s*\\n'))[1]);
(async()=>{
 Object.assign(w.CFG,project.config);
 const tx=data('texHD').w1;
 for(const [key,url] of Object.entries(tx)){const im=await loadImage(url);const cv=createCanvas(im.width,im.height);cv.getContext('2d').drawImage(im,0,0);w.BI['w1:'+key]={src:cv,rep:1,quant:false}}
 const bg=data('bgHD').w1;for(const [key,url] of Object.entries(bg))t.BGI['w1:'+key]=await loadImage(url);
 const pack=JSON.parse(fs.readFileSync(process.env.CAVEAUST_PACK||path.join(here,'../output/pacote_w1_poc.json')));
 for(const item of pack.itens)item.id='u_'+pack.nome.replace(/\W+/g,'').slice(0,10)+'_'+item.id;
 ctx.window.__sprHD={packs:[pack]};
 const K=w.buildKit(w.CFG);t.set(K,project);
 function platform(c,r=6){return l.tileAt(l.cur(),'frente',c,r)}
 for(const [i,n] of [2,10,50].entries()){
   t.select(i);const names=[];
   for(let c=4;c<4+n;c++){const tile=platform(c);assert(tile);assert.equal(tile.kind,'oneway');assert.equal(tile.poly[0][1],-48);assert.equal(tile.poly[1][0],48);names.push(tile.name);}
   assert.match(names[0],/^plat_l/);assert.match(names.at(-1),/^plat_r/);
   if(n>6)assert.equal(new Set(names.slice(1,-1).map(n=>n.replace('_poste',''))).size,6);
   const px=(tile,x)=>Buffer.from(tile.canvas.getContext('2d').getImageData(x,0,1,K.T).data);
   for(let c=4;c<3+n;c++)assert.deepEqual(px(platform(c),95),px(platform(c+1),0));
   // Remove a cell and check both neighboring caps; repaint and verify restoration.
   const mid=4+Math.floor(n/2);t.setCell(l.cur(),'frente',mid,6,'');assert.equal(platform(mid),null);assert.match(platform(mid-1).name,/^plat_(r|single)/);
   if(mid+1<4+n)assert.match(platform(mid+1).name,/^plat_(l|single)/);
   t.setCell(l.cur(),'frente',mid,6,'=');assert.deepEqual(Array.from({length:n},(_,j)=>platform(j+4).name),names);
   console.log('PASS run',n,'tiles: seam, one-way, erase/repaint, variants');
 }
 // Rendering same canvas routine used in Fase, including actual embedded backgrounds.
 t.select(2);const c=createCanvas(1536,700);t.render(c.getContext('2d'),c.width,c.height,2*96,3*96,1,{grid:false,markers:false,ui:false});
 await new Promise(r=>setTimeout(r,400));t.render(c.getContext('2d'),c.width,c.height,2*96,3*96,1,{grid:false,markers:false,ui:false});
 fs.writeFileSync(path.join(out,'demo.png'),c.toBuffer('image/png'));
 if(project.config.coastArt){
   const hero=createCanvas(1536,864);t.render(hero.getContext('2d'),hero.width,hero.height,2*96,1.72*96,1,{grid:false,markers:false,ui:false});
   fs.writeFileSync(path.join(out,'demo_hero.png'),hero.toBuffer('image/png'));
   const water=(col,row)=>l.tileAt(l.cur(),'agua',col,row);
   for(const [i,n] of ['topo','corpo','profundo','fundo','fundo'].entries())assert.equal(water(4,6+i).name,`liquido_${n}_f0`);
   const edge=(tile,y)=>Buffer.from(tile.canvas.getContext('2d').getImageData(0,y,K.T,1).data);
   for(let i=6;i<10;i++)assert.deepEqual(edge(water(4,i),95),edge(water(4,i+1),0));
   t.setCell(l.cur(),'agua',4,7,'');assert.equal(water(4,8).name,'liquido_topo_f0');assert.equal(water(4,10).name,'liquido_profundo_f0');
   t.setCell(l.cur(),'agua',4,7,'~');assert.equal(water(4,10).name,'liquido_fundo_f0');
   const floor=(col,row)=>l.tileAt(l.cur(),'fundo',col,row);
   assert.equal(floor(5,10).name,'fundo_mar_topo');assert.equal(floor(5,11).name,'fundo_mar_corpo');
   assert.equal(floor(5,10).poly,null);assert.deepEqual(edge(floor(5,10),95),edge(floor(5,11),0));
   console.log('PASS coastal water: depth variants, exact vertical seams, erase/repaint cache invalidation, decorative seafloor');
 }
 const all=createCanvas(58*96,12*96);t.render(all.getContext('2d'),all.width,all.height,0,0,1,{grid:false,markers:false,ui:false});fs.writeFileSync(path.join(out,'run50.png'),all.toBuffer('image/png'));
 if(project.fases.length>3){
   t.select(3);const lv=l.cur(),phase=project.fases[3];
   const px=(tile,x)=>Buffer.from(tile.canvas.getContext('2d').getImageData(x,0,1,K.T).data);
   let seams=0,cells=0;
   for(let r=0;r<phase.rows;r++)for(let c=0;c<phase.cols;c++)if(phase.camadas.frente[r][c]==='='){
      const ti=platform(c,r);assert.equal(ti.kind,'oneway');assert.equal(ti.poly[0][1],-48);cells++;
      if(phase.camadas.frente[r][c+1]==='='){assert.deepEqual(px(ti,95),px(platform(c+1,r),0));seams++}
   }
   assert.equal(l.enc(lv).objetos.filter(o=>o.z).length,phase.objetos.filter(o=>o.z).length);
   const views=[[1.7,2.05],[17.1,1.55],[37.4,2.55]];
   for(const [i,[x,y]] of views.entries()){
      const cv=createCanvas(1536,864);t.render(cv.getContext('2d'),cv.width,cv.height,x*96,y*96,1,{grid:false,markers:false,ui:false});
      await new Promise(r=>setTimeout(r,300));t.render(cv.getContext('2d'),cv.width,cv.height,x*96,y*96,1,{grid:false,markers:false,ui:false});
      fs.writeFileSync(path.join(out,'market_'+i+'.png'),cv.toBuffer('image/png'));
   }
   const cv=createCanvas(64*96,14*96);t.render(cv.getContext('2d'),cv.width,cv.height,0,0,1,{grid:false,markers:false,ui:false});
   fs.writeFileSync(path.join(out,'market_full.png'),cv.toBuffer('image/png'));
   console.log('PASS market phase:',cells,'one-way cells;',seams,'exact horizontal seams; object depth preserved');
 }
 if(project.fases.length>4){
   t.select(4);
   for(const [i,[x,y]] of [[1.7,1.6],[54.0,1.2],[59.5,1.25]].entries()){
      const cv=createCanvas(1536,864);t.render(cv.getContext('2d'),cv.width,cv.height,x*96,y*96,1,{grid:false,markers:false,ui:false});
      await new Promise(r=>setTimeout(r,350));t.render(cv.getContext('2d'),cv.width,cv.height,x*96,y*96,1,{grid:false,markers:false,ui:false});
      fs.writeFileSync(path.join(out,'village_'+i+'.png'),cv.toBuffer('image/png'));
   }
   assert.equal(platform(60,6).kind,'oneway');assert(platform(61,6).poly);
   console.log('PASS wooden deck meets solid terrain at tile 61; actual village renderer captures');
 }
 // The real exported atlas and TileSet used by Godot.
 const prefix='m1_costa',dir=path.join(out,prefix);fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'atlas.png'),K.atlas.toBuffer('image/png'));fs.writeFileSync(path.join(dir,'tileset.tres'),w.godot(K,prefix));
 const defs=[];for(const n of [2,10,50]){
   t.select([2,10,50].indexOf(n));const cells=Array.from({length:n},(_,i)=>platform(i+4).pos);
   defs.push({n,cells});
 }
 fs.writeFileSync(path.join(out,'runs.json'),JSON.stringify(defs));
 // Legacy selector remains unchanged, including other worlds with flag.
 const Kold={cfg:{world:'w2',pier3d:true,seed:1}};assert.equal(w.platformName(Kold,true,true,false,2,0),'plat_m_b');
 console.log('PASS legacy selector; atlas, actual renderer and Godot resources exported');
 if(project.config.coastArt){
   t.select(2);
   const bg=await t.parallaxFiles(prefix),ob=await t.objectFiles(prefix);
   for(const a of [...bg,...ob.files]){const f=path.join(out,a.name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,a.data)}
   fs.writeFileSync(path.join(dir,'fase_costa.gd'),t.levelGd(l.cur(),prefix,ob.defs||''));
   fs.writeFileSync(path.join(dir,'fase_costa.tscn'),`[gd_scene load_steps=2 format=3]\n\n[ext_resource type="Script" path="res://${prefix}/fase_costa.gd" id="1"]\n\n[node name="Costa" type="Node2D"]\nscript = ExtResource("1")\n`);
   if(project.fases.length>3){
      t.select(3);fs.writeFileSync(path.join(dir,'fase_mercado.gd'),t.levelGd(l.cur(),prefix,ob.defs||''));
      fs.writeFileSync(path.join(dir,'fase_mercado.tscn'),`[gd_scene load_steps=2 format=3]\n\n[ext_resource type="Script" path="res://${prefix}/fase_mercado.gd" id="1"]\n\n[node name="Mercado" type="Node2D"]\nscript = ExtResource("1")\n`);
   }
   console.log('PASS real Godot level resources, parallax textures and objects exported');
 }
})().catch(e=>{console.error(e);process.exit(1)});
