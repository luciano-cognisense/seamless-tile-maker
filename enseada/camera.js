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
  function fill(model){
   for(const k of fields)field(k).value=Math.round(model[k]*100);
   field('vertical').value=model.vertical;
   preview();
  }
  function preview(){
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{
    if(!dialog.open||!sim)return;
    const L=root.__lvl,play=root.CaveaustPlay,c=read(),p=samples[+$('shotPoint').value];
    sim.framing=c;
    Object.assign(sim.s,{ground:true,x:p.x,y:p.y,vy:0,face:1,time:0});
    const v=play.camera(sim,c.zoom,null,0),ts=cv.width*v.z/16,T=L.K.T,g=cv.getContext('2d');
    g.clearRect(0,0,cv.width,cv.height);
    L.playRender(g,cv.width,cv.height,v.x*T,v.y*T,ts/T,[],[],0);
    const x=(p.x-v.x)*ts,y=(p.y-v.y)*ts;
    play.drawHero(g,x,y,ts,sim.s,L.K.cfg.world!=='w3',()=>actor);
    for(const k of fields)$('shotVal_'+k).textContent=field(k).value+'%';
    const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1});
    $('shotSize').textContent=fmt(16/v.z)+' × '+fmt(9/v.z)+' tiles';
    $('shotHeight').textContent=standing?fmt(standing*100*v.z/9)+'% da altura':'—';
    $('shotActual').textContent='Pés no quadro: '+Math.round(x/cv.width*100)+'% × '+Math.round(y/cv.height*100)+'%';
   });
  }
  $('lCamera').onclick=()=>{
   const L=root.__lvl;if(!L.K)return;
   lv=L.cur();const phase=L.enc(lv),cfg=L.K.cfg;
   sim=root.CaveaustPlay.create({...phase,farol:!!cfg.farol,travessia:!!cfg.travessia});
   horizon=sim.bay&&!sim.farol;
   samples=points(phase);
   $('shotPoint').replaceChildren(...samples.map((p,i)=>new Option(p.name,String(i))));
   const section=lv.setores?.[+$('lSector').value];
   const at=samples.findIndex(p=>p.name===section?.nome);
   $('shotPoint').selectedIndex=at<0?samples.length-1:at;
   $('shotName').textContent=lv.nome;
   standing=0;actor=new Image();
   actor.onload=function(){
    if(actor!==this)return;
    standing=visibleHeight(this,cfg.world==='w3' ? .92 : root.CaveaustHero.height);preview();
   };
   actor.src='playassets/'+(cfg.world==='w3'?'hero0':root.CaveaustHero.idle)+'.webp';
   dialog.showModal();fill(profile(lv.camera,horizon));
   Promise.all([...L.objMap().values()].map(it=>it.ready)).then(preview);
  };
  for(const k of fields.concat('vertical'))field(k).oninput=preview;
  $('shotPoint').onchange=preview;
  $('shotReset').onclick=()=>fill(profile(null,horizon));
  $('shotCancel').onclick=()=>dialog.close();
  $('shotApply').onclick=()=>{
   if(lv===root.__lvl.cur()){
    lv.camera=read();root.__lvl.save();
    $('lCamera').textContent='Câmera · '+Math.round(lv.camera.zoom*100)+'%';
   }
   dialog.close();
  };
  dialog.onclose=()=>{cancelAnimationFrame(frame);sim=null};
 }
 root.CaveCamera={profile,points,install};
 if(typeof module!=='undefined')module.exports=root.CaveCamera;
})(typeof window==='undefined'?globalThis:window);
