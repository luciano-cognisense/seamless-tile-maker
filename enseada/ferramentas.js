// Units: tiles and seconds. Independent tools, no change to the ore/pearl quest.
(function(root){
'use strict';
const STONE='cv_stone',TARGET='cv_target',LOCK='cv_shutter',FRAGILE='cv_fragile',MOVING='cv_moving',PLATE='cv_plate',HAZARD='cv_hazard';
const ids=[STONE,TARGET,LOCK,FRAGILE,MOVING,PLATE,HAZARD],channel=o=>String(o.channel||'A').trim().slice(0,24)||'A';
const hit={kind:'solid',w:.64,h:2.5,x:0,y:-1.25};
const fragileHit={kind:'solid',w:.65,h:1.25,x:0,y:-.625};
const strength=o=>Math.max(1,Math.min(3,Math.round(Number(o.strength)||2)));
const mode=o=>['timed','toggle'].includes(o.switchMode)?o.switchMode:'permanent';
const duration=o=>Math.max(1,Math.min(30,Math.round((Number(o.duration)||4)*2)/2));
function receiverConfig(o){
 const names=Array.isArray(o.signalChannels)?o.signalChannels.map(n=>String(n??'').trim().slice(0,24)).filter(Boolean):[];
 const signalChannels=[...new Set(names)].slice(0,6);
 if(!signalChannels.length)signalChannels.push(channel(o));
 const signalMode=['all','count'].includes(o.signalMode)?o.signalMode:'any';
 const signalCount=Math.max(1,Math.min(signalChannels.length,Math.round(Number(o.signalCount)||2)));
 return {channel:signalChannels[0],signalChannels,signalMode,signalCount};
}
function movingConfig(o){
 const axis=o.moveAxis==='y'?'y':'x',n=Number(o.moveRange),range=Number.isFinite(n)&&n!==0?Math.sign(n)*Math.max(.5,Math.min(12,Math.round(Math.abs(n)*2)/2)):axis==='y'?-3:4;
 return {moveAxis:axis,moveRange:range,movePeriod:Math.max(2,Math.min(30,Math.round((Number(o.movePeriod)||8)*2)/2)),moveTrigger:o.moveTrigger==='channel'?'channel':'always',...receiverConfig(o)};
};
function movingRoute(o,W,H,seam=W){
 const c=movingConfig(o),inside=seam<W&&o.x>=seam,lo=inside?seam:0,hi=inside?W:seam,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const x=clamp(o.x,lo+.8,hi-.8),y=clamp(o.y,1,H-.15);
 return {...c,x0:x,y0:y,dx:c.moveAxis==='x'?clamp(x+c.moveRange,lo+.8,hi-.8)-x:0,dy:c.moveAxis==='y'?clamp(y+c.moveRange,1,H-.15)-y:0};
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const number=(v,d,a,b)=>Number.isFinite(Number(v))?clamp(Number(v),a,b):d;
const emitter=o=>[TARGET,PLATE].includes(o.id);
const plateConfig=o=>({plateActor:['player','enemy'].includes(o.plateActor)?o.plateActor:'both',plateHold:number(o.plateHold,0,0,8)});
function hazardConfig(o){return {hazardWidth:number(o.hazardWidth,1.25,.75,4),hazardHeight:number(o.hazardHeight,1.8,.5,3),hazardSafe:number(o.hazardSafe,3,1,12),hazardWarn:number(o.hazardWarn,1,.6,4),hazardActive:number(o.hazardActive,1.5,.5,5),hazardTrigger:o.hazardTrigger==='channel'?'channel':'always',...receiverConfig(o)}}
const receiver=o=>o.id===LOCK||(o.id===MOVING&&movingConfig(o).moveTrigger==='channel')||(o.id===HAZARD&&hazardConfig(o).hazardTrigger==='channel');
function hazardState(o,clock){const c=hazardConfig(o),cycle=c.hazardSafe+c.hazardWarn+c.hazardActive,t=((clock%cycle)+cycle)%cycle;
 return t<c.hazardSafe?{state:'safe',left:c.hazardSafe-t}:t<c.hazardSafe+c.hazardWarn?{state:'warning',left:c.hazardSafe+c.hazardWarn-t}:{state:'active',left:cycle-t}}
function details(o){return ids.includes(o.id)?{...([TARGET,LOCK,PLATE].includes(o.id)?{channel:channel(o)}:{}),...(o.id===TARGET?{switchMode:mode(o),duration:duration(o)}:{}),...(o.id===LOCK?{hit:{...hit},...receiverConfig(o)}:{}),...(o.id===FRAGILE?{hit:{...fragileHit},strength:strength(o)}:{}),...(o.id===MOVING?movingConfig(o):{}),...(o.id===PLATE?plateConfig(o):{}),...(o.id===HAZARD?hazardConfig(o):{})}:{}}
function create(objects,s,{solid,platform=()=>false,bounds,boxes,enemies,smash,tell,distract=()=>false,moving=[],sameSide=()=>true,region=()=>0,targetHit=()=>false}){
 const targets=objects.filter(o=>o.id===TARGET),locks=objects.filter(o=>o.id===LOCK),stones=objects.filter(o=>o.id===STONE);
 const plates=objects.filter(o=>o.id===PLATE),hazards=objects.filter(o=>o.id===HAZARD),pressedPlates=new Set(),hazardClocks=new Map(hazards.map(o=>[o,0]));
 const fragile=objects.filter(o=>o.id===FRAGILE),damage=new Map(),impacts=[];
 const shots=[],active=new Set(),remaining=new Map(),pending=new Set(),gateTimers=new Map();
 const receivers=objects.filter(receiver);
 const gateBounds=new Map(bounds.filter(b=>b.source.id===LOCK).map(b=>[b.source,b]));
 const linked=(a,b)=>receiverConfig(b).signalChannels.includes(channel(a))&&region(a.x)===region(b.x);
 function signal(o){
  const cfg=receiverConfig(o),required=cfg.signalMode==='all'?cfg.signalChannels.length:cfg.signalMode==='count'?cfg.signalCount:1;
  const values=cfg.signalChannels.map(name=>{
   const sources=[...targets,...plates].filter(t=>active.has(t)&&region(t.x)===region(o.x)&&channel(t)===name);
   return sources.length?Math.max(...sources.map(t=>mode(t)==='timed'||(t.id===PLATE&&!pressedPlates.has(t))?(remaining.get(t)||0):Infinity)):0;
  });
  const count=values.filter(v=>v>0).length,open=count>=required;
  return {...cfg,required,count,open,left:open?[...values].sort((a,b)=>b-a)[required-1]:0,values};
 }
 const combined=o=>receiverConfig(o).signalChannels.length>1;
 const linksFor=t=>receivers.filter(r=>linked(t,r));
 const comboFor=t=>linksFor(t).filter(combined);
 function syncGates(){
  for(const o of locks){
   const state=signal(o),open=state.open,b=gateBounds.get(o);
   const occupied=b&&s.x+.26>b.l&&s.x-.26<b.r&&s.y>b.t-.03&&s.y-.78<b.b+.03;
   if(open){
    s.used.add(o);pending.delete(o);
    if(Number.isFinite(state.left))gateTimers.set(o,state.left);else gateTimers.delete(o);
   }else{
    gateTimers.delete(o);
    // Once an open gate's signal expires, never restore collision around the player.
    if(s.used.has(o)&&occupied)pending.add(o);
    else{pending.delete(o);s.used.delete(o)}
   }
  }
 }
 function activate(o){
  const m=mode(o);
  if(m==='permanent'&&active.has(o))return false;
  if(m==='toggle'&&active.has(o)){active.delete(o);tell('Interruptor '+channel(o)+' desligado.')}
  else{
   active.add(o);
   if(m==='timed')remaining.set(o,duration(o));
   if(receivers.some(g=>linked(o,g)))s.discoveries.add('interruptor:'+channel(o));
   tell(m==='timed'?'Sinal ativo por '+duration(o)+' s!':'Interruptor '+channel(o)+' ativado!');
  }
  syncGates();
  const combo=comboFor(o)[0];if(combo){const r=signal(combo);tell('Canal '+channel(o)+(active.has(o)?' ativo':' desligado')+' · '+(r.open?'Mecanismo liberado!':r.count+'/'+r.required+' sinais necessários.'))}
  return true;
 }
 function updateTimers(dt){
  for(const [o,time] of remaining){
   const left=time-dt;
   if(left>1e-6)remaining.set(o,left);
   else{remaining.delete(o);active.delete(o)}
  }
  syncGates();
 }
 function updatePlates(){
  for(const o of plates){
   const c=plateConfig(o),on=(x,y)=>region(x)===region(o.x)&&Math.abs(x-o.x)<.55&&Math.abs(y-o.y)<.16;
   const pressed=(c.plateActor!=='enemy'&&s.ground&&on(s.x,s.y))||(c.plateActor!=='player'&&enemies.some(e=>!e.dead&&!e.kind&&on(e.x,e.y)));
   if(pressed){pressedPlates.add(o);active.add(o);remaining.delete(o)}
   else if(pressedPlates.delete(o)){if(c.plateHold>0)remaining.set(o,c.plateHold);else active.delete(o)}
  }
  syncGates();
 }
 function hazardStatus(o){return hazardConfig(o).hazardTrigger==='channel'&&signal(o).open?{state:'disabled',left:Infinity}:hazardState(o,hazardClocks.get(o)||0)}
 function updateHazards(dt){for(const o of hazards){
  if(hazardConfig(o).hazardTrigger==='channel'&&signal(o).open)hazardClocks.set(o,0);
  else {const c=hazardConfig(o);hazardClocks.set(o,((hazardClocks.get(o)||0)+dt)%(c.hazardSafe+c.hazardWarn+c.hazardActive))}
 }}
 function hazardContact(){return hazards.find(o=>{const c=hazardConfig(o);return sameSide(o.x)&&hazardStatus(o).state==='active'&&Math.abs(s.x-o.x)<c.hazardWidth/2+.23&&s.y>o.y-c.hazardHeight&&s.y-.78<o.y})}
 function impact(p){
  impacts.push({x:p.x,y:p.y,age:0});let heard=false;
  for(const e of enemies)if(sameSide(e.x)&&distract(e,p.x,p.y))heard=true;
  if(heard)tell('O siri está investigando o impacto. Aproveite a distração!');
 }
 s.tools=new Set();s.throwHeld=false;s.throwCooldown=0;
 function step(dt,keys){
  updateTimers(dt);updatePlates();updateHazards(dt);
  for(let i=impacts.length-1;i>=0;i--){impacts[i].age+=dt;if(impacts[i].age>.48)impacts.splice(i,1)}
  for(const o of stones)if(!s.used.has(o)&&sameSide(o.x)&&Math.abs(s.x-o.x)<.6&&Math.abs(s.y-.35-o.y)<.7){
   s.tools.add('stone');s.used.add(o);tell('Pedras encontradas! F ou Arremessar. ↑ mira alta; ↓ mira baixa.');
  }
  s.throwCooldown=Math.max(0,s.throwCooldown-dt);
  const pressed=keys.throw&&!s.throwHeld;s.throwHeld=!!keys.throw;
  if(pressed&&s.tools.has('stone')&&!s.throwCooldown){
   s.throwCooldown=.38;shots.push({x:s.x,y:s.y-.55,vx:s.face*9,vy:keys.up?-6:keys.down?1:-2.5,age:0});
  }
  for(let i=shots.length-1;i>=0;i--){
   const p=shots[i];p.age+=dt;let dead=p.age>1.6;
   // Substeps prevent tunnelling at tile edges and narrow switches.
   const n=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vy)*dt/.045));
   for(let j=0;j<n&&!dead;j++){
    const h=dt/n,oldY=p.y;p.vy+=10*h;p.x+=p.vx*h;p.y+=p.vy*h;
    if(!sameSide(p.x)){dead=true;break}
    if(solid(Math.floor(p.x),Math.floor(p.y))||(p.y>oldY&&Math.floor(p.y)>Math.floor(oldY)&&platform(Math.floor(p.x),Math.floor(p.y)))){impact(p);dead=true;break}
    if(moving.some(e=>e.moving&&p.x>=e.x-.8&&p.x<=e.x+.8&&oldY<=e.y&&p.y>=e.y)){impact(p);dead=true;break}
    const obstacle=bounds.find(b=>!s.used.has(b.source)&&p.x>=b.l&&p.x<=b.r&&(b.solid?p.y>=b.t&&p.y<=b.b:oldY<=b.t&&p.y>=b.t));
    if(obstacle){
     const o=obstacle.source;impact(p);
     if(o.id===FRAGILE){
      const n=(damage.get(o)||0)+1;damage.set(o,n);
      if(n>=strength(o)){s.used.add(o);s.discoveries.add('obstaculo:'+o.x+':'+o.y);s.bursts.push({x:o.x,y:o.y-.65,t:s.time});tell('Barreira frágil destruída!')}
      else tell('Barreira rachada · '+n+'/'+strength(o)+' impactos.');
     }
     dead=true;break;
    }
    const target=targets.find(o=>(mode(o)!=='permanent'||!active.has(o))&&Math.hypot(p.x-o.x,p.y-o.y)<.32);
    if(target){
     impact(p);if(!targetHit(target))activate(target);dead=true;break;
    }
    const box=boxes.find(o=>!s.broken.has(o)&&Math.abs(p.x-o.x)<.38&&Math.abs(p.y-(o.y-.35))<.4);
    if(box){impact(p);smash(box);dead=true;break}
    const enemy=enemies.find(e=>!e.dead&&!e.kind&&Math.abs(p.x-e.x)<.42&&Math.abs(p.y-(e.y-.24))<.36);
    if(enemy){enemy.dead=true;impact(p);tell('Siri superado com pedra!');dead=true;break}
   }
   if(dead)shots.splice(i,1);
  }
 }
 return {shots,active,targets,locks,stones,plates,hazards,pressedPlates,hazardStatus,hazardContact,fragile,damage,impacts,remaining,pending,gateTimers,signal,linksFor,comboFor,powered:o=>movingConfig(o).moveTrigger==='always'||signal(o).open,step,clear(){shots.length=0;impacts.length=0;s.throwHeld=false}};
}
function drawStone(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r,r);g.beginPath();g.moveTo(-.92,.2);g.lineTo(-.6,-.7);g.lineTo(.23,-.94);g.lineTo(.91,-.2);g.lineTo(.62,.8);g.lineTo(-.24,.94);g.closePath();
 const a=g.createLinearGradient(-.7,-.8,.8,.9);a.addColorStop(0,'#f1e2b5');a.addColorStop(.48,'#8d8a79');a.addColorStop(1,'#3c4851');g.fillStyle=a;g.fill();g.strokeStyle='#26343e';g.lineWidth=.12;g.stroke();g.beginPath();g.moveTo(-.6,-.28);g.lineTo(.05,-.6);g.lineTo(.52,-.28);g.strokeStyle='#fff4cf';g.lineWidth=.08;g.stroke();g.restore();
}
const art=[
 {id:STONE,nome:'Pedras para arremessar',cat:'coletavel',z:'frente',fw:56,fh:42,anc:[28,21],draw(g){drawStone(g,17,25,13);drawStone(g,36,24,15);drawStone(g,29,12,10)}},
 {id:TARGET,nome:'Interruptor de impacto',cat:'mecanismo',z:'frente',fw:64,fh:64,anc:[32,32],draw(g){g.translate(32,32);for(const [r,c] of [[29,'#172b37'],[25,'#e6bc6c'],[21,'#60492d'],[16,'#a74232'],[9,'#fff0a0']]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=c;g.fill()}g.strokeStyle='#ffedd1';g.lineWidth=2;g.stroke();for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillStyle='#262d30';g.fillRect(-2,-26,4,4)}}},
 {id:LOCK,nome:'Grade acionada por interruptor',cat:'mecanismo',z:'frente',fw:64,fh:240,anc:[32,240],draw(g){g.fillStyle='#142931d0';g.fillRect(2,1,60,239);for(let x=4;x<64;x+=14){const a=g.createLinearGradient(x,0,x+8,0);a.addColorStop(0,'#4d3325');a.addColorStop(.45,'#d6a45c');a.addColorStop(1,'#684432');g.fillStyle=a;g.fillRect(x,0,8,240)}for(let y of [3,77,155,230]){g.fillStyle='#9a6739';g.fillRect(0,y,64,10);g.fillStyle='#ffe1a1';g.fillRect(0,y,64,2);for(let x of [6,50]){g.fillStyle='#263b40';g.fillRect(x,y+3,5,5)}}}}, 
 {id:FRAGILE,nome:'Barreira frágil de madeira',cat:'mecanismo',z:'frente',fw:64,fh:120,anc:[32,120],draw(g){
  g.fillStyle='#392b25';g.fillRect(1,2,62,118);
  for(let x of [2,23,44]){let a=g.createLinearGradient(x,0,x+19,0);a.addColorStop(0,'#744a30');a.addColorStop(.42,'#e2af64');a.addColorStop(1,'#a16c3d');g.fillStyle=a;g.fillRect(x,2,18,118);g.strokeStyle='#6b4228';g.lineWidth=1;g.beginPath();g.moveTo(x+7,9);g.lineTo(x+11,38);g.lineTo(x+7,85);g.stroke()}
  for(let y of [12,100]){g.fillStyle='#754329';g.fillRect(0,y,64,8);g.fillStyle='#f0c689';g.fillRect(0,y,64,2)}
  g.strokeStyle='#352a24';g.lineWidth=3;g.beginPath();g.moveTo(34,21);g.lineTo(25,42);g.lineTo(39,60);g.lineTo(26,75);g.lineTo(33,94);g.stroke();
  g.strokeStyle='#ffe3a3';g.lineWidth=1;g.stroke();
 }}, 
 {id:PLATE,nome:'Placa de pressão',cat:'mecanismo',z:'frente',fw:106,fh:24,anc:[53,8],draw(g){g.fillStyle='#243740';g.fillRect(0,8,106,16);g.fillStyle='#b08748';g.fillRect(2,6,102,8);g.fillStyle='#f4d18b';g.fillRect(7,3,92,5);g.fillStyle='#345f63';g.fillRect(36,1,34,5)}},
 {id:HAZARD,nome:'Jato de maré temporizado',cat:'mecanismo',z:'frente',fw:120,fh:36,anc:[60,10],draw(g){g.fillStyle='#233c46';g.fillRect(1,8,118,28);g.fillStyle='#b99b68';g.fillRect(4,5,112,12);for(let x=10;x<112;x+=15){g.fillStyle='#3a5358';g.fillRect(x,7,9,6)}g.fillStyle='#93e3ef';g.fillRect(48,1,24,4)}},
 {id:MOVING,nome:'Plataforma móvel',cat:'mecanismo',z:'frente',fw:154,fh:45,anc:[77,0],draw(g){
  g.fillStyle='#3e2d26';g.fillRect(1,0,152,23);
  const a=g.createLinearGradient(0,0,0,25);a.addColorStop(0,'#ffe0a0');a.addColorStop(.18,'#d8a05d');a.addColorStop(.9,'#9a5c37');g.fillStyle=a;g.fillRect(3,2,148,18);
  for(let x=9;x<145;x+=21){g.fillStyle='#754729';g.fillRect(x,3,2,16);g.fillStyle='#f8cf8c';g.fillRect(x+2,3,1,16)}
  g.fillStyle='#455862';g.fillRect(12,23,130,10);for(let x of [18,119]){g.fillStyle='#142b37';g.fillRect(x,28,17,14);g.fillStyle='#b9c6bf';g.fillRect(x+3,30,11,4)}
  g.fillStyle='#213b45';g.fillRect(65,25,24,15);g.fillStyle='#72d8c9';g.fillRect(68,28,18,3);
  g.fillStyle='#ffdf9a';g.fillRect(2,0,150,3);
 }}
];
function badge(g,x,y,t,text,color){
 g.save();g.font='bold '+Math.max(11,t*.18)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#14262ee8';const w=g.measureText(text).width+t*.18;g.fillRect(x-w/2,y-t*.14,w,t*.28);g.fillStyle=color;g.fillText(text,x,y);g.restore();
}
function signalLabel(r){const label=r.signalMode==='all'?'E':r.signalMode==='count'?r.required+' de '+r.signalChannels.length:'OU';return label+' · '+Math.min(r.count,r.required)+'/'+r.required+(r.open&&Number.isFinite(r.left)?' · '+Math.ceil(r.left)+' s':'')}
function drawReceiver(g,system,o,x,y,t){const r=system.signal(o);if(r.signalChannels.length>1)badge(g,x,y,t,signalLabel(r),r.open?'#6df3bc':'#ffd176')}
// Bay-only water rendering. Every active pixel is clipped to the same
// rectangular hazard used by physics. The timed state remains unchanged.
function drawBayJet(g,x,py,w,h,t,time){
 g.save();g.beginPath();g.rect(x-w/2,py-h,w,h);g.clip();
 const base=g.createLinearGradient(0,py,0,py-h);
 base.addColorStop(0,'#d8ffffe8');base.addColorStop(.18,'#44cce8db');base.addColorStop(.72,'#80e8f5a8');base.addColorStop(1,'#d4ffff55');
 g.fillStyle=base;g.fillRect(x-w/2,py-h,w,h);
 for(let i=0;i<8;i++){
  const u=(i+.5)/8,xx=x-w/2+w*u,phase=time*4+i*1.7;
  const shift=Math.sin(phase)*w*.046;
  g.strokeStyle=i%2?'#eaffffb8':'#167dba88';g.lineWidth=Math.max(1,t*(i%2?.035:.055));g.lineCap='round';
  g.beginPath();g.moveTo(xx,py);g.bezierCurveTo(xx+shift,py-h*.37,xx-shift,py-h*.7,xx+shift,py-h);g.stroke();
 }
 for(let i=0;i<15;i++){
  const u=(i*0.6180339)%1,v=(time*.85+i*.193)%1,xx=x-w/2+w*u,yy=py-h*v;
  g.fillStyle=i%3?'#dbffffbd':'#ffffffdc';g.beginPath();g.ellipse(xx,yy,t*(.019+i%3*.007),t*.036,0,0,Math.PI*2);g.fill();
 }
 g.fillStyle='#e9ffffc7';for(let i=0;i<9;i++){g.beginPath();g.ellipse(x-w/2+w*(i+.5)/9,py-t*.025,t*.10,t*(.04+.012*Math.sin(time*6+i)),0,0,Math.PI*2);g.fill()}
 g.strokeStyle='#c5f9ffd9';g.lineWidth=t*.028;g.strokeRect(x-w/2,py-h,w,h);
 g.restore();
}
function draw(g,system,cam,y,t,bayArt=false,time=0){
 for(const p of system.shots){const x=(p.x-cam)*t,py=(p.y-y)*t;g.save();g.strokeStyle='#fff0c290';g.lineWidth=t*.035;g.beginPath();g.moveTo(x-p.vx*t*.04,py-p.vy*t*.04);g.lineTo(x,py);g.stroke();g.restore();drawStone(g,x,py,.115*t)}
 for(const p of system.impacts){g.save();g.strokeStyle='rgba(255,228,152,'+(1-p.age/.48)+')';g.lineWidth=t*.035;g.beginPath();g.arc((p.x-cam)*t,(p.y-y)*t,(.12+p.age*1.5)*t,0,Math.PI*2);g.stroke();g.restore()}
 for(const o of system.fragile){const n=system.damage.get(o)||0;if(!n||n>=strength(o))continue;g.save();g.strokeStyle='#fbdca2';g.lineWidth=t*.035;const x=(o.x-cam)*t,py=(o.y-y)*t;g.beginPath();g.moveTo(x-.24*t,py-.95*t);g.lineTo(x+.12*t,py-.75*t);g.lineTo(x-.17*t,py-.51*t);g.lineTo(x+.23*t,py-.24*t);g.stroke();g.restore()}
 for(const o of system.targets){
  const m=mode(o),x=(o.x-cam)*t,py=(o.y-y)*t,active=system.active.has(o),left=system.remaining.get(o);
  if(active){g.save();g.fillStyle='#54ebac';g.strokeStyle='#183d39';g.lineWidth=t*.045;g.beginPath();g.arc(x,py,.16*t,0,Math.PI*2);g.fill();g.stroke();g.restore()}
  if(m==='timed'){
   const color=left!=null&&left<=1?'#ff977a':'#ffd176';
   g.save();g.strokeStyle=color;g.lineWidth=t*.045;g.beginPath();g.arc(x,py,.38*t,-Math.PI/2,-Math.PI/2+Math.PI*2*(left==null?1:left/duration(o)));g.stroke();g.restore();
   badge(g,x,py-.57*t,t,left==null?duration(o)+' s':Math.ceil(left)+' s',color);
  }else if(m==='toggle')badge(g,x,py-.57*t,t,active?'LIG.':'DESL.','#71e4e4');
  if(system.linksFor(o).length)badge(g,x,py-(m==='permanent'?.57:.92)*t,t,channel(o),active?'#6df3bc':'#a9e0e8');
 }
 for(const o of system.plates){const x=(o.x-cam)*t,py=(o.y-y)*t,live=system.active.has(o),left=system.remaining.get(o);
  g.save();g.fillStyle=live?'#6df3bc':'#c9a66a';g.fillRect(x-.42*t,py-.035*t,.84*t,.065*t);g.restore();badge(g,x,py-.28*t,t,channel(o)+(left!=null?' · '+Math.ceil(left)+' s':''),live?'#6df3bc':'#ffd176');
 }
 for(const o of system.hazards){const c=hazardConfig(o),r=system.hazardStatus(o),x=(o.x-cam)*t,py=(o.y-y)*t,w=c.hazardWidth*t,h=c.hazardHeight*t;
  g.save();if(r.state==='active'&&bayArt)drawBayJet(g,x,py,w,h,t,time);else if(r.state==='active'){const grad=g.createLinearGradient(0,py,0,py-h);grad.addColorStop(0,'#c8faffcc');grad.addColorStop(.45,'#45d4f3bb');grad.addColorStop(1,'#8ee9ff33');g.fillStyle=grad;g.fillRect(x-w/2,py-h,w,h);g.strokeStyle='#c6f9ff';g.lineWidth=t*.045;for(let i=1;i<6;i++){const xx=x-w/2+w*i/6;g.beginPath();g.moveTo(xx,py);g.lineTo(xx+.03*t,py-h*(.8+.16*Math.sin(i)));g.stroke()}}
  else if(r.state==='warning'){g.fillStyle='#ffd17688';g.fillRect(x-w/2,py-.12*t,w,.12*t);g.strokeStyle='#ffd176';g.setLineDash([t*.13,t*.10]);g.strokeRect(x-w/2,py-h,w,h)}
  g.restore();badge(g,x,py-h-.15*t,t,r.state==='disabled'?'BLOQUEADO':r.state==='warning'?'ATENÇÃO':r.state==='active'?'JATO':Math.ceil(r.left)+' s',r.state==='disabled'?'#6df3bc':r.state==='safe'?'#a9e0e8':'#ffd176');
 }
 for(const o of system.locks){
  const x=(o.x-cam)*t,py=(o.y-y-2.66)*t,time=system.gateTimers.get(o);
  if(system.pending.has(o))badge(g,x,py,t,'AGUARDE','#ffd176');
  else if(receiverConfig(o).signalChannels.length>1)drawReceiver(g,system,o,x,py,t);
  else if(time!=null)badge(g,x,py,t,Math.ceil(time)+' s',time<=1?'#ff977a':'#ffd176');
 }
}
const api={ids,channel,emitter,receiver,plateConfig,hazardConfig,hazardState,strength,mode,duration,receiverConfig,movingConfig,movingRoute,details,create,art,draw,drawReceiver,signalLabel};
root.CaveTools=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
