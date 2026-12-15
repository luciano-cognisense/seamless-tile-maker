// Editor-only trajectory sampler. No second gravity or collision implementation.
(function(root){
 'use strict';
 const Play=root.CaveaustPlay||(typeof require==='function'?require('../playtest.js'):null);
 const Hz=60, dt=1/Hz;
 const simple='#64ffe1',double='#ffcd64',ink='#071b29',miss='#ff8f88';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function pick(floors,p,tolerance=.75){
  let best=null,score=Infinity;
  for(const a of floors){
   const dx=Math.max(a.l-p.x,0,p.x-a.r),dy=Math.abs(a.y-p.y);
   if(dx>.28||dy>tolerance||dy+dx>=score)continue;
   const pad=Math.min(.04,(a.r-a.l)/2);
   best={id:a.id,x:clamp(p.x,a.l+pad,a.r-pad),y:a.y};
   score=dy+dx;
  }
  return best;
 }
 function contact(r){
  const {s,half}=r;
  const feet=r.surfaces().filter(b=>Math.abs(b.y-s.y)<.0011);
  const b=feet.find(a=>s.onLift&&s.onLift===a.lift)||
   feet.find(a=>s.x>=a.l&&s.x<=a.r)||feet.find(a=>s.x>a.l-a.edge&&s.x<a.r+a.edge);
  if(!b)return null;
  let l=b.l,end=b.r;
  // Don't count a seam between two flush piers as an abyss.
  for(const a of feet.sort((a,b)=>a.l-b.l)){
   if(a.l<=end+.0001&&a.r>=l-.0001)end=Math.max(end,a.r);
  }
  for(const a of feet.reverse())if(a.l<=end+.0001&&a.r>=l-.0001)l=Math.min(l,a.l);
  return {id:b.id,l,r:end,y:b.y,moving:!!b.moving,margin:Math.min(s.x-l,end-s.x)-half};
 }
 function inputAt(i,{dir,hold,delay}){
  const steer=hold>=120||i<hold;
  return {left:dir<0&&steer,right:dir>0&&steer,jump:!delay||i!==delay-1};
 }
 function depart(phase,from,{dir,run}){
  const r=Play.create(phase);
  if(!r.place({...from,dir}))throw Error('Piso de saída indisponível');
  if(run)r.s.vx=dir*r.runSpeed;
  return r;
 }
 // All durations are physics ticks. A timed trial starts at rest, including
 // when waiting on a moving deck. Never advance enemies in isolation.
 function trace(phase,from,{dir=1,run=false,delay=0,hold=120,wait=0,settle=0}={}){
  const opts={dir,run:run&&!wait,hold,delay,wait},r=depart(phase,from,opts),s=r.s;
  let frames=0,stage='wait',failure='',landing=null,second=null,reason='Sem pouso',touch=null;
  const point=()=>({x:s.x,y:s.y});
  function advance(keys){
   r.step(dt,keys);frames++;
   if(s.deaths||(settle&&s.hits)){
    failure=s.hits?'enemy':'fall';
    reason=s.hits?'Inimigo':'Queda';
    return false;
   }
   return true;
  }
  const origin=point();
  for(let i=0;i<wait;i++){
   if(!advance({}))break;
   if(!s.ground||s.won){failure='start';reason='Saída interrompida';break}
  }
  const path=[failure?origin:point()];
  let apex=path[0];
  if(!failure){
   stage='flight';
   for(let i=0;i<240;i++){
    if(!advance(inputAt(i,opts)))break;
    if(s.boostAt&&!second)second=path[i];
    const p=point();path.push(p);
    if(p.y<apex.y)apex=p;
    if(s.ground){landing=contact(r);reason=landing?'Pouso':'Contato';touch=frames;break}
    if(s.won){reason='Chegada';break}
   }
  }
  if(landing&&settle){
   stage='after';
   for(let i=0;i<settle&&!s.won;i++){
    if(!advance({}))break;
    if(!s.ground){failure='slip';reason='Saiu do piso';break}
   }
  }
  const end=path[path.length-1];
  return {...opts,path,apex,second,landing,reason,end,stomps:s.stomps,hits:s.hits,
   height:path[0].y-apex.y,distance:Math.abs(end.x-path[0].x),time:(path.length-1)*dt,
   frames,touch,settle,stage,failure,impact:s.lastHit||null,died:!!s.deaths};
 }
 // Always step the same engine. Backward scrubbing restarts an isolated run,
 // which also rewinds moving platforms, enemies and picked-up items.
 function playback(phase,from,a){
  const wait=a.wait||0,end=a.touch??(a.settle?a.frames:wait+a.path.length-1);
  let runtime,frame=-1,max=a.settle?a.frames:end+(a.landing?13:0);
  function seek(to){
   to=clamp(Math.round(to),0,max);
   if(!runtime||to<frame){runtime=depart(phase,from,a);frame=0}
   while(frame<to){
    runtime.step(dt,frame>=wait&&frame<end?inputAt(frame-wait,a):{},!!a.settle);
    frame++;
    if(runtime.s.deaths&&!a.settle){
     max=frame-1;
     return seek(max);
    }
   }
   return runtime;
  }
  seek(0);
  return {seek,end,get max(){return max},get frame(){return frame},get runtime(){return runtime}};
 }
 // Sample steering durations and second-button timings. An empty set isn't
 // evidence of impossibility: no reversals, short hops or alternative starts.
 function scan(phase,from,settings,bay,delays=bay?[0,16,24,32,40,48]:[0]){
  const hits=[];
  for(const delay of delays){
   for(let hold=0;hold<=120;hold+=4){
    const t=trace(phase,from,{...settings,delay,hold});
    if(t.landing&&(!delay||t.second)){
     const {landing,end}=t;
     hits.push({delay,hold,id:landing.id,margin:landing.margin,x:end.x,y:end.y});
    }
    if(hold>=t.path.length)break;
   }
  }
  return hits;
 }
 function target(hits,p){
  return hits.filter(h=>h.id===p.id).sort((a,b)=>{
   const cost=h=>Math.abs(p.x-h.x)+Math.max(0,.15-h.margin)*3;
   return cost(a)-cost(b)||a.delay-b.delay;
  })[0];
 }
 // Three seconds of possible launch instants, both endpoints included.
 const horizon=3*Hz,settleTicks=15;
 function trial(phase,from,options,wait){
  return trace(phase,from,{...options,run:false,wait,settle:settleTicks});
 }
 function outcome(a,origin,goal=''){
  if(a.hits)return 'enemy';
  if(a.failure||!a.landing||a.delay&&!a.second)return 'miss';
  if(goal?a.landing.id!==goal:a.landing.id===origin)return 'miss';
  return a.landing.margin<.2?'edge':'safe';
 }
 function windows(samples,origin,goal=''){
  const bands=[],safe=[];
  for(const a of samples){
   const state=outcome(a,origin,goal),id=a.landing?.id;
   let last=bands.at(-1);
   if(!last||last.state!==state||last.end+1!==a.wait||state==='safe'&&last.id!==id){
    last={state,id,start:a.wait,end:a.wait};bands.push(last);
    if(state==='safe')safe.push(last);
   }else last.end=a.wait;
  }
  safe.sort((a,b)=>(b.end-b.start)-(a.end-a.start)||a.start-b.start);
  const best=safe[0],count=safe.reduce((n,b)=>n+b.end-b.start+1,0);
  return {bands,count,best,mid:best?Math.floor((best.start+best.end)/2):null};
 }
 const num=(v,n=2)=>v.toFixed(n).replace('.',',');
 function draw(g,model,x0,y0,t){
  const {floors,hits,from,aim,hover,sample,goal,state}=model;
  const traces=sample?[sample]:model.traces;
  const X=x=>x0+x*t,Y=y=>y0+y*t;
  g.save();
  g.fillStyle='rgba(5,18,35,.36)';g.fillRect(0,0,g.canvas.width,g.canvas.height);
  g.lineCap='round';g.lineJoin='round';
  const line=(x,y,r,b)=>{g.beginPath();g.moveTo(x,y);g.lineTo(r,b)};
  function stroke(color,w=3,dash=[]){
   g.setLineDash([]);g.strokeStyle=ink;g.lineWidth=w+3;g.stroke();
   g.setLineDash(dash);g.lineWidth=w;g.strokeStyle=color;g.stroke();g.setLineDash([]);
  }
  function dot(x,y,color,r,solid=true){
   g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=solid?color:ink;g.fill();g.strokeStyle=solid?ink:color;g.lineWidth=2.3;g.stroke();
  }
  function tag(x,y,label,color){
   g.font='600 13px system-ui';g.textAlign='center';g.textBaseline='middle';
   const w=g.measureText(label).width+18;
   if(x<0||x>g.canvas.width||y<-38||y>g.canvas.height+30)return;
   x=clamp(x,w/2+2,g.canvas.width-w/2-2);y=clamp(y,15,g.canvas.height-15);
   g.fillStyle=ink;g.beginPath();g.roundRect(x-w/2,y-12,w,24,6);g.fill();
   g.fillStyle=color;g.fillText(label,x,y+.5);
  }
  const reachable=new Map();
  for(const a of hits)if(!a.delay||!reachable.has(a.id))reachable.set(a.id,a.delay?double:simple);
  for(const b of floors){
   if(X(b.r)<0||X(b.l)>g.canvas.width)continue;
   const selected=hover?.id===b.id||goal===b.id,shade=reachable.get(b.id);
   line(X(b.l),Y(b.y),X(b.r),Y(b.y));
   if(selected||shade)stroke(selected?'#fff':shade,selected?5:3,b.moving?[6,5]:[]);
   else{g.strokeStyle='#ecfbff99';g.lineWidth=1.6;g.stroke()}
  }
  if(hover)dot(X(hover.x),Y(hover.y),'white',5,false);
  if(!from)return g.restore();
  for(const a of traces){
   const color=a.delay?double:simple;
   if(!sample&&a.delay&&!a.second)continue;
   let start=a.second?a.path.indexOf(a.second):0;
   // A very early release can already shorten the first arc.
   if(sample)start=0;
   if(start&&traces[0].path[start]?.y!==a.path[start].y)start--;
   g.beginPath();
   for(let i=start;i<a.path.length;i++){
    const p=a.path[i];g[i===start?'moveTo':'lineTo'](X(p.x),Y(p.y));
   }
   stroke(color,3.5,a.delay?[8,6]:[]);
   if(a.second){
    const x=X(a.second.x),y=Y(a.second.y);
    g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=color;g.fillRect(-6,-6,12,12);
    g.strokeStyle=ink;g.lineWidth=2;g.strokeRect(-6,-6,12,12);g.restore();
   }
   const x=X(a.end.x),y=Y(a.end.y);
   if(a.landing){
    if(a.landing.moving){
     line(X(a.landing.l),y,X(a.landing.r),y);stroke(color,2,[4,5]);
    }
    dot(x,y,color,7,false);dot(x,y,color,3);
   }else{
    const yEnd=Math.min(y,g.canvas.height-12);
    const xEnd=yEnd===y?x:X(a.path.slice().reverse().find(p=>Y(p.y)<=yEnd)?.x??a.end.x);
    line(xEnd-5,yEnd-5,xEnd+5,yEnd+5);stroke(miss);
    line(xEnd+5,yEnd-5,xEnd-5,yEnd+5);stroke(miss);
   }
  }
  if(sample){
   const p=sample.impact||sample.end;
   const missed=sample.failure||!sample.landing?sample.reason:sample.delay&&!sample.second?'Sem 2º impulso':'Fora do alvo';
   const label=sample.impact?.kind||({safe:'Seguro',edge:'Na borda',miss:missed})[state];
   const color=state==='safe'?simple:state==='edge'?double:miss;
   if(sample.impact)dot(X(p.x),Y(p.y),miss,8);
   tag(X(p.x),Y(p.y)-1.4*t,label,color);
  }
  const startX=X(from.x),startY=Y(from.y);
  if(model.hero)model.hero(g,startX,startY,t);
  dot(startX,startY,'#fff',6);
  if(t>=20&&!sample){
   for(const a of traces){
    if(!sample&&a.delay&&!a.second)continue;
    const color=a.delay?double:simple;
    tag(X(a.apex.x),Y(a.apex.y)+(a.delay?-21:23),'↑ '+num(a.height),color);
   }
  }
  if(aim)tag(startX,startY+26,'Saída','#fff');
  g.restore();
 }
 function install(){
  const $=id=>document.getElementById(id),L=root.__lvl,cv=$('lCanvas');
  const foes=root.CaveEnemies.install(L,Play,pick),cave=root.CaveGrotto.install(L,Play,pick);
  const route=root.CaveRoute.install(L,e=>{
   const a=e.a;
   m.from=e.from;
   $('jumpDir').value=String(a?.dir??((e.to.l+e.to.r)/2>=e.from.x?1:-1));
   $('jumpHold').value=a?.hold??120;
   $('jumpBoost').value=a?.delay||28;
   timing(true);
   goal.replaceChildren(new Option(floorLabel(e.to),e.to.id,true,true));
   result(a);sweep();focus();
  });
  const m={floors:[],hits:[],traces:[],from:null,hover:null,aim:false};
  let level=null,phase=null,bay=false,serial=0,wasTool=false;
  const settings=()=>({dir:+$('jumpDir').value,run:$('jumpRun').checked,hold:+$('jumpHold').value});
  const tell=text=>$('jumpNote').textContent=text;
  const active=()=>!!level;
  const redraw=()=>L.redraw();
  const updateAim=v=>{
   m.aim=v;$('jumpAim').setAttribute('aria-pressed',v);
   $('jumpAim').textContent=v?'Cancelar mira':'Mirar pouso';
   tell(v?'Clique no piso de destino. A direção e o tempo de impulso serão ajustados.':'Clique em uma plataforma para mudar a saída.');
   redraw();
  };
  let clip=null,raf=null,stamp=null,elapsed=0;
  const timeline=$('jumpTimeline'),toggle=$('jumpToggle');
  function pause(){
   if(raf!==null)cancelAnimationFrame(raf);
   raf=stamp=null;
   toggle.textContent=clip&&clip.frame===clip.max?'Repetir':'Continuar';
  }
  function curves(){
   if(!clip)return;
   pause();clip=null;
   $('jumpReplay').hidden=true;$('jumpBar').hidden=!active();
   $('jumpLegend').hidden=false;
   redraw();
  }
  function seek(n){
   clip.seek(n);
   timeline.max=clip.max;timeline.value=clip.frame;
   $('jumpClock').textContent=num(clip.frame/Hz)+' s';
   if(timed&&m.sample){
    const a=m.sample;
    const phaseLabel=clip.frame===clip.max?(a.impact?.kind||a.reason):clip.frame<a.wait?'Espera':a.landing&&clip.frame>=clip.end?'Pouso':'Salto';
    $('jumpKind').textContent=(a.delay?'Duplo':'Simples')+' · '+phaseLabel;
   }
   if(clip.frame===clip.max||raf===null)pause();
   redraw();
  }
  function tick(now){
   if(!clip)return;
   if(stamp!==null)elapsed+=Math.min(100,now-stamp)*Hz*Number($('jumpRate').value)/1000;
   stamp=now;
   if(Math.floor(elapsed)!==clip.frame)seek(Math.floor(elapsed));
   if(clip.frame<clip.max)raf=requestAnimationFrame(tick);
  }
  function play(){
   pause();
   if(clip.frame===clip.max)seek(0);
   if(!clip.max)return;
   elapsed=clip.frame;toggle.textContent='Pausar';raf=requestAnimationFrame(tick);
  }
  function begin(i,a=m.traces[i]){
   if(!a||!m.from)return;
   updateAim(false);
   clip=playback(phase,m.from,a);
   $('jumpKind').textContent=i?'Duplo':'Simples';
   $('jumpTouch').hidden=!a.landing;
   $('jumpReplay').hidden=false;$('jumpBar').hidden=$('jumpLegend').hidden=true;
   seek(0);play();
  }
  function replay(g){
   if(route.agent.active)return route.agent.draw(g);
   if(!clip)return false;
   const {x,y,z}=L.view,T=L.K.T;
   Play.drawScene(g,L,clip.runtime,{x:x/T,y:y/T,z:z*T*16/g.canvas.width});
   return true;
  }
  for(const i of [0,1])$('jumpWatch'+i).onclick=()=>begin(i);
  toggle.onclick=()=>raf!==null?pause():play();
  timeline.oninput=()=>{pause();seek(+timeline.value)};
  $('jumpTouch').onclick=()=>{pause();seek(clip.end)};
  $('jumpCurves').onclick=curves;
  $('lPlay').addEventListener('click',curves);
  // Sampling is cancellable. A changed takeoff, control or phase invalidates
  // the entire batch, including the delayed callback after the last chunk.
  const lanes=[0,1].map(i=>$('timingLane'+i)),goal=$('timingGoal');
  let timed=false,job=0,rows=[],chosen=0,wait=0,previousRun=false;
  const seconds=f=>num(f/Hz)+' s';
  const floorLabel=b=>(b.moving?'Móvel':'Piso')+' · X '+num(b.l,1)+'–'+num(b.r,1)+' · Y '+num(b.y,1);
  function inspect(i,n){
   const a=rows[i]?.[n];if(!a)return;
   curves();chosen=i;wait=n;
   m.sample=a;
   m.state=outcome(a,m.from.id,goal.value);
   m.goal=goal.value;
   lanes.forEach((lane,j)=>{
    lane.classList.toggle('chosen',i===j);
    const input=lane.querySelector('input');
    input.value=n;
    input.setAttribute('aria-valuetext',seconds(n));
   });
   $('timingChoice').textContent=(i?'Duplo':'Simples')+' · Espera de '+seconds(n);
   const when={wait:'durante a espera',flight:'no salto',after:'após pousar'};
   const b=a.landing;
   let detail;
   if(a.impact)detail=a.impact.kind+' acertou o personagem '+when[a.stage]+' em X '+num(a.impact.x)+' ('+seconds(a.frames)+').';
   else if(a.failure||!b)detail=a.reason+' em '+seconds(a.frames)+'.';
   else if(i&&!a.second)detail='Pousou antes do segundo impulso.';
   else if(m.state==='miss')detail=b.id===m.from.id?'Voltou ao piso de saída.':'Pousou fora do destino escolhido.';
   else detail=(m.state==='edge'?'Na borda':'Seguro')+' · Pouso em X '+num(a.end.x)+' com margem de '+num(b.margin)+' tile.'+(a.stomps?' Com pisão.':'');
   $('timingDetail').textContent=detail;
   $('timingWatch').disabled=!a.frames;
   redraw();
  }
  function summarize(preferBest){
   const summaries=rows.map((samples,i)=>{
    const info=windows(samples,m.from.id,goal.value);
    const lane=lanes[i],button=lane.querySelector('button'),b=info.best;
    lane.querySelector('output').textContent=info.count+' / '+samples.length+' seguras';
    const pct=n=>(100*n/samples.length).toFixed(4)+'%';
    const stops=info.bands.map(b=>'var(--'+b.state+') '+pct(b.start)+' '+pct(b.end+1));
    lane.style.setProperty('--bands','linear-gradient(to right,'+stops.join(',')+')');
    button.textContent=b?'Usar '+(b.end===b.start?seconds(b.start):seconds(b.start)+' – '+seconds(b.end)):'Sem janela segura';
    button.disabled=!b;
    button.title=b?'Escolher o centro da maior janela segura':'Tente outra saída ou duração de impulso';
    button.onclick=()=>inspect(i,info.mid);
    return info;
   });
   const span=b=>b?b.end-b.start+1:0;
   const i=preferBest&&span(summaries[1]?.best)>span(summaries[0].best)?1:preferBest?0:chosen;
   inspect(i,preferBest?summaries[i].mid??0:wait);
  }
  function analyze(requested){
   const token=++job;
   rows=[];m.sample=null;m.goal='';
   $('timingBands').hidden=true;goal.disabled=true;
   $('timingStatus').textContent=m.from?'Calculando…':'Escolha a saída';
   if(!m.from)return;
   const opts=settings(),delays=bay?[0,+$('jumpBoost').value]:[0];
   const data=delays.map(()=>[]),total=delays.length*(horizon+1);
   lanes[1].hidden=!bay;
   let done=0;
   function batch(){
    if(token!==job||!timed||!level)return;
    const start=performance.now();
    do{
     const i=done%data.length;
     data[i].push(trial(phase,m.from,{...opts,delay:delays[i]},data[i].length));
     done++;
    }while(done<total&&performance.now()-start<9);
    if(done<total){
     $('timingStatus').textContent=Math.floor(100*done/total)+'%';
     setTimeout(batch,0);return;
    }
    rows=data;
    $('timingStatus').textContent=total+' tentativas';
    $('timingBands').hidden=false;
    const saved=goal.value;
    const ids=new Set(data.flat().map(a=>a.landing?.id));
    const destinations=m.floors.filter(b=>b.id!==m.from.id&&(ids.has(b.id)||b.id===saved)).sort((a,b)=>a.l-b.l);
    goal.replaceChildren(new Option('Qualquer outro piso',''),...destinations.map(b=>new Option(floorLabel(b),b.id)));
    if(destinations.some(b=>b.id===saved))goal.value=saved;
    goal.disabled=!destinations.length;
    summarize(true);
    if(requested)inspect(requested.delay?1:0,requested.wait);
   }
   setTimeout(batch,50);
  }
  function timing(on){
   if(timed===on)return;
   job++;timed=on;
   if(on)previousRun=$('jumpRun').checked;
   $('jumpRun').checked=on?false:previousRun;
   $('jumpRun').disabled=on;
   $('jumpFields').classList.toggle('timing',on);
   $('timingToggle').textContent=on?'Voltar aos saltos':'Analisar dificuldade';
   $('timingToggle').setAttribute('aria-expanded',on);
   $('timingPanel').hidden=!on;
   $('jumpAim').hidden=on;
   m.sample=null;m.goal='';rows=[];
   goal.replaceChildren();
   updateAim(false);
  }
  $('timingToggle').onclick=()=>{timing(!timed);result();sweep()};
  goal.onchange=()=>summarize(true);
  $('timingWatch').onclick=()=>begin(chosen,m.sample);
  lanes.forEach((lane,i)=>{
   const input=lane.querySelector('input');
   input.oninput=()=>inspect(i,+input.value);
   input.onclick=()=>{if(i!==chosen)inspect(i,+input.value)};
  });
  function result(requested){
   curves();
   $('jumpBoostTime').textContent=num(+$('jumpBoost').value/Hz)+' s';
   $('jumpHoldTime').textContent=+$('jumpHold').value===120?'Até pousar':num(+$('jumpHold').value/Hz)+' s';
   const opts=settings();
   m.traces=m.from?(bay?[0,+$('jumpBoost').value]:[0]).map(delay=>trace(phase,m.from,{...opts,delay})):[];
   for(const i of [0,1]){
    const a=m.traces[i],card=$('jumpCard'+i);
    card.hidden=!a;
    if(!a)continue;
    const b=a.landing,late=i&&!a.second;
    $('jumpWatch'+i).disabled=!!late||a.path.length<2;
    const status=late?'Sem 2º impulso':!b?a.reason:b.margin<0?'Apoio parcial':b.margin<.2?'Na borda':b.id===m.from.id?'Mesmo piso':b.moving?'Piso móvel':'Pouso';
    const detail=card.querySelector('output');
    detail.textContent=status+(!late&&b?(a.hits?' · Perde proteção':a.stomps?' · Pisão':''):'');
    detail.className=!b||late||a.hits||b.margin<.2?'caution':'';
    const values=[num(a.distance),num(a.height),num(a.time)+' s',b?num(b.margin):'—'];
    card.querySelectorAll('dd').forEach((e,j)=>e.textContent=late?'—':values[j]);
   }
   if(timed)analyze(requested);
   $('jumpStart').textContent=m.from?'X '+num(m.from.x)+'  ·  Y '+num(m.from.y):'Sem saída';
   for(const name of ['jumpAim','jumpTry','jumpFocus'])$(name).disabled=!m.from;
   redraw();
  }
  function sweep(){
   m.hits=[];const token=++serial;
   if(timed)return;
   $('jumpCount').textContent=m.from?'Calculando pousos…':'';
   if(!m.from)return;
   // Yield between input families so the editor can repaint while sampling.
   const opts=settings(),delays=bay?[0,16,24,32,40,48]:[0];
   function batch(){
    if(token!==serial||!level)return;
    m.hits.push(...scan(phase,m.from,opts,bay,[delays.shift()]));
    if(delays.length){setTimeout(batch,0);return}
    const n=new Set(m.hits.filter(h=>h.id!==m.from.id).map(h=>h.id)).size;
    $('jumpCount').textContent=n===1?'1 outro piso alcançado':n+' outros pisos alcançados';
    redraw();
   }
   setTimeout(batch,0);
  }
  function focus(){
   if(!m.from||!level)return;
   const v=L.view,T=L.K.T,dir=settings().dir;
   const ts=Math.min(cv.width/13,cv.height/9.1,1.5*T);
   v.z=ts/T;
   const cx=clamp(m.from.x+dir*3.5,Math.min(level.cols/2,cv.width/ts/2),Math.max(level.cols/2,level.cols-cv.width/ts/2));
   v.x=cx*T-cv.width/(2*v.z);v.y=(m.from.y-1.65)*T-cv.height/(2*v.z);redraw();
  }
  function select(p){
   if(!p){tell('Escolha a superfície de um piso, barco ou elevador.');return}
   if(m.aim&&m.from){
    const dir=p.x>=m.from.x?1:-1;
    const opts={...settings(),dir};
    const h=target(scan(phase,m.from,opts,bay),p);
    if(!h){tell('Nenhum dos saltos testados chegou a esse piso. Tente outra saída ou velocidade.');return}
    $('jumpDir').value=String(dir);$('jumpHold').value=h.hold;
    if(h.delay)$('jumpBoost').value=h.delay;
    updateAim(false);tell((h.delay?'Duplo':'Simples')+' ajustado para o pouso mais próximo encontrado.');
   }else{
    if(timed)goal.value='';
    m.from=p;updateAim(false);
   }
   result();sweep();
  }
  function start(){
   if(!L.K||!L.cur())return;
   level=L.cur();phase={...L.enc(level),farol:!!L.K.cfg.farol,travessia:!!L.K.cfg.travessia};
   const r=Play.create(phase);
   bay=r.bay;$('labTabs').hidden=false;
   $('labTabs').classList.toggle('basic',!bay);
   $('showCave').hidden=$('showPatrol').hidden=!bay;
   m.floors=r.surfaces();m.hover=null;
   $('jumpDelay').hidden=!bay;$('jumpKey2').hidden=!bay;
   const hero=new Image();
   m.hero=null;
   hero.onload=()=>{
    if(phase!==current)return;
    m.hero=(g,x,y,t)=>Play.drawHero(g,x,y,t,{ground:true,time:0,face:settings().dir},bay,()=>hero);
    redraw();
   };
   const current=phase;hero.src='playassets/'+(bay?root.CaveaustHero.idle:'hero0')+'.webp';
   const v=L.view,T=L.K.T,cx=(v.x+cv.width/2/v.z)/T,cy=(v.y+cv.height/2/v.z)/T;
   const visible=Math.abs(cx-r.s.x)<cv.width*.5/v.z/T&&Math.abs(cy-r.s.y)<cv.height*.5/v.z/T;
   const floor=m.floors.find(b=>visible&&r.s.x>=b.l&&r.s.x<=b.r&&Math.abs(b.y-r.s.y)<.12)||
    m.floors.slice().sort((a,b)=>Math.hypot((a.l+a.r)/2-cx,a.y-cy)-Math.hypot((b.l+b.r)/2-cx,b.y-cy))[0];
   m.from=floor?{id:floor.id,x:floor.r-Math.min(1.4,(floor.r-floor.l)/2),y:floor.y}:null;
   $('jumpDir').value='1';$('jumpHold').value='120';$('jumpBoost').value='28';
   updateAim(false);result();sweep();requestAnimationFrame(()=>{if(level&&!foes.active&&!cave.active&&!route.active)focus()});
  }
  function mode(on){
   if(on===active())return;
   if(on){
    if($('lClean').classList.contains('on'))$('lClean').click();
    wasTool=L.currentTool;L.setTool('pincel');
   }
   if(!on){timing(false);route.toggle(false)}
   if(!on&&cave.active)cave.toggle(false);
   if(!on&&foes.active)foes.toggle(false);
   $('sideLvl').classList.toggle('jumping',on);$('mainLvl').classList.toggle('jumping',on);
   $('jumpPanel').hidden=$('jumpBar').hidden=!on;
   $('jumpMode').setAttribute('aria-pressed',on);$('artMode').setAttribute('aria-pressed',!on);
   if(on){
    start();$('sideLvl').parentElement.scrollTop=0;
   }else{
    level=null;curves();phase=null;serial++;m.from=null;m.hero=null;
    if(wasTool)L.setTool(wasTool);
   }
   redraw();
  }
  $('showRoute').onclick=()=>{
   if(!level||route.active)return;
   curves();timing(false);serial++;
   if(cave.active||foes.active){
    (cave.active?cave:foes).toggle(false);
    start();serial++;
   }
   route.toggle(true,phase);redraw();
  };
  $('showCave').onclick=()=>{
   if(!level||!bay||cave.active)return;
   curves();timing(false);route.toggle(false);serial++;if(foes.active)foes.toggle(false);cave.toggle(true);
  };
  $('showPatrol').onclick=()=>{
   if(!level||!bay||foes.active)return;
   curves();timing(false);route.toggle(false);serial++;if(cave.active)cave.toggle(false);foes.toggle(true);redraw();
  };
  $('showJumps').onclick=()=>{
   if(route.active){route.toggle(false);updateAim(false);result();sweep();focus();return}
   if(cave.active){cave.toggle(false);start()}else if(foes.active){foes.toggle(false);start()}
  };
  $('jumpMode').onclick=()=>mode(true);$('artMode').onclick=()=>mode(false);
  $('jumpAim').onclick=()=>updateAim(!m.aim);
  $('jumpTry').onclick=()=>{if(m.from)Play.open({...m.from,dir:settings().dir})};
  $('jumpFocus').onclick=focus;
  $('jumpRun').onchange=()=>{updateAim(false);result();sweep()};
  $('jumpDir').onchange=()=>{$('jumpRun').onchange();focus()};
  $('jumpHold').oninput=$('jumpBoost').oninput=()=>{updateAim(false);result()};
  const pos=p=>pick(m.floors,p,clamp(18/(L.K.T*L.view.z),.45,.95));
  root.JumpLab={active,mode,replay,analyze(p){
   if(!level||foes.active||cave.active)return;
   m.from=pos(p)||m.from;timing(true);result();sweep();focus();
  },escape(){if(route.agent.active)route.agent.close();else if(clip)curves();else if(route.active)$('showJumps').click();else if(!(cave.active?cave:foes).escape())mode(false)},reset(){if(level)mode(false)},click(p){if(route.active)route.click(p);else if(cave.active)cave.click(p);else if(foes.active)foes.click(p);else if(!clip)select(pos(p))},hover(p){if(route.active||cave.active||foes.active)return;m.hover=p?pos(p):null},
   paint(g,x,y,t){if(route.active)route.paint(g,x,y,t);else if(cave.active)cave.paint(g,x,y,t);else if(foes.active)foes.paint(g,x,y,t);else draw(g,m,x,y,t)}};
 }
 const api={install,pick,trace,playback,scan,target,draw,trial,outcome,windows,horizon};
 if(typeof module!=='undefined')module.exports=api;
 root.CaveJumps=api;
})(typeof window==='undefined'?globalThis:window);
