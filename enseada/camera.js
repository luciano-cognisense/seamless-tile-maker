// Normalized framing is level data. Editor pan and the temporary test zoom
// never enter this record. X and Y are measured from the upper left.
(function(root){
 'use strict';
 function profile(data,horizon=false){
  const percent=(v,def,min,max)=>Number.isFinite(v)?Math.min(max,Math.max(min,Math.round(100*v)/100)):def;
  const mode=data?.vertical;
  return {zoom:percent(data?.zoom,1,.9,1.3),x:percent(data?.x,.44,.25,.75),
   y:percent(data?.y,horizon ? .67 : .61,.4,.75),
   vertical:mode==='horizonte'||mode==='pousos'?mode:horizon?'horizonte':'pousos'};
 }
 // Half-open rectangles in world tiles, tested at the character's feet.
 // Last zone wins. Copy every nested profile on import / phase duplication.
 function zones(input,W,H,dy=0){
  if(!Array.isArray(input))return [];
  const out=[],limit=(n,m)=>Math.max(0,Math.min(n,m));
  for(const a of input){
   if(!a||![a.x,a.y,a.w,a.h].every(Number.isFinite))continue;
   const x=limit(a.x,W),y=limit(a.y+dy,H);
   const w=limit(a.x+a.w,W)-x,h=limit(a.y+a.h+dy,H)-y;
   if(w<.01||h<.01)continue;
   out.push({nome:String(a.nome||'Zona '+(out.length+1)).slice(0,40),x,y,w,h,
    cx:Number.isFinite(a.cx)?limit(a.cx,W):x+w/2,
    cy:Number.isFinite(a.cy)?limit(a.cy+dy,H):y+h/2,
    fixa:a.fixa===true,camera:profile(a.camera)});
  }
  return out;
 }
 function active(list,p){
  for(let i=(list?.length||0)-1;i>=0;i--){
   const a=list[i];
   if(p.x>=a.x&&p.x<a.x+a.w&&p.y>=a.y&&p.y<a.y+a.h)return a;
  }
  return null;
 }
 function overlay(g,list,x0,y0,t,selected=-1){
  g.save();
  list.forEach((a,i)=>{
   const x=x0+t*a.x,y=y0+t*a.y,w=t*a.w,h=t*a.h;
   const color=i===selected?'#ffcd74':'#63f2cd';
   g.fillStyle=color+'35';g.fillRect(x,y,w,h);
   g.lineWidth=i===selected?3:2;g.strokeStyle='#07171f';g.strokeRect(x-1,y-1,w+2,h+2);
   g.strokeStyle=color;g.strokeRect(x,y,w,h);
   if(w>30&&h>18){
    g.font='bold 12px system-ui';
    let label=a.nome+' · '+Math.round(100*a.camera.zoom)+'%';
    if(g.measureText(label).width+10>w)label=''+(i+1);
    g.fillStyle='#061826e8';g.fillRect(x+1,y+1,g.measureText(label).width+8,17);
    g.fillStyle=color;g.fillText(label,x+5,y+14);
   }
  });
  g.restore();
 }
 // Project a floor sample near a section centre. Never create a spawn or
 // mutate the level to preview it. Include the real start and checkpoints.
 function points(phase){
  const list=[];
  for(const m of phase.marcadores||[])if(m.tipo==='inicio'||m.tipo==='checkpoint'){
   list.push({name:m.tipo==='inicio'?'Início':'Checkpoint',x:m.c+.5,y:m.r+1});
  }
  const sections=phase.setores?.length?phase.setores:[{nome:'Meio da fase',x:phase.cols/2,y:phase.rows/2}];
  const props=phase.objetos||[];
  const busy=props.filter(o=>['cv_caixa','cv_inventor','cv_geode','enseada_siri'].includes(o.id));
  for(const s of sections){
   let best=Infinity,point={name:s.nome,x:s.x,y:s.y+1};
   function sample(x,y){
    const overlap=busy.some(o=>Math.abs(o.x-x)<.94&&Math.abs(o.y-y)<1);
    const score=Math.hypot(x-s.x,(y-s.y-1.4)*.85)+(overlap?2:0);
    if(score<best){best=score;point={name:s.nome,x,y}}
   }
   // Whole-object floors (cliffs, bridges and boats) are not grid tiles.
   for(const o of props)if(o.hit){
    const b=o.hit,c=o.x+(o.f?-b.x:b.x),y=o.y+b.y-b.h/2;
    const n=Math.max(1,Math.ceil(b.w));
    for(let j=0;j<n;j++)sample(c+b.w*((j+.5)/n-.5),y);
   }
   phase.camadas.frente.forEach((row,r)=>{
    for(let c=0;c<row.length;c++){
     if(!'=DU#RcQ'.includes(row[c]))continue;
     sample(c+.5,r);
    }
   });
   list.push(point);
  }
  return list;
 }
 // Measure the standing pose itself, excluding atlas padding and the rim.
 function visibleHeight(im,tiles){
  const cv=document.createElement('canvas');
  cv.width=im.naturalWidth;cv.height=im.naturalHeight;
  const g=cv.getContext('2d');g.drawImage(im,0,0);
  const d=g.getImageData(0,0,cv.width,cv.height).data;
  let lo=cv.height,hi=-1;
  for(let i=3;i<d.length;i+=4)if(d[i]>20){
   const y=Math.floor(i/(4*cv.width));lo=Math.min(lo,y);hi=y;
  }
  return hi<0?0:tiles*(hi-lo+1)/cv.height;
 }
 function install(){
  const $=id=>document.getElementById(id),dialog=$('shotDialog'),cv=$('shotCanvas');
  const fields=['zoom','x','y'],field=k=>$('shot_'+k);
  let lv,sim,samples,horizon,actor,frame,standing;
  const read=()=>profile({zoom:+field('zoom').value/100,x:+field('x').value/100,
   y:+field('y').value/100,vertical:field('vertical').value},horizon);
  const map=$('zoneMap'),list=$('zoneList'),coords=['x','y','w','h','cx','cy'];
  let base,areas,idx=-1,phase,anchor,action='',drag,art,scale,ox,oy,shot;
  const zone=()=>areas[idx];
  const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
  function saveModel(){
   if(zone())zone().camera=read();else base=read();
  }
  function names(){
   list.replaceChildren(new Option('Câmera padrão','-1'),
    ...areas.map((a,i)=>new Option((i+1)+' · '+a.nome,String(i))));
   list.value=String(idx);
  }
  function prompt(mode=''){
   action=mode;drag=null;
   $('zoneHint').dataset.drawing=mode?'yes':'no';
   $('zoneHint').textContent=mode?'Arraste no mapa para delimitar a zona. Clique no botão novamente para cancelar.':
    'Clique no mapa para simular a posição dos pés. Contorno branco: tela do jogo. Verde e âmbar: zonas.';
   $('zoneAdd').textContent=mode==='new'?'Cancelar desenho':'+ Nova zona';
   $('zoneEdit').textContent=mode==='edit'?'Cancelar desenho':'Redesenhar';
   $('shotApply').disabled=!!mode;
   drawMap();
  }
  function geometry(){
   const a=zone();
   if(!a)return;
   for(const k of coords){
    const el=$('zone_'+k),size=['x','w','cx'].includes(k)?lv.cols:lv.rows;
    el.value=+a[k].toFixed(2);
    el.max=k==='w'?lv.cols-a.x:k==='h'?lv.rows-a.y:k==='x'||k==='y'?size-.5:size;
   }
  }
  function inZone(a,p){return active([a],p)===a}
  function sampleZone(a){
   const candidates=samples.filter(p=>inZone(a,p));
   if(candidates.length)return candidates[0];
   // Reuse the same surface finder, including whole-object collisions.
   const p=points({...phase,marcadores:[],setores:[{nome:a.nome,x:a.x+a.w/2,y:a.y+a.h/2}]})[0];
   return inZone(a,p)?p:{x:a.x+a.w/2,y:a.y+a.h/2};
  }
  function layout(){
   const a=zone(),fixed=!!a?.fixa;
   $('zoneEdit').hidden=$('zoneFields').hidden=$('zoneDelete').hidden=!a;
   $('shotFollow').hidden=fixed;$('zoneCenter').hidden=!fixed;
   $('zoneInfo').textContent=!a?'Fora das zonas, vale a câmera padrão. Nas sobreposições, prevalece a última zona da lista.':
    (fixed?'Centro em tiles desde o canto superior esquerdo. A câmera só cede para manter o personagem visível.':
     'Área em tiles desde o canto superior esquerdo. Os pés ativam a zona. A transição de câmera é suave.');
   if(a){
    $('zoneName').value=a.nome;$('zoneMode').value=fixed?'fixed':'follow';geometry();
   }
  }
  function choose(i,p){
   idx=i;names();layout();prompt();
   anchor=p||(zone()?sampleZone(zone()):samples[0]);
   const j=samples.indexOf(anchor);
   $('shotPoint').value=j<0?'map':String(j);
   fill(zone()?.camera||base);
  }
  // Cache the full level at map resolution; sliders only repaint the overlays.
  function rebuild(){
   if(!dialog.open||!sim)return;
   const L=root.__lvl,dpr=Math.min(root.devicePixelRatio||1,2);
   map.width=Math.max(1,Math.round(map.clientWidth*dpr));
   map.height=Math.max(1,Math.round(map.clientHeight*dpr));
   scale=Math.min((map.width-6)/lv.cols,(map.height-6)/lv.rows);
   if(!(scale>0))return;
   ox=(map.width-lv.cols*scale)/2;oy=(map.height-lv.rows*scale)/2;
   art=document.createElement('canvas');art.width=map.width;art.height=map.height;
   const z=scale/L.K.T;
   const g=art.getContext('2d');
   g.save();g.beginPath();g.rect(ox,oy,lv.cols*scale,lv.rows*scale);g.clip();
   L.mapRender(g,map.width,map.height,-ox/z,-oy/z,z);g.restore();
   drawMap();
  }
  function drawMap(){
   if(!art||!dialog.open)return;
   const g=map.getContext('2d');g.clearRect(0,0,map.width,map.height);g.drawImage(art,0,0);
   g.fillStyle='#04132255';g.fillRect(0,0,map.width,map.height);
   overlay(g,areas,ox,oy,scale,idx);
   if(shot&&anchor){
    const rect=[ox+shot.x*scale,oy+shot.y*scale,16*scale/shot.z,9*scale/shot.z];
    g.lineWidth=4;g.strokeStyle='#03192b';g.strokeRect(...rect);
    g.lineWidth=2;g.strokeStyle='white';g.strokeRect(...rect);
    g.beginPath();g.arc(ox+anchor.x*scale,oy+anchor.y*scale,4,0,Math.PI*2);
    g.strokeStyle='#00192a';g.stroke();g.fillStyle='#fff';g.fill();
   }
   if(drag){
    const b=box(drag.start,drag.end);
    g.fillStyle='#fed88a60';g.strokeStyle='#ffdb83';g.lineWidth=2;
    const rect=[ox+b.x*scale,oy+b.y*scale,b.w*scale,b.h*scale];
    g.fillRect(...rect);g.strokeRect(...rect);
   }
  }
  function at(e){
   const r=map.getBoundingClientRect();
   return {x:bound(((e.clientX-r.left)*map.width/r.width-ox)/scale,0,lv.cols),
           y:bound(((e.clientY-r.top)*map.height/r.height-oy)/scale,0,lv.rows)};
  }
  function box(p,q){
   const x=Math.min(lv.cols-1,Math.floor(Math.min(p.x,q.x))),y=Math.min(lv.rows-1,Math.floor(Math.min(p.y,q.y)));
   const w=Math.max(1,Math.ceil(Math.max(p.x,q.x))-x),h=Math.max(1,Math.ceil(Math.max(p.y,q.y))-y);
   return {x,y,w,h,cx:x+w/2,cy:y+h/2};
  }
  $('zoneAdd').onclick=()=>prompt(action==='new'?'':'new');
  $('zoneEdit').onclick=()=>prompt(action==='edit'?'':'edit');
  $('zoneDelete').onclick=()=>{areas.splice(idx,1);choose(-1,anchor)};
  list.onchange=()=>choose(+list.value);
  $('zoneMode').onchange=()=>{zone().fixa=$('zoneMode').value==='fixed';layout();preview()};
  $('zoneName').onchange=()=>{zone().nome=$('zoneName').value.trim()||'Zona '+(idx+1);names();layout();drawMap()};
  for(const k of coords)$('zone_'+k).onchange=e=>{
   const a=zone(),el=e.target;
   if(el.value!==''&&Number.isFinite(+el.value))a[k]=bound(+el.value,+el.min,+el.max);
   a.w=Math.min(a.w,lv.cols-a.x);a.h=Math.min(a.h,lv.rows-a.y);
   geometry();
   if(!inZone(a,anchor)){anchor=sampleZone(a);$('shotPoint').value='map'}
   preview();
  };
  function inspect(p){choose(areas.indexOf(active(areas,p)),p)}
  map.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   const p=at(e);
   if(!action){inspect(p);return}
   map.setPointerCapture(e.pointerId);
   drag={start:p,end:p,id:e.pointerId};drawMap();
  };
  map.onpointermove=e=>{if(drag?.id===e.pointerId){drag.end=at(e);drawMap()}};
  map.onpointercancel=()=>{drag=null;drawMap()};
  map.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const b=box(drag.start,at(e));drag=null;
   if(action==='edit')Object.assign(zone(),b);
   else idx=areas.push({...b,nome:'Zona '+(areas.length+1),fixa:false,camera:{...base}})-1;
   choose(idx);
  };
  if(root.ResizeObserver)new root.ResizeObserver(rebuild).observe(map);
  function fill(model){
   for(const k of fields)field(k).value=Math.round(model[k]*100);
   field('vertical').value=model.vertical;
   preview();
  }
  function preview(){
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{
    if(!dialog.open||!sim)return;
    const L=root.__lvl,play=root.CaveaustPlay,c=read(),p=anchor;
    sim.framing=c;
    sim.zones=zone()?[{...zone(),camera:c}]:[];
    Object.assign(sim.s,{ground:true,x:p.x,y:p.y,vy:0,face:1,time:0});
    const v=play.camera(sim,c.zoom,null,0),ts=cv.width*v.z/16,T=L.K.T,g=cv.getContext('2d');
    shot=v;drawMap();
    g.clearRect(0,0,cv.width,cv.height);
    L.playRender(g,cv.width,cv.height,v.x*T,v.y*T,ts/T,[],[],0);
    const x=(p.x-v.x)*ts,y=(p.y-v.y)*ts;
    if(standing)play.drawHero(g,x,y,ts,sim.s,L.K.cfg.world!=='w3',()=>actor);
    for(const k of fields)$('shotVal_'+k).textContent=field(k).value+'%';
    const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1});
    $('shotSize').textContent=fmt(16/v.z)+' × '+fmt(9/v.z)+' tiles';
    $('shotHeight').textContent=standing?fmt(standing*100*v.z/9)+'% da altura':'—';
    $('shotActual').textContent='Pés no quadro: '+Math.round(x/cv.width*100)+'% × '+Math.round(y/cv.height*100)+'%';
   });
  }
  $('lCamera').onclick=()=>{
   const L=root.__lvl;if(!L.K)return;
   lv=L.cur();phase=L.enc(lv);const cfg=L.K.cfg;
   areas=zones(phase.zonasCamera,lv.cols,lv.rows);art=shot=null;
   sim=root.CaveaustPlay.create({...phase,farol:!!cfg.farol,travessia:!!cfg.travessia});
   horizon=sim.bay&&!sim.farol;
   samples=points(phase);
   $('shotPoint').replaceChildren(...samples.map((p,i)=>new Option(p.name,String(i))),new Option('Ponto no mapa','map'));
   const section=lv.setores?.[+$('lSector').value];
   const at=samples.findIndex(p=>p.name===section?.nome);
   base=profile(lv.camera,horizon);
   $('shotName').textContent=lv.nome;
   standing=0;actor=new Image();
   actor.onload=function(){
    if(actor!==this)return;
    standing=visibleHeight(this,cfg.world==='w3' ? .92 : root.CaveaustHero.height);preview();
   };
   actor.src='playassets/'+(cfg.world==='w3'?'hero0':root.CaveaustHero.idle)+'.webp';
   dialog.showModal();choose(-1,samples[at<0?samples.length-1:at]);rebuild();
   Promise.all([...L.objMap().values()].map(it=>it.ready)).then(()=>{rebuild();preview()});
  };
  for(const k of fields.concat('vertical'))field(k).oninput=()=>{saveModel();preview()};
  $('shotPoint').onchange=e=>{if(e.target.value!=='map')inspect(samples[+e.target.value])};
  $('shotReset').onclick=()=>{
   if(zone()){
    const a=zone();a.fixa=false;a.cx=a.x+a.w/2;a.cy=a.y+a.h/2;layout();
   }
   fill(zone()?base:profile(null,horizon));saveModel();
  };
  $('shotCancel').onclick=()=>dialog.close();
  $('shotApply').onclick=()=>{
   if(lv===root.__lvl.cur()){
    saveModel();lv.camera=base;lv.zonasCamera=zones(areas,lv.cols,lv.rows);
    root.__lvl.save();root.__lvl.redraw();
    $('lCamera').textContent='Câmera · '+Math.round(lv.camera.zoom*100)+'%';
   }
   dialog.close();
  };
  dialog.onclose=()=>{cancelAnimationFrame(frame);sim=null;art=null};
 }
 root.CaveCamera={profile,points,install,zones,active,overlay};
 if(typeof module!=='undefined')module.exports=root.CaveCamera;
})(typeof window==='undefined'?globalThis:window);
