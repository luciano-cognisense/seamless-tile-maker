// Continuous playtester. The planner can try other inputs, but it can only
// start a run at spawn. A result is accepted by replaying its whole tape.
(function(root){
 'use strict';
 const Play=root.CaveaustPlay||(typeof require==='function'?require('../playtest.js'):null);
 const dt=1/60,mid=b=>(b.l+b.r)/2;
 const inputs=Array.from({length:8},(_,k)=>({left:!!(k&1),right:!!(k&2),jump:!!(k&4)}));
 const move=dir=>dir>0?2:dir<0?1:0;
 function simulate(phase,tape){
  const r=Play.create(phase);
  for(const key of tape)r.step(dt,inputs[key],true);
  return r;
 }
 function support(r){
  const {s}=r;
  if(!s.ground)return null;
  const floors=r.surfaces().filter(b=>Math.abs(b.y-s.y)<.002);
  return floors.find(b=>s.onLift&&b.lift===s.onLift)||floors.find(b=>s.x>=b.l&&s.x<=b.r)||
   floors.find(b=>s.x>b.l-b.edge&&s.x<b.r+b.edge);
 }
 function steer(s,x){
  // Stop steering early enough to let the game's friction brake the runner.
  const dx=x-s.x-s.vx*Math.abs(s.vx)/84;
  return Math.abs(dx)<.06?0:move(dx);
 }
 function attempt(phase,node,plan){
  const r=simulate(phase,node.tape),{s}=r,keys=[];
  const step=k=>{keys.push(k);r.step(dt,inputs[k],true)};
  const {wait,takeoff,dir,target,delay}=plan;
  for(let i=0;i<wait&&!s.deaths&&!s.won;i++)step(0);
  let stuck=0;
  for(let i=0;i<300&&!s.deaths&&!s.won&&dir*(takeoff-s.x)>.04;i++){
   const x=s.x;step(move(dir));
   if(Math.abs(s.x-x)<.0001){if(++stuck>3)break}else stuck=0;
   if(!s.ground)break;
  }
  const launch=keys.length;
  if(!plan.walk&&!s.deaths&&!s.won){
   for(let i=0;i<210&&!s.deaths&&!s.won;i++){
    const jump=delay&&i===delay-1?0:4;
    step(steer(s,target)|jump);
    if(s.ground)break;
   }
  }
  // Release jump between presses, including when bouncing off an enemy.
  if(!s.deaths&&!s.won)step(0);
  return {tape:node.tape.concat(keys),s,floor:support(r),launch:node.tape.length+launch};
 }
 function* plans(node,edge,bay,finish){
  const {floor:b,s}=node,goal=edge?.to;
  const target=goal?mid(goal):finish;
  const dir=target>=s.x?1:-1;
  const end=dir>0?b.r-.2:b.l+.2;
  const lift=b.lift||goal?.lift;
  const a=edge?.a;
  if(!edge||Math.abs(goal.y-b.y)<.05&&Math.max(goal.l-b.r,b.l-goal.r)<.1)
   yield {dir,takeoff:target,wait:0,walk:true};
  const starts=[edge&&edge.b.id===b.id?edge.from.x:end,end,s.x,(end+s.x)/2];
  const delays=bay?[a?.delay||0,0,28,42,16]:[0];
  const tried=new Set();
  const waits=lift?[0,30,60,90,120,150,180,210,240,270,300,330]:[0,18,48];
  for(const wait of waits){
   for(const x of starts){
    const takeoff=dir*(x-s.x)<0?s.x:x;
    for(const delay of delays){
     const key=[wait,takeoff.toFixed(2),delay].join('/');
     if(tried.has(key))continue;
     tried.add(key);
     yield {wait,takeoff,dir,target,delay};
    }
   }
  }
 }
 function* solve(phase,map,{limit=420,clean=false}={}){
  if(map.error)throw Error(map.error);
  const {edges}=map;
  const finish=phase.marcadores.find(m=>m.tipo==='fim').c+.5;
  const r=Play.create(phase),tape=[];
  while(!r.s.ground&&!r.s.won&&!r.s.deaths&&tape.length<90){r.step(dt,inputs[0],true);tape.push(0)}
  const first={s:r.s,tape,floor:support(r),part:0,segments:[]};
  let best=first,attempts=0,failed=null;
  const seen=new Set();
  function* search(node,detours){
   if(node.s.won&&(!clean||!node.s.hits))return node;
   if(!node.floor||node.s.deaths||clean&&node.s.hits||attempts>=limit||node.tape.length>14400||node.segments.length>120)return;
   const index=node.part,edge=edges[index];
   const id=[index,node.floor.id,Math.round(node.s.x*3),Math.floor(node.tape.length/24)].join(':');
   if(seen.has(id))return;
   seen.add(id);
   if(index>best.part){best=node;failed=null}
   const alternatives=new Map();
   const target=edge?mid(edge.to):finish;
   let direct=0;
   for(const plan of plans(node,edge,map.bay,finish)){
    if(attempts>=limit)break;
    const next=attempt(phase,node,plan);
    attempts++;
    yield {attempts,part:best.part};
    if((clean&&next.s.hits)||next.s.deaths||!next.floor&&!next.s.won){
     if(node===best&&!failed)failed=next;
     continue;
    }
    const reached=edges.findIndex((e,i)=>i>=index&&e.to.id===next.floor?.id);
    next.part=next.s.won?edges.length:Math.max(index,reached+1);
    next.segments=node.segments.concat({part:index,start:node.tape.length,launch:next.launch,end:next.tape.length});
    if(next.s.won)return next;
    if(next.part>index){
     const answer=yield* search(next,0);
     if(answer)return answer;
     if(++direct>=3)break;
    }else if(detours<3&&Math.abs(next.s.x-target)+.25<Math.abs(node.s.x-target)){
     const key=next.floor.id;
     if(!alternatives.has(key))alternatives.set(key,next);
    }
   }
   for(const alt of alternatives.values()){
    const answer=yield* search(alt,detours+1);
    if(answer)return answer;
   }
  }
  const success=yield* search(first,0);
  const chosen=success||best;
  const keys=success||!failed?chosen.tape:failed.tape;
  return {...review(phase,keys,clean),segments:chosen.segments,part:chosen.part,attempts};
 }
 // Verify a candidate independently and stop on the first failed condition.
 // Events refer to the state AFTER the given input. No inventory, time or
 // platform position from the search is carried into verification or replay.
 function review(phase,keys,clean=false){
  const r=Play.create(phase),s=r.s,events=[],tape=[];
  let jumps=0,doubles=0;
  const mark=(type,label)=>events.push({type,label,frame:tape.length,x:s.x,y:s.y});
  mark('start','Início');
  for(const key of keys){
   const {hits,stomps,shield,checkpoint,onLift,ground,boostAt}=s;
   r.step(dt,inputs[key],true);tape.push(key);
   if(ground&&!s.ground&&s.vy<0&&s.launch>0)jumps++;
   if(s.boostAt&&boostAt!==s.boostAt)doubles++;
   if(s.shield>shield)mark('shield','Proteção de Nilo');
   if(s.checkpoint&&!checkpoint)mark('flag','Checkpoint');
   if(s.onLift&&s.onLift!==onLift)mark('lift','Pouso no elevador');
   if(s.stomps>stomps)mark('stomp','Pisão');
   if(s.hits>hits)mark('hit',s.lastHit.kind+(s.deaths?' · golpe':' · Nilo protegeu'));
   if(s.deaths&&s.hits===hits)mark('hit','Queda');
   if(s.won||s.deaths||clean&&s.hits)break;
  }
  const won=s.won&&!s.deaths&&(!clean||!s.hits);
  const reason=won?'Bandeira alcançada':s.deaths||clean&&s.hits?events.at(-1).label:'Busca inconclusiva';
  if(won)mark('flag','Chegada');
  else if(events.at(-1).frame!==tape.length)mark('stop','Fim da tentativa');
  return {tape,clean,won,events,jumps,doubles,reason,checkpoint:s.checkpoint,hits:s.hits,stomps:s.stomps,
   x:s.x,y:s.y,deaths:s.deaths,coins:s.coins.size,boxes:s.broken.size};
 }
 function playback(phase,report){
  let frame=0,r=Play.create(phase),view=Play.stepCamera(r,null,0);
  const max=report.tape.length;
  function seek(n){
   const goal=Math.min(max,Math.max(0,Math.round(n)));
   if(goal<frame){r=Play.create(phase);frame=0;view=Play.stepCamera(r,null,0)}
   while(frame<goal){
    r.step(dt,inputs[report.tape[frame++]],true);
    view=Play.stepCamera(r,view,dt);
   }
   return r;
  }
  return {max,seek,get frame(){return frame},get view(){return view},get runtime(){return r}};
 }
 function install(L,locate){
  const $=id=>document.getElementById(id),fmt=n=>n.toFixed(2).replace('.',','),time=f=>fmt(f/60)+' s';
  const buttons=[$('agentNormal'),$('agentClean')],toggle=$('agentToggle'),timeline=$('agentTime');
  const buffer=document.createElement('canvas');buffer.width=1152;buffer.height=648;
  const ctx=buffer.getContext('2d');
  let active=false,phase=null,map=null,runs=[],selected=0,clip=null,job=0,raf=null,last=null,elapsed=0;
  function pause(){
   if(raf!==null)cancelAnimationFrame(raf);
   raf=last=null;
   toggle.textContent=clip?.frame===clip?.max?'Repetir':'Continuar';
  }
  function seek(frame){
   clip.seek(frame);
   timeline.value=clip.frame;
   $('agentClock').textContent=fmt(clip.frame/60)+' / '+time(clip.max);
   timeline.setAttribute('aria-valuetext',time(clip.frame));
   $('agentPrev').disabled=!clip.frame;
   $('agentNext').disabled=clip.frame===clip.max;
   const events=runs[selected].events;
   const current=events.findLastIndex(e=>e.frame<=clip.frame);
   const list=$('agentEvents');
   if(list.dataset.index!==String(current)){
    list.dataset.index=current;
    [...list.children].forEach((b,i)=>b.setAttribute('aria-current',i===current));
   }
   if(clip.frame===clip.max||raf===null)pause();
   L.redraw();
  }
  function tick(now){
   if(!active||!clip)return;
   if(last!==null)elapsed+=Math.min(150,now-last)*.06*Number($('agentSpeed').value);
   last=now;
   if(Math.floor(elapsed)!==clip.frame)seek(Math.floor(elapsed));
   if(clip.frame<clip.max)raf=requestAnimationFrame(tick);
  }
  function play(){
   pause();if(clip.frame===clip.max)seek(0);
   elapsed=clip.frame;toggle.textContent='Pausar';raf=requestAnimationFrame(tick);
  }
  function show(i){
   pause();selected=i;
   const a=runs[i];
   clip=playback(phase,a);timeline.max=clip.max;
   $('agentData').hidden=$('agentBar').hidden=false;
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   const verdict=$('agentVerdict');
   verdict.textContent=a.won?'Fase concluída':'Sem chegada confirmada';
   verdict.classList.toggle('incomplete',!a.won);
   $('agentLength').textContent=a.tape.length+' quadros';
   $('agentNote').textContent=a.won?
    'Sem mortes. '+(a.checkpoint?'Checkpoint ativado. ':'')+(a.hits?'Nilo absorveu '+(a.hits===1?'um golpe.':a.hits+' golpes.'):'Nenhum golpe sofrido.'):
    a.reason+' em X '+fmt(a.x)+' · Y '+fmt(a.y)+'. Revise o trecho no mapa.';
   const dl=$('agentStats');dl.replaceChildren();
   for(const [name,value] of [['Saltos',a.jumps],['Duplos',a.doubles],['Pisões',a.stomps],['Golpes',a.hits],['Coletas',a.coins],['Caixas',a.boxes]]){
    const div=document.createElement('div'),k=document.createElement('dt'),v=document.createElement('dd');
    k.textContent=name;v.textContent=value;div.append(k,v);dl.append(div);
   }
   const events=$('agentEvents');events.replaceChildren();delete events.dataset.index;
   for(const e of a.events){
    const b=document.createElement('button'),at=document.createElement('time');
    b.className=e.type;at.textContent=time(e.frame);
    b.append(at,e.label);b.title='X '+fmt(e.x)+' · Y '+fmt(e.y);
    b.onclick=()=>{pause();seek(e.frame)};
    events.append(b);
   }
   $('agentLocate').disabled=!map.edges.length;
   seek(0);play();
  }
  function summarize(i){
   const a=runs[i],b=buttons[i];
   b.disabled=!a;
   b.classList.toggle('incomplete',!!a&&!a.won);
   b.querySelector('strong').textContent=!a?'…':a.won?time(a.tape.length):'Inconclusivo';
   b.querySelector('span').textContent=!a?'Simulando':a.hits===1?'1 golpe':a.hits+' golpes';
  }
  function open(p,m){
   if(active||!m||m.error)return;
   if(p!==phase)runs=[];
   $('agentExport').disabled=true;
   active=true;phase=p;map=m;
   const serial=++job;
   $('agentPanel').hidden=false;
   $('routePanel').hidden=$('routeBar').hidden=$('agentData').hidden=true;
   $('mainLvl').classList.add('agentActive');
   $('sideLvl').parentElement.scrollTop=0;
   buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',false);summarize(i)});
   function search(i){
    if(i===2){
     $('agentExport').disabled=false;
     $('agentStatus').textContent='Escolha uma tentativa para assistir. Cada uma começa no início da fase.';
     return;
    }
    const done=()=>{summarize(i);if(!i)show(i);search(i+1)};
    if(runs[i])return done();
    const it=solve(p,m,{clean:!!i});
    function batch(){
     if(serial!==job)return;
     const stamp=performance.now();let res;
     do{res=it.next()}while(!res.done&&performance.now()-stamp<9);
     if(!res.done){
      $('agentStatus').textContent=(i?'Buscando rota sem golpes':'Testando a fase')+' · '+res.value.attempts+' alternativas';
      setTimeout(batch,0);return;
     }
     runs[i]=res.value;done();
    }
    batch();
   }
   search(0);
  }
  function close(){
   if(!active)return;
   job++;pause();active=false;clip=null;
   $('mainLvl').classList.remove('agentActive');
   $('agentPanel').hidden=$('agentBar').hidden=true;
   $('routePanel').hidden=false;$('routeBar').hidden=!map.edges.length;
   L.redraw();
  }
  function draw(g){
   if(!clip)return false;
   Play.drawScene(ctx,L,clip.runtime,clip.view);
   const w=g.canvas.width,h=g.canvas.height,scale=Math.min(w/buffer.width,h/buffer.height);
   const width=scale*buffer.width,height=scale*buffer.height;
   g.save();g.fillStyle='#07131f';g.fillRect(0,0,w,h);
   g.drawImage(buffer,(w-width)/2,(h-height)/2,width,height);
   const a=runs[selected],s=clip.runtime.s;
   const event=a.events.findLast(e=>e.frame<=clip.frame);
   const text=clip.frame===clip.max?a.reason:event&&clip.frame-event.frame<56?event.label:'X '+fmt(s.x)+'   Y '+fmt(s.y);
   g.font='600 13px system-ui';g.textBaseline='middle';
   g.fillStyle='#071422ed';g.beginPath();g.roundRect(12,10,g.measureText(text).width+24,30,7);g.fill();
   g.fillStyle=event?.type==='hit'&&clip.frame-event.frame<56?'#ffb39e':'#a2f8df';g.fillText(text,24,25);
   // The held state and the release preceding a second jump are both visible.
   const key=a.tape[clip.frame-1]||0;
   const top=w<465?h-38:10;
   g.textAlign='center';
   for(const [mask,x,width,label] of [[1,w-159,32,'←'],[2,w-122,32,'→'],[4,w-85,73,'Pular']]){
    g.fillStyle=key&mask?'#78efd1':'#071422ed';
    g.beginPath();g.roundRect(x,top,width,30,6);g.fill();
    g.strokeStyle=key&mask?'#78efd1':'#30495f';g.stroke();
    g.font=mask===4?'bold 13px system-ui':'bold 18px system-ui';
    g.fillStyle=key&mask?'#071422':'#afc5d7';g.fillText(label,x+width/2,top+15);
   }
   g.restore();return true;
  }
  function exit(jump){
   let index;
   if(jump&&clip){
    const a=runs[selected];
    index=a.segments.find(seg=>clip.frame<=seg.end)?.part??a.part;
   }
   close();if(index!=null)locate(index);
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i));
  $('agentBack').onclick=$('agentExit').onclick=()=>exit(false);
  $('agentLocate').onclick=()=>exit(true);
  toggle.onclick=()=>raf!==null?pause():play();
  timeline.oninput=()=>{pause();seek(Number(timeline.value))};
  $('agentPrev').onclick=()=>{pause();seek(clip.frame-1)};
  $('agentNext').onclick=()=>{pause();seek(clip.frame+1)};
  $('lPlay').addEventListener('click',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  $('agentExport').onclick=()=>{
   const data={format:'caveaust-run-v1',hz:60,buttons:{left:1,right:2,jump:4},phase,runs:runs.filter(Boolean)};
   const a=document.createElement('a');
   a.download='teste-continuo.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
  return {open,close,draw,get active(){return active}};
 }
 const api={solve,review,playback,inputs,install};
 if(typeof module!=='undefined')module.exports=api;
 root.CaveAgent=api;
})(typeof window==='undefined'?globalThis:window);
