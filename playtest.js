/* Caveaust: isolated playtest runtime, tile-space coordinates. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const framingTools=root.CaveCamera||(typeof require==='function'?require('./enseada/camera.js'):null);
const Grotto=root.CaveGrotto||(typeof require==='function'?require('./enseada/gruta.js'):null);
const Bestiary=root.CaveBestiary||(typeof require==='function'?require('./enseada/bestiario.js'):null);
const Patrol=root.CavePatrol||(typeof require==='function'?require('./enseada/patrulhas.js'):null);
const Tools=root.CaveTools||(typeof require==='function'?require('./enseada/ferramentas.js'):null);
const Guardiao=root.CaveGuardiao||(typeof require==='function'?require('./campanha/mundo-1/guardiao.js'):null);
const tide=root.Mare||(typeof require==='function'?require('./enseada/tide.js'):null);
// Quick taps can begin and end between two paints. Replay both edges at
// physics cadence; a held key (including OS repeats) never generates a tap.
function controls(){
 const channels=new Map(), state={};
 function set(k,value){
  if(!channels.has(k))channels.set(k,{held:false,events:[]});
  const c=channels.get(k);
  if(c.held===value)return;
  c.held=value;
  if(c.events.length<6)c.events.push(value);
  else c.events[c.events.length-1]=value;
 }
 function read(){
  for(const [k,c] of channels)state[k]=c.events.length?c.events.shift():c.held;
  return state;
 }
 return {set,read};
}
// A stage clear, its diamond and the secret crystals are separate goals.
// Best box count is per run, crystals are unioned across completed visits.
function record(r,prior={}){
 if(!r.s.won)return prior;
 const ids=r.coin.filter(o=>o.id==='cv_cristal').map(o=>o.x+':'+o.y);
 const taken=new Set([...(prior.crystals||[]),...[...r.s.coins].filter(o=>o.id==='cv_cristal').map(o=>o.x+':'+o.y)]);
 const discoveries=[...new Set([...(prior.discoveries||[]),...(r.s.discoveries||[])])];
 const crystals=ids.filter(id=>taken.has(id)),best=Math.max(prior.best||0,r.s.broken.size);
 const diamond=!!r.boxes.length&&best===r.boxes.length;
 return {best,boxes:r.boxes.length,crystals,discoveries,total:ids.length,diamond,complete:diamond&&crystals.length===ids.length};
}
// Camera coordinates are in tiles. Zoom never enters the physics or the hitbox.
function camera(r,zoom,old,dt){
 const {s,W,H,bay,farol}=r;
 const zone=framingTools.active(r.zones,s);
 const frame=zone?.camera||r.framing||framingTools.profile(null,bay&&!farol);
 const z=clamp(zoom??frame.zoom,.9,1.3),w=16/z,h=9/z;
 const cut=r.gruta?.seam,inside=cut!=null&&s.x>=cut;
 const minX=inside?cut:0,maxX=Math.max(minX,(inside?W:cut??W)-w),maxY=Math.max(0,H-h);
 let x=clamp(s.x-w*frame.x,minX,maxX);
 const lead=clamp(-s.vy*.16,0,1.18);
 const horizon=frame.vertical==='horizonte';
 const base=(horizon?r.startY:s.y)-h*frame.y;
 let y=clamp(base,bay?-4.25:0,maxY);
 if(bay){
  if(!s.ground&&old&&!horizon)y=old.y;
  // Keep the high nugget visible at the tightest zoom, without a camera jump.
  for(const o of r.story)if(o.id==='cv_ore'&&!s.used.has(o))
   y=Math.min(y,o.y-.8+Math.max(0,Math.abs(s.x-o.x)-3)*.6);
  y=Math.min(y,s.y-lead-2.26);
  y=clamp(Math.max(y,s.y-h+1.6),-4.25,maxY);
 }
 if(!bay)y=clamp(Math.max(s.y-h+.8,Math.min(y,s.y-1.6)),0,maxY);
 // A fixed composition yields only when the actor would leave the frame.
 if(zone?.fixa){
  x=clamp(clamp(zone.cx-w/2,s.x-w+.65,s.x-.65),minX,maxX);
  y=clamp(clamp(zone.cy-h/2,s.y-h+.55,s.y-1.7),bay?-4.25:0,maxY);
 }
 if(!old||old.x<minX||old.x>=maxX+w||Math.abs(s.x-old.x-w/2)>w*.8||!dt)return {x,y,z};
 // Interpolate the view centre, not its top-left, across zoom steps.
 const ox=old.x+8/old.z-w/2,oy=old.y+4.5/old.z-h/2;
 return {z,x:clamp(clamp(ox+(x-ox)*(1-Math.exp(-dt*8)),s.x-w+.55,s.x-.55),minX,maxX),
  y:clamp(clamp(oy+(y-oy)*(1-Math.exp(-dt*(y<oy?13:7))),s.y-h+.55,s.y-1.6),bay?-4.25:0,maxY)};
}
function create(phase,inventory=0){
 const tiles=phase.camadas, W=phase.cols,H=phase.rows, objects=phase.objetos||[], markers=phase.marcadores||[];
 const grotto=Grotto.read(phase.gruta);
 const caveError=grotto?Grotto.error(phase,grotto):'';
 objects.forEach(o=>{if(['cv_shutter','cv_fragile'].includes(o.id)&&!o.hit)Object.assign(o,Tools.details(o))});
 const at=(l,x,y)=>tiles[l]?.[y]?.[x]||'.',solid=(x,y)=>'#RcQ'.includes(at('frente',x,y)),platform=(x,y)=>'=DU'.includes(at('frente',x,y));
 const mark=t=>markers.find(m=>m.tipo===t),start=mark('inicio')||{c:1,r:8},end=mark('fim')||{c:W-2,r:8},checkpoint=mark('checkpoint');
 const coin=objects.filter(o=>o.id==='moeda'||o.id==='diamante'||o.id==='cv_cristal'),gates=objects.filter(o=>o.id==='comporta');
 const farol=phase.farol??objects.some(o=>o.id==='luz_lanterna');
 const bay=farol||(phase.travessia??objects.some(o=>o.id.startsWith('enseada_')));
 const framing=framingTools.profile(phase.camera,bay&&!farol);
 const s={x:start.c+.5,y:start.r+1,vx:0,vy:0,ground:false,face:1,coins:new Set(),opened:new Set(),deaths:0,checkpoint:false,won:false,message:farol?'Siga até a lanterna do farol.':bay?'Salte pelos conveses até a bandeira vermelha.':'Explore a vila e acione as comportas.',time:0,walk:0};
 const boxes=objects.filter(o=>o.id==='cv_caixa');
 Object.assign(s,{broken:new Set(),bursts:[],strike:0,land:0,launch:0,dust:0,hurt:0,actionHeld:false});
 function smash(o){
  s.broken.add(o);s.bursts.push({x:o.x,y:o.y-.4,t:s.time});
  s.message=s.broken.size===boxes.length?'Todas as caixas! Chegue à saída para ganhar o diamante.':'Caixas: '+s.broken.size+' de '+boxes.length;
  s.notice=s.time+1.65;
 }
 // 0: exploring, 1: ore, 2: crafted pick, 3: pearl recovered.
 const story=objects.filter(o=>['cv_nilo','cv_ore','cv_inventor','cv_geode'].includes(o.id));
 const localQuest=['cv_ore','cv_inventor','cv_geode'].every(id=>story.some(o=>o.id===id));
 Object.assign(s,{discoveries:new Set(),inventory,air:false,boost:0,shield:0,met:false,used:new Set(),mining:0,tip:'',prompt:'',buddy:null});
 if(inventory>=3&&!farol)s.discoveries.add('enseada:pearl');
 if(inventory>=1)for(const o of story)if(o.id==='cv_ore'||(o.id==='cv_geode'&&inventory>=3))s.used.add(o);
 function tell(line){s.message=line;s.notice=s.time+2.65}
 function encounter(action){
  s.tip='';s.prompt='';
  for(const o of story){
   if(s.used.has(o))continue;
   const dx=Math.abs(o.x-s.x),dy=Math.abs(o.y-s.y);
   if(o.id==='cv_nilo'&&dx<.69&&Math.abs(o.y-s.y+.86)<.95&&s.shield<2){
    s.used.add(o);s.shield++;s.met=true;
    tell(s.shield===1?'Nilo protege você de um golpe. Evite cair no mar.':'Nilo pode absorver dois golpes.');
   }
   if(o.id==='cv_ore'){
    if(dx<3.2&&dy<5.3)s.tip=localQuest?'Use o pulo duplo para alcançar o minério.':'Use o pulo duplo para alcançar o minério sobre a ponte.';
    if(dx<.64&&Math.abs(o.y-s.y+.72)<.66){
     s.used.add(o);s.inventory=1;tell(localQuest?'Minério encontrado! Leve-o ao inventor na próxima galeria.':'Minério encontrado! Leve-o ao inventor no mercado da fase 1-1.');
    }
   }
   if(!s.ground||dy>.6||dx>1.39)continue;
   if(o.id==='cv_inventor'){
    s.tip='Inventor · '+(s.inventory===1?'E para fabricar uma picareta.':'E para conversar.');
    s.prompt=s.inventory===1?'Fabricar':'Falar';
    if(action){
     s.strike=0;
     if(s.inventory===1){s.inventory=2;tell(localQuest?'Picareta pronta! Procure a rocha rachada na galeria adiante.':'Picareta pronta! Procure a rocha rachada sob a Ponte dos Ventos.')}
     else tell((localQuest?['O minério está na plataforma da entrada.', '', 'Use a picareta na rocha rachada adiante.','Você descobriu a pérola!']:['Traga o minério que flutua sobre a ponte suspensa da fase 1-2.', '', 'Use a picareta no cais inferior da Ponte dos Ventos.','A pérola voltou à Enseada. Obrigado!'])[s.inventory]);
    }
   }
   if(o.id==='cv_geode'){
    s.tip=s.inventory>=2?'E para usar a picareta.':localQuest?'Rocha rachada · O inventor da galeria pode ajudar.':'Rocha rachada · O inventor do mercado pode ajudar.';
    s.prompt=s.inventory>=2?'Escavar':'Examinar';
    if(action){
     if(s.inventory<2){s.strike=0;tell(localQuest?'É preciso uma picareta. Volte à bancada do inventor.':'É preciso uma picareta. Fale com o inventor no mercado.')}
     else {
      s.face=o.x<s.x?-1:1;s.mining=.38;s.strike=.24;s.used.add(o);
      s.bursts.push({x:o.x,y:o.y-.48,t:s.time});
      s.inventory=3;s.discoveries.add('enseada:pearl');s.reward={x:o.x,y:o.y,t:s.time};tell('Pérola da Enseada recuperada! Relíquia opcional.');
     }
    }
   }
  }
  if(s.met){
   const x=clamp(s.x-s.face*.83,.36,W-.36),y=s.y-(s.shield?1.26:.81);
   s.buddy??={x,y};s.buddy.x+=(x-s.buddy.x)*.16;s.buddy.y+=(y-s.buddy.y)*.18;
  }
 }
 const half=.23,height=.78,runSpeed=4.5;
 const standard=phase.cols===64&&gates.length===2&&phase.nome?.includes('Caminho das Comportas');
 // Ground-level access remains open; lifts connect optional upper routes.
 const decks=objects.filter(o=>o.id==='cv_elevador');
 const elevators=(standard&&!phase.designVersion&&!decks.length?
  [{x:20.55,bottom:9,top:6,gate:0,width:1.6},{x:42.05,bottom:9,top:5,gate:1,width:1.6}]:
  decks.map(o=>({x:o.x,bottom:o.y,top:o.y-(o.travel||3),period:o.period||8,gate:o.link?gates.findIndex(g=>g.uid===o.link):-1,width:1.6}))
 ).map(e=>({...e,y:e.bottom,lastY:e.bottom}));
 for(const o of objects.filter(o=>o.id==='cv_moving')){
  const r=Tools.movingRoute(o,W,H,grotto?.seam??W);
  elevators.push({...r,source:o,moving:true,width:1.6,x:r.x0,y:r.y0,lastX:r.x0,lastY:r.y0,clock:0,enabled:r.moveTrigger==='always'});
 }
 const bounds=objects.filter(o=>o.hit).map(o=>{
  const b=o.hit,x=o.x+(o.f?-b.x:b.x),y=o.y+b.y;
  const base=y-b.h/2,boat=!!(bay&&tide?.ship(o.id)),delta=boat?tide.bob(o.x,0):0;
  return {source:o,boat,base,at:o.x,prev:base+delta,l:x-b.w/2,r:x+b.w/2,t:base+delta,b:y+b.h/2+delta,solid:b.kind==='solid'}
 });
 const overlaps=b=>s.x+half>b.l+.001&&s.x-half<b.r-.001;
 s.coyote=0;s.buffer=0;s.jumpHeld=false;s.drop=0;s.onLift=null;s.climbing=false;
 let gridFloors;
 const enemies=(phase.cols===64&&gates.length===2?[{x:15,y:9,lo:13.2,hi:17.2},{x:37,y:9,lo:35,hi:40},{x:56,y:8,lo:54,hi:59}]:[]).map(e=>({...e,dir:1,dead:false}));
 if(bay){
  const floors=surfaces();
  for(const o of objects){
   if(o.id==='enseada_siri')enemies.push(Patrol.route(o,floors));
   if(Bestiary.kind(o))enemies.push(Bestiary.create(o,phase));
  }
 }
 const lift=new Map(gates.map(o=>[o,0]));s.stomps=0;s.hits=0;s.invulnerable=0;
 const sameSide=x=>x>=0&&x<W&&(!grotto||(x<grotto.seam)===(s.x<grotto.seam));
 const boss=Guardiao?.create(objects,s,W,tell);
 const tools=Tools.create(objects,s,{targetHit:o=>boss?.hit(o)||false,solid,platform,bounds,boxes,enemies,smash,tell,distract:Patrol.distract,moving:elevators,sameSide,region:x=>grotto&&x>=grotto.seam?1:0});
 function respawn(){tools.clear();if(boss){boss.reset();if(s.met)s.shield=1;}const m=s.checkpoint&&checkpoint?checkpoint:start;s.x=m.c+.5;s.y=m.r+1;s.vx=s.vy=0;s.ground=false;s.onLift=null;s.coyote=s.buffer=s.drop=0;s.climbing=false;s.air=false;s.buddy=null;s.boost=s.mining=0;s.tip=s.prompt="";s.deaths++;s.launch=s.dust=s.land=s.strike=0;s.boostAt=s.touch=null;s.hurt=.22;s.invulnerable=1.4;s.message='De volta ao ponto seguro.'}
 // The inspector can keep the fatal frame for replay instead of showing
 // the checkpoint. Live play still respawns on the same tick.
 function die(freeze){
  if(!freeze)return respawn();
  s.deaths++;s.hurt=.22;
 }
 function step(dt,keys,freezeOnDeath=false){
  if(s.won||!(dt>0))return;dt=Math.min(dt,1/30);s.time+=dt;s.invulnerable=Math.max(0,s.invulnerable-dt);
  const wasStanding=s.ground;
  s.launch=Math.max(0,s.launch-dt);s.dust=Math.max(0,s.dust-dt);
  s.land=Math.max(0,s.land-dt);s.strike=Math.max(0,s.strike-dt);s.hurt=Math.max(0,s.hurt-dt);
  const action=keys.action&&!s.actionHeld;
  if(action&&boxes.length)s.strike=.19;
  s.mining=Math.max(0,s.mining-dt);s.boost=Math.max(0,s.boost-dt);
  if(s.ground)s.air=bay;
  s.actionHeld=!!keys.action;
  if(s.bursts.length)s.bursts=s.bursts.filter(b=>s.time-b.t<.45);
  for(const b of bounds)if(!s.used.has(b.source)&&b.boat){
   b.prev=b.t;b.t=b.base+tide.bob(b.at,s.time);b.b+=b.t-b.prev;
   if(s.ground&&!s.drop&&overlaps(b)&&Math.abs(s.y-b.prev)<.0001)s.y=b.t;
  }
  for(const gate of gates)if(s.opened.has(gate))lift.set(gate,Math.min(1,lift.get(gate)+dt*1.4));
  for(const e of enemies)if(!e.dead){
   if(e.kind){
    if(!grotto||(e.home<grotto.seam)===(s.x<grotto.seam))Bestiary.step(e,s,dt);
    continue;
   }
   if(e.source){Patrol.advance(e,s,dt);continue}e.x+=e.dir*1.3*dt;if(e.x>e.hi||e.x<e.lo){e.x=clamp(e.x,e.lo,e.hi);e.dir*=-1}}
  for(const e of elevators){
   e.lastY=e.y;
   if(e.moving){
    e.lastX=e.x;e.enabled=tools.powered(e.source);
    if(e.enabled){
     const clock=(e.clock+dt)%e.movePeriod,q=.5-.5*Math.cos(clock/e.movePeriod*Math.PI*2),x=e.x0+e.dx*q,y=e.y0+e.dy*q;
     const px=s.x+x-e.x,py=s.y+y-e.y;
     let blocked=false;
     if(s.onLift===e){
      for(let row=Math.floor(py-height+.025);row<=Math.floor(py-.025);row++)for(let col=Math.floor(px-half+.01);col<=Math.floor(px+half-.01);col++)if(solid(col,row))blocked=true;
      if(bounds.some(b=>b.solid&&!s.used.has(b.source)&&px+half>b.l+.001&&px-half<b.r-.001&&py>b.t+.001&&py-height<b.b-.001))blocked=true;
     }
     if(!blocked){e.clock=clock;e.x=x;e.y=y}
    }
    if(s.onLift===e)s.x+=e.x-e.lastX;
   }else if(e.gate<0||lift.get(gates[e.gate])>=.95){e.started??=farol?0:s.time;const t=((s.time-e.started)%(e.period||8))/(e.period||8);e.y=e.bottom-(e.bottom-e.top)*(.5-.5*Math.cos(t*Math.PI*2));}
   if(s.onLift===e)s.y+=e.y-e.lastY;
  }
  const dir=Number(!!keys.right)-Number(!!keys.left);if(dir)s.face=dir;
  const target=dir*runSpeed,accel=(dir?30:42)*dt;s.vx+=clamp(target-s.vx,-accel,accel);
  s.coyote=s.ground?.105:Math.max(0,s.coyote-dt);s.buffer=Math.max(0,s.buffer-dt);s.drop=Math.max(0,s.drop-dt);
  const pressed=keys.jump&&!s.jumpHeld;s.jumpHeld=!!keys.jump;
  if(pressed)s.buffer=.12;
  if(pressed&&s.air&&!s.ground&&!s.coyote&&!keys.down&&!s.climbing){
   s.air=false;s.vy=-8.75;s.buffer=s.drop=0;s.launch=0;s.boost=.34;s.spinDir=s.face;s.boostAt=[s.x,s.y];
  }
  if(pressed&&keys.down&&s.ground){const row=Math.round(s.y);if(s.onLift||bounds.some(b=>!s.used.has(b.source)&&!b.solid&&overlaps(b)&&Math.abs(s.y-b.t)<.02)||platform(Math.floor(s.x),row)){s.drop=.24;s.ground=false;s.coyote=s.buffer=0;s.onLift=null;s.y+=.06;s.vy=1.5;}}
  s.onLift=null;
  const ladder=[Math.floor(s.y-.3),Math.floor(s.y-.8),Math.floor(s.y+.05)].some(y=>at('fundo',Math.floor(s.x),y)==='H');
  const climb=ladder&&(keys.up||keys.down)&&!s.drop&&!keys.jump;
  s.climbing=!!climb;
  if(climb){s.vy=keys.up?-3:3;s.vx=0;s.x+=clamp(Math.floor(s.x)+.5-s.x,-dt*6,dt*6);s.ground=false;s.coyote=0}
  else{if(s.buffer>0&&s.coyote>0){s.vy=-10.5;s.launch=.16;s.land=0;s.ground=false;s.coyote=s.buffer=0}
   if(!keys.jump&&s.vy< -4)s.vy=Math.max(s.vy,-4);
   s.vy=Math.min(15,s.vy+22*dt)}
  let nx=clamp(s.x+s.vx*dt,half,W-half);
  // The annex is reached only through its portal, never across the map seam.
  if(grotto){
   const seam=grotto.seam;
   nx=s.x<seam?Math.min(nx,seam-half):Math.max(nx,seam+half);
  }
  for(let r=Math.floor(s.y-height+.03);r<=Math.floor(s.y-.04);r++){
   if(dir>0&&solid(Math.floor(nx+half),r))nx=Math.min(nx,Math.floor(nx+half)-half-.001);
   if(dir<0&&solid(Math.floor(nx-half),r))nx=Math.max(nx,Math.floor(nx-half)+1+half+.001);
  }
  for(const gate of gates){const bx=gate.x+1.55;if(lift.get(gate)<.95&&Math.abs(s.y-9)<4&&dir>0&&s.x<=bx&&nx+half>bx)nx=Math.max(s.x,bx-half);}
  for(const b of bounds)if(!s.used.has(b.source)&&b.solid&&s.y>b.t+.001&&s.y-height<b.b-.001){
   if(s.x+half<=b.l+.001&&nx+half>b.l){nx=b.l-half;s.vx=0}
   if(s.x-half>=b.r-.001&&nx-half<b.r){nx=b.r+half;s.vx=0}
  }
  const arrivalSpeed=s.vy;s.x=nx;let ny=s.y+s.vy*dt;s.ground=false;
  const l=Math.floor(s.x-half+.03),rr=Math.floor(s.x+half-.03);
  if(s.vy>=0){for(let r=Math.floor(s.y+.001);r<=Math.floor(ny+.001);r++)for(let c=l;c<=rr;c++)if((solid(c,r)||(!climb&&!s.drop&&platform(c,r)))&&s.y<=r+.04&&ny>=r){ny=r;s.vy=0;s.ground=true}}
  else{for(let r=Math.floor(ny-height);r<=Math.floor(s.y-height);r++)for(let c=l;c<=rr;c++)if(solid(c,r)&&s.y-height>=r+1-.03&&ny-height<r+1){ny=r+1+height;s.vy=0}}
  for(const b of bounds)if(!s.used.has(b.source)&&overlaps(b)){
   if(s.vy>=0&&(b.solid||(!climb&&!s.drop))&&s.y<=(b.boat?Math.max(b.t,b.prev):b.t)+.001&&ny>=b.t){ny=b.t;s.vy=0;s.ground=true}
   else if(s.vy<0&&b.solid&&s.y-height>=b.b-.001&&ny-height<=b.b){ny=b.b+height;s.vy=0}
  }
  if(s.vy>=0&&!s.drop)for(const e of elevators){if(Math.abs(s.x-e.x)<e.width/2+half&&s.y<=(e.moving?Math.max(e.lastY,e.y):e.y)+.10&&ny>=e.y-.015){ny=e.y;s.vy=0;s.ground=true;s.onLift=e}}
  const previousY=s.y;s.y=ny;if(s.ground){s.walk+=Math.abs(s.vx)*dt;s.air=bay}
  if(at('agua',Math.floor(s.x),Math.floor(s.y+.05))==='~'&&s.y>(farol?22.66:bay?7.66:10.15)||s.y>H+1){die(freezeOnDeath);return}
  for(const e of enemies){
   if(e.dead||grotto&&(s.x<grotto.seam)!==(e.home<grotto.seam))continue;
   let contact;
   if(e.kind)contact=Bestiary.contact(e,s,previousY,height);
   else if(Math.abs(e.x-s.x)<.48&&s.y>e.y-.55&&s.y-height<e.y)
    contact=s.vy>=0&&previousY<=e.y-.42?'stomp':'hurt';
   if(contact==='stomp'){
    e.dead=true;s.stomps++;s.vy=-5.5;s.ground=false;
    tell((Bestiary.names[e.kind]||'Siri')+' superado!');
   }else if(contact==='hurt'&&!s.invulnerable){
    s.hits++;s.lastHit={x:s.x,y:s.y,kind:Bestiary.names[e.kind]||'Siri'};
    if(s.shield>0){
     s.shield--;s.hurt=.23;s.invulnerable=1.5;
     tell(s.shield?'Nilo absorveu o golpe. Resta uma proteção.':'Nilo absorveu o golpe e precisa descansar.');continue;
    }
    die(freezeOnDeath);tell(e.kind?'Espere o ataque passar ou salte sobre o inimigo.':'Salte sobre o siri para passar.');return;
   }
  }
  s.tip=s.prompt='';
  const freeDoor=s.inventory<2&&grotto&&!caveError&&!Grotto.pickRequired(grotto)&&s.ground&&Math.abs(s.x-grotto.entrada.x)<1.39&&Math.abs(s.y-grotto.entrada.y)<.6;
  if(story.length)encounter(action&&!freeDoor);
  if(grotto&&s.ground&&!caveError){
   const inside=s.x>=grotto.seam;
   const near=p=>Math.abs(s.x-p.x)<1.39&&Math.abs(s.y-p.y)<.6;
   const here=inside?(near(grotto.destino)||near(grotto.saida)):near(grotto.entrada);
   const locked=!inside&&Grotto.pickRequired(grotto)&&s.inventory<2;
   // The geode occupies the original entrance. Let the mining action finish
   // first, then require a fresh input edge to cross the threshold.
   if(here&&(!s.prompt||freeDoor)){
    s.prompt=inside?'Retornar':locked?'Examinar':'Entrar';
    s.tip=inside?'E para voltar à fase.':locked?'Uma passagem oculta. Procure uma picareta.':'E para entrar na Gruta das Marés.';
    if(action){
     s.strike=0;
     if(locked){tell('A picareta é necessária para entrar na gruta.');return}
     const target=inside?grotto.retorno:grotto.destino;
     tools.clear();
     Object.assign(s,{x:target.x,y:target.y,vx:0,vy:0,ground:false,onLift:null,coyote:0,buffer:0,
      buddy:null,drop:0,climbing:false,boost:0,mining:0,land:0,dust:0,tip:'',prompt:''});
     if(!inside)s.discoveries.add('enseada:gruta');
     tell(inside?'De volta à fase principal.':'Gruta das Marés descoberta!');
     return;
    }
   }
  }
  for(const b of bounds){
   const o=b.source;
   if(!o.breakable||o.id==='cv_geode'||s.used.has(o)||!s.ground||Math.abs(o.x-s.x)>1.4||Math.abs(o.y-s.y)>1.2)continue;
   s.tip=s.inventory>=2?'E para abrir a passagem.':'Uma picareta pode abrir esta passagem.';
   s.prompt=s.inventory>=2?'Escavar':'Examinar';
   if(action&&s.inventory>=2){
    s.used.add(o);s.mining=.38;s.strike=.24;
    s.discoveries.add(o.uid||'passage:'+o.x+':'+o.y);
    s.bursts.push({x:o.x,y:o.y-.48,t:s.time});
    tell('Passagem secreta aberta!');
   }
  }
  if(!wasStanding&&s.ground){
   s.launch=s.boost=0;
   if(s.time>.15&&arrivalSpeed>1.5){
    s.heavy=arrivalSpeed>=7;s.land=s.heavy ? .205 : .14;
    if(s.heavy){s.touch=[s.x,s.y];s.dust=.24}
   }
  }
  tools.step(dt,keys);
  if(boss){
   boss.step(dt);
   if(boss.contact()&&!s.invulnerable){
    s.hits++;s.lastHit={x:s.x,y:s.y,kind:'Guardião das Marés'};
    if(s.shield>0){s.shield--;s.hurt=.23;s.invulnerable=1.5;tell('Nilo absorveu o impacto.')}
    else{die(freezeOnDeath);return}
   }
  }
  if(tools.hazardContact()&&!s.invulnerable){
   s.hits++;s.lastHit={x:s.x,y:s.y,kind:'Jato de maré'};
   if(s.shield>0){s.shield--;s.hurt=.23;s.invulnerable=1.5;tell('Nilo absorveu o impacto do jato.')}
   else{die(freezeOnDeath);tell('Aguarde o jato terminar ou desative o mecanismo.');return}
  }
  for(const o of boxes)if(!s.broken.has(o)){
   const dx=(o.x-s.x)*s.face,dy=o.y-s.y;
   const punch=s.strike>.035&&dx>-.43&&dx<1.24&&dy>-.95&&dy<.53;
   const stomp=s.vy>=0&&Math.abs(dx)<.48&&previousY<=o.y-.63&&dy<=.63;
   if(punch||stomp)smash(o);
  }
  for(const o of coin)if(Math.abs(o.x-s.x)<.58&&Math.abs(o.y-(s.y-.35))<.8)s.coins.add(o);
  if(checkpoint&&!s.checkpoint&&(bay?s.x>=checkpoint.c&&s.x<=checkpoint.c+5&&s.ground:Math.abs(s.x-checkpoint.c-.5)<.8)&&Math.abs(s.y-checkpoint.r-1)<1){s.checkpoint=true;s.message='Checkpoint ativado!'}
  if(keys.action){const gate=gates.find(o=>!s.opened.has(o)&&Math.abs(o.x-s.x)<1.8&&Math.abs(o.y-s.y)<2.6);if(gate){s.opened.add(gate);s.message='Comporta subindo — aguarde a passagem!';}}
  if((!bay||s.ground)&&Math.abs(s.x-end.c-.5)<.85&&Math.abs(s.y-end.r-1)<1){if(boss&&boss.hp>0){s.message='Derrote o Guardião antes de sair.';return}if(s.opened.size===gates.length){s.won=true;s.message='Fase concluída!'}else s.message='Acione todas as comportas antes de chegar ao final.'}
 }
 // The jump inspector reads the same collision predicates and moving bodies
 // as step(). Runs of adjacent tiles form one usable landing surface.
 function surfaces(){
  if(!gridFloors){
   gridFloors=[];
   for(let y=0;y<H;y++){
    let l=-1;
    for(let c=0;c<=W;c++){
     const floor=c<W&&(platform(c,y)||solid(c,y))&&!solid(c,y-1);
     if(floor&&l<0)l=c;
     if(!floor&&l>=0){
      gridFloors.push({id:'t'+y+':'+l,l,r:c,y,edge:half-.03});
      l=-1;
     }
    }
   }
  }
  // Preserve each prefab ID when an earlier object is collected.
  return [...gridFloors,...bounds.map((b,i)=>s.used.has(b.source)?null:({id:'b'+i,l:b.l,r:b.r,y:b.t,edge:half-.001,moving:b.boat})).filter(Boolean),
   ...elevators.map((e,i)=>({id:'e'+i,l:e.x-e.width/2,r:e.x+e.width/2,y:e.y,edge:half,moving:true,lift:e}))];
 }
 function place(point){
  const b=surfaces().find(a=>point.grotto?a.id.startsWith('t')&&a.y===point.y&&point.x>=a.l&&point.x<a.r:a.id===point.id);
  if(!b||point.x<b.l||point.x>b.r)return false;
  Object.assign(s,{x:clamp(point.x,half,W-half),y:b.y,ground:true,air:bay,onLift:b.lift||null,
   face:point.dir===-1?-1:1,vx:0,vy:0});
  return true;
 }
 return {tools,boss,gruta:grotto,caveError,surfaces,place,half,runSpeed,farol,bay,framing,zones:framingTools.zones(phase.zonasCamera,W,H),startY:start.r+1,boxes,story,end,s,step,respawn,coin,gates,enemies,lift,elevators,W,H};
}
function stepCamera(r,old,dt,manual=null){
 const target=manual??framingTools.active(r.zones,r.s)?.camera.zoom??r.framing.zoom;
 const z=old?target+(old.z-target)*Math.exp(-7*dt):target;
 return camera(r,Math.abs(z-target)<.0005?target:z,old,dt);
}
// Sample just the visual channels. No movement step waits for a pose to finish.
function motionPose(s,skin){
 const idle=s.time%3.17>3.04?skin.blink:skin.idle;
 const base=s.vx?skin.run[Math.floor(s.walk*skin.framesPerTile)%skin.run.length]:idle;
 const frame=s.ground?base:s.vy>0?skin.fall:skin.jump;
 const p={frame,face:s.face,sx:1,sy:1,angle:0,dx:0,pivot:skin.feet,lift:0};
 let track,at;
 if(s.hurt){p.frame=skin.hurt;return p}
 if(s.strike){track='hit';at=.19-s.strike}
 else if(!s.ground&&s.boost){
  track='roll';at=.34-s.boost;p.face=s.spinDir||s.face;
  // Centre of the tucked silhouette, not the bottom of its transparent frame.
  p.pivot=[.56,.615];p.lift=.69;
 }else if(!s.ground&&s.launch){track='launch';at=.16-s.launch}
 else if(s.ground&&s.land){
  track=s.heavy?'impact':'soft';at=(s.heavy ? .205 : .14)-s.land;
 }else if(s.ground&&frame===idle)p.sy+=.009*Math.sin(s.time*3.1);
 if(!track)return p;
 const keys=skin.motion[track];
 at=Math.max(0,at);
 let i=0;while(i<keys.length-2&&keys[i+1][0]<=at)i++;
 const a=keys[i],b=keys[i+1],u=clamp((at-a[0])/(b[0]-a[0]),0,1);
 const mix=k=>a[k]+(b[k]-a[k])*u;
 p.frame=a[1]==='base'?base:skin[a[1]];
 p.sx=mix(2);p.sy=mix(3);p.angle=mix(4)*Math.PI/180;p.dx=mix(5);
 return p;
}
function drawMotion(g,x,y,t,s){
 if(!s.boost&&!s.dust)return;
 g.save();g.translate(x,y);g.scale(t,t);g.lineCap='round';
 if(s.boost&&s.boostAt){
  const u=1-s.boost/.34;
  g.save();g.translate(s.boostAt[0]-s.x,s.boostAt[1]-s.y+.18*u);
  g.globalAlpha=1-u;
  for(let i=0;i<2;i++){
   g.beginPath();g.ellipse(0,i*.085,.28+.63*u-i*.15,.06+.115*u,0,0,Math.PI*2);
   g.strokeStyle=i?'#4af1e6':'#f1fffd';g.lineWidth=(i ? .035 : .061)*(1-.7*u);g.stroke();
  }
  for(let i=0;i<8;i++){
   const k=i*Math.PI/4+.26*u;
   g.fillStyle=i%2?'#74fff5':'#fff9be';g.beginPath();
   g.arc(Math.cos(k)*(.26+.8*u),Math.sin(k)*.35*u-.43*u,.041*(1-.65*u),0,Math.PI*2);g.fill();
  }
  g.restore();
  if(!s.hurt&&!s.strike){
   g.save();g.scale(s.spinDir||s.face,1);g.translate(0,-.69);
   g.globalAlpha=.88*Math.sin(Math.PI*u);
   for(let i=0;i<2;i++){
    const k=2*Math.PI*u+i*Math.PI;
    g.beginPath();g.arc(0,0,.70+i*.045,k-1.36,k);
    g.lineWidth=i ? .032 : .051;g.strokeStyle=i?'#fff8c1':'#85fff2';g.stroke();
   }
   g.restore();
  }
 }
 if(s.dust&&s.touch){
  const u=1-s.dust/.24;
  g.translate(s.touch[0]-s.x,s.touch[1]-s.y);
  g.globalAlpha=(1-u)*.88;
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const r=(.045+.018*i)*(1-.6*u);
   g.fillStyle=i%2?'#f6ce8c':'#fff5cd';
   g.beginPath();g.ellipse(side*(.2+u*(.32+.168*i)),.02-(.12+.065*i)*Math.sin(Math.PI*u)-r,r*1.25,r,0,0,Math.PI*2);g.fill();
  }
 }
 g.restore();
}
if(typeof module!=='undefined')module.exports={create,record,camera,controls,stepCamera,motionPose};
root.CaveaustPlay={create,record,camera,controls,stepCamera,motionPose};
if(!root.document)return;
const $=id=>document.getElementById(id);
let manualZoom=null,camZoom=1,view=null,summary=null,sessionInventory=0,storageFail=false;
const adventureKey='cv:costa:aventura:v1';
function progress(){
 if(root.bayRun)try{
  const value=Number(localStorage.getItem(adventureKey));
  if([0,1,2,3].includes(value))sessionInventory=Math.max(value,sessionInventory)
 }catch{storageFail=true}
 return sessionInventory;
}
function updateZoom(v){
 manualZoom=v==null?null:clamp(Math.round(v*100),90,130)/100;
 const auto=framingTools.active(runtime.zones,runtime.s)?.camera.zoom??runtime.framing.zoom;
 showZoom(manualZoom??auto);
}
function showZoom(v){
 camZoom=Math.round(v*100)/100;
 $('zoomHome').textContent=Math.round(camZoom*100)+'%';
 $('zoomOut').disabled=camZoom<=.9;$('zoomIn').disabled=camZoom>=1.3;

}

let runtime=null,raf=0,keys=controls(),last=0,opened=false,oldFocus,hudAt=0;
const codes={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyE:'action',KeyF:'throw'};
const art={};
function image(name){if(!art[name]){const im=new Image();im.src='playassets/'+name+'.webp';art[name]=im}return art[name]}
function ready(im){return im.complete&&im.naturalWidth>0}
function shadow(g,x,y,t,w=.35,opacity=.44){g.save();g.translate(x,y);g.scale(t*w,t*.065);const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'rgba(26,23,15,'+opacity+')');gr.addColorStop(1,'rgba(26,23,15,0)');g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore()}
function drawHero(g,x,y,t,s,bay=runtime.bay,get=image){
 if(s.ground)shadow(g,x,y,t,.32,.53);
 const skin=root.CaveaustHero;
 const legacy=!bay;
 const pose=legacy?null:motionPose(s,skin);
 if(bay)drawMotion(g,x,y,t,s);
 const im=get(legacy?(!s.ground?'hero_jump':'hero'+(s.vx?Math.floor(s.walk*2.6)%6:0)):pose.frame);
 if(ready(im)){
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(x,y);g.scale(pose?.face??s.face,1);
  if(s.invulnerable&&!s.hurt&&Math.floor(s.time*12)%2)g.globalAlpha=.5;
  if(!legacy){
   const h=t*skin.height*pose.sy,w=t*skin.width*pose.sx;
   g.translate(t*pose.dx,-t*pose.lift);g.rotate(pose.angle);
   g.shadowColor='#152438d0';g.shadowBlur=t*.055;
   root.CostaContrast.actor(g,im,-w*pose.pivot[0],-h*pose.pivot[1],w,h);
  }else g.drawImage(im,-t*.46,-t*.92,t*.92,t*.92);
  g.restore();return
 }
 g.save();g.translate(x,y);g.scale(t/96,t/96);g.scale(s.face,1);
 const stride=s.ground?Math.sin(s.walk)*6:4;
 const shape=(color,pts,stroke='#263130')=>{g.fillStyle=color;g.strokeStyle=stroke;g.lineWidth=2;g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();g.stroke()};
 g.fillStyle='#17252455';g.beginPath();g.ellipse(0,0,21,5,0,0,Math.PI*2);g.fill();
 shape('#394e55',[[-14,-31],[-1,-31],[-2+stride,-7],[-14+stride,-7]]);
 shape('#4f6567',[[0,-31],[14,-31],[13-stride,-7],[1-stride,-7]]);
 shape('#44352c',[[-16+stride,-9],[-2+stride,-9],[3+stride,-1],[-17+stride,-1]]);
 shape('#49392b',[[0-stride,-9],[14-stride,-9],[19-stride,-1],[-1-stride,-1]]);
 shape('#427e73',[[-16,-55],[13,-55],[18,-32],[-17,-31]]);
 shape('#bd8653',[[-20,-49],[-10,-47],[-8,-29],[-17,-27]]);
 shape('#d9a66d',[[8,-51],[17,-48],[23,-32],[15,-29]]);
 shape('#ae7247',[[-10,-71],[12,-72],[17,-60],[9,-53],[-11,-55],[-16,-64]]);
 shape('#e6bb77',[[-14,-70],[12,-70],[16,-61],[8,-55],[-9,-56],[-14,-63]]);
 g.fillStyle='#263130';g.fillRect(9,-65,3,3);
 shape('#c28b44',[[-19,-70],[-13,-82],[5,-85],[15,-78],[17,-70],[24,-68],[-23,-68]]);
 shape('#80532f',[[-16,-73],[16,-73],[17,-70],[-19,-70]]);
 shape('#a66d3e',[[-20,-54],[-11,-56],[-10,-35],[-22,-36]]);
 g.restore();
}
function drawScene(g,L,runtime,view,image){
 const cam=view.x,camY=view.y,cv=g.canvas,s=runtime.s;
 const ts=cv.width*view.z/16,zoom=ts/L.K.T,vy=camY*L.K.T;
 const swaps=runtime.gates.map(o=>({obj:o,img:image('gate'+Math.round(runtime.lift.get(o)*4))})).filter(o=>ready(o.img));
 const platformSources=runtime.elevators.filter(e=>e.moving).map(e=>e.source);
 if(runtime.boss){platformSources.push(runtime.boss.core);if(runtime.boss.hp>0)platformSources.push(...L.enc(L.cur()).objetos.filter(o=>o.id==='fim'));}
 L.playRender(g,cv.width,cv.height,cam*L.K.T,vy,zoom,runtime.bay?[...s.coins,...s.broken,...s.used,...runtime.enemies.map(e=>e.source),...platformSources]:[...s.coins,...s.broken,...s.used,...platformSources],swaps,s.time);
 if(runtime.boss)Guardiao.draw(g,runtime.boss,cam,camY,ts,s.time);
 if(runtime.gruta){
  const left=(runtime.gruta.seam-cam)*ts;
  if(s.x>=runtime.gruta.seam){
   g.save();g.beginPath();g.rect(Math.max(0,left),0,cv.width-Math.max(0,left),cv.height);g.clip();
   const shade=g.createLinearGradient(0,0,0,cv.height);
   const painted=L.K.cfg.slug==='m1_1_5';
   shade.addColorStop(0,painted?'rgba(7,19,31,.46)':'rgba(7,19,31,.82)');shade.addColorStop(.55,painted?'rgba(12,35,49,.10)':'rgba(12,35,49,.23)');shade.addColorStop(1,painted?'rgba(5,19,30,.32)':'rgba(5,19,30,.55)');
   g.fillStyle=shade;g.fillRect(0,0,cv.width,cv.height);
   for(const o of runtime.coin)if(o.id==='cv_cristal'&&o.x>=runtime.gruta.seam&&!s.coins.has(o)){
    const x=(o.x-cam)*ts,y=(o.y-camY)*ts,r=ts*1.6;
    const light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,'rgba(106,237,224,.16)');light.addColorStop(1,'rgba(106,237,224,0)');g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);
   }
   // The interactive layer keeps its original contrast above the cave tint.
   for(const o of runtime.coin)if(o.x>=runtime.gruta.seam&&!s.coins.has(o)){
    const it=L.objMap().get(o.id);
    if(!it?.sheet?.width)continue;
    const i=it.frames>1?Math.floor(s.time*it.fps)%it.frames:0;
    g.drawImage(it.sheet,i*it.fw,0,it.fw,it.fh,(o.x-cam)*ts-it.anc[0]*zoom,(o.y-camY)*ts-it.anc[1]*zoom,it.fw*zoom,it.fh*zoom);
   }
   g.restore();
  }else if(left<cv.width){
   g.fillStyle='#081827';g.fillRect(left,0,cv.width-left,cv.height);
  }
  const portals=s.x>=runtime.gruta.seam?[runtime.gruta.destino,runtime.gruta.saida]:[runtime.gruta.entrada];
  for(const p of portals){
   if(runtime.caveError||Grotto.pickRequired(runtime.gruta)&&runtime.story.some(o=>o.id==='cv_geode'&&!s.used.has(o)&&Math.abs(o.x-p.x)<.5&&o.y===p.y))continue;
   Grotto.portal(g,(p.x-cam)*ts,(p.y-camY)*ts,ts,s.time);
  }
 }
 if(!runtime.farol)for(const e of runtime.elevators){if(e.moving)continue;const x=(e.x-cam)*ts,y=e.y*ts-vy*zoom,top=e.top*ts-vy*zoom,bottom=e.bottom*ts-vy*zoom;if(x< -ts||x>cv.width+ts)continue;
  g.save();g.lineWidth=ts*.075;g.strokeStyle='#59452e';g.beginPath();g.moveTo(x-ts*.53,top-ts*.22);g.lineTo(x-ts*.53,bottom+ts*.35);g.moveTo(x+ts*.53,top-ts*.22);g.lineTo(x+ts*.53,bottom+ts*.35);g.stroke();
  g.lineWidth=ts*.026;g.strokeStyle='#cab385';g.beginPath();g.moveTo(x-ts*.48,top-ts*.22);g.lineTo(x-ts*.48,y+ts*.25);g.moveTo(x+ts*.58,top-ts*.22);g.lineTo(x+ts*.58,y+ts*.25);g.stroke();
  const im=image('lift');if(ready(im))g.drawImage(im,x-e.width*ts/2,y,e.width*ts,ts*.59);else{g.fillStyle='#ac7946';g.fillRect(x-e.width*ts/2,y,e.width*ts,ts*.24)}
  g.restore();
 }

 for(const e of runtime.elevators)if(e.moving){
  if(runtime.gruta&&(s.x<runtime.gruta.seam)!==(e.x0<runtime.gruta.seam))continue;
  const x=(e.x-cam)*ts,y=(e.y-camY)*ts,ax=(e.x0-cam)*ts,ay=(e.y0-camY)*ts;
  g.save();g.strokeStyle='#172b36b5';g.lineWidth=ts*.07;g.beginPath();g.moveTo(ax,ay+ts*.16);g.lineTo(ax+e.dx*ts,ay+e.dy*ts+ts*.16);g.stroke();
  g.strokeStyle='#e1ba81b5';g.lineWidth=ts*.022;g.stroke();
  const it=L.objMap().get(e.source.id);
  if(it?.sheet)g.drawImage(it.sheet,0,0,it.fw,it.fh,x-it.anc[0]*zoom,y-it.anc[1]*zoom,it.fw*zoom,it.fh*zoom);
  else {g.fillStyle='#c79558';g.fillRect(x-.8*ts,y,1.6*ts,.18*ts)}
  g.fillStyle=e.enabled?'#6df3bc':'#ffbd69';g.beginPath();g.arc(x,y+ts*.31,ts*.045,0,Math.PI*2);g.fill();g.restore();
  if(e.moveTrigger==='channel')Tools.drawReceiver(g,runtime.tools,e.source,x,y+ts*.65,ts);
 }
 for(const e of runtime.enemies)if(!e.dead){
 if(runtime.gruta&&(s.x<runtime.gruta.seam)!==(e.home<runtime.gruta.seam))continue;
 if(e.kind){
  if(e.x>=cam-1&&e.x<=cam+cv.width/ts+1)
   Bestiary.draw(g,e,L.objMap().get(e.source.id),(e.x-cam)*ts,(e.y-camY)*ts,ts,zoom);
  continue;
 }
 const im=image('crab'+Math.floor(s.time*8)%3),x=(e.x-cam)*ts,y=e.y*ts-vy*zoom;shadow(g,x,y,ts,.36,.47);
 if(e.alert||e.noiseTime>0){
  g.save();g.translate(x,y-.94*ts);g.fillStyle=e.noiseTime>0?'#63e0e0':e.wait?'#ffda61':'#ff6852';g.strokeStyle='#20152b';
  g.lineWidth=Math.max(1.5,ts*.034);g.beginPath();g.arc(0,0,Math.max(8,ts*.16),0,Math.PI*2);g.fill();g.stroke();
  g.fillStyle='#231529';g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.max(12,ts*.23)+'px system-ui';g.fillText(e.noiseTime>0?'?':'!',0,0);g.restore();
 }
 const sprite=e.source&&L.objMap().get(e.source.id);
 if(sprite?.sheet){g.save();g.translate(x,y+ts*.09);g.scale(e.dir*zoom,(1+Math.sin(s.time*11)*.034)*zoom);g.drawImage(sprite.sheet,-sprite.anc[0],-sprite.anc[1],sprite.fw,sprite.fh);g.restore();continue}
 if(ready(im)){g.save();g.translate(x,y);g.scale(e.dir,1);g.drawImage(im,-ts*.40,-ts*.50,ts*.80,ts*.50);g.restore()}else{g.fillStyle='#b34b36';g.fillRect(x-ts*.25,y-ts*.35,ts*.5,ts*.35)}}
 for(const gate of runtime.gates){const f=runtime.lift.get(gate),x=(gate.x+1.55-cam)*ts,y=9*ts-vy*zoom;if(f<1){g.save();g.translate(x,y);g.fillStyle='#654a31';g.fillRect(-ts*.11,-ts*2,ts*.22,ts*2);g.fillStyle='#a9874e';g.fillRect(-ts*.065,-ts*2,ts*.08,ts*2);g.translate(0,-f*ts*1.65);g.fillStyle='#593d29';g.fillRect(-ts*.19,-ts*1.35,ts*.38,ts*1.35);g.fillStyle='#c39b63';for(let j=0;j<4;j++)g.fillRect(-ts*.18,-ts*1.35+j*ts*.34,ts*.36,ts*.08);g.restore()}}
 for(const gate of runtime.gates){const x=(gate.x-cam)*ts,y=gate.y*ts-vy*zoom-1.1*ts;if(Math.abs(gate.x-s.x)<2||s.opened.has(gate)){g.fillStyle=s.opened.has(gate)?'#3ed4a1':'#f2d48a';g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.fill();g.fillStyle='#152321';g.font='bold 12px system-ui';g.textAlign='center';g.fillText(s.opened.has(gate)?'✓':'E',x,y+4)}}
 for(const b of s.bursts){
  const age=(s.time-b.t)/.45;
  for(let i=0;i<10;i++){
   g.save();g.globalAlpha=1-age*age;
   g.translate((b.x-cam+Math.cos(i*2.4)*age*1.1)*ts,(b.y+age*(1.6*age-1.85+Math.sin(i*2.4)))*ts-vy*zoom);
   g.rotate(i+age*6);g.fillStyle=['#ffdb79','#b66027','#fff7ca','#39e9eb'][i%4];
   g.fillRect(-ts*.06,-ts*.035,ts*.12,ts*.07);g.restore();
  }
 }
 function token(id,x,y,w,dir=1,angle=0){
  const im=image('cv_'+id);if(!ready(im))return;
  const h=w*im.naturalHeight/im.naturalWidth;
  g.save();g.translate((x-cam)*ts,(y-camY)*ts);g.scale(dir,1);g.rotate(angle);
  g.shadowColor='#08243fab';g.shadowBlur=.045*ts;root.CostaContrast.actor(g,im,-w*ts/2,-h*ts/2,w*ts,h*ts);g.restore();
 }
 if(s.buddy)token(s.shield?(Math.sin(s.time*15)>0?'nilo':'nilo2'):'rest',s.buddy.x,s.buddy.y+.074*Math.sin(s.time*5),s.shield?.71:.52,s.face);
 drawHero(g,(s.x-cam)*ts,s.y*ts-vy*zoom,ts,s,runtime.bay,image);
 if(runtime.boss)Guardiao.drawAttacks(g,runtime.boss,cam,camY,ts,s.time);
 Tools.draw(g,runtime.tools,cam,camY,ts,L.K.cfg.slug==='m1_1_4',s.time);
 if(s.mining)token('pick',s.x+.68*s.face,s.y-.86,.96,s.face,.6-s.mining*3.4);
 if(s.reward&&s.time-s.reward.t<2)token('pearl',s.reward.x,s.reward.y-.66-Math.min(1,s.time-s.reward.t),.93);

}
function loop(now){
 if(!opened)return;
 const cv=$('playCanvas'),g=cv.getContext('2d'),L=root.__lvl,s=runtime.s;
 const dt=clamp((now-last)/1000||0,0,.25);last=Math.max(last,now);
 const steps=Math.max(1,Math.ceil(dt*60));if(dt>0)for(let i=0;i<steps;i++){
  const audio=root.campaignRun&&root.CaveAudio, before=audio&&audio.snapshot(runtime);
  runtime.step(dt/steps,keys.read());
  if(audio)for(const cue of audio.events(before,audio.snapshot(runtime)))audio.play(cue);
 }
 if(practice&&s.deaths){runtime=newRuntime();runtime.s.invulnerable=1.4;setup();keys=controls();raf=requestAnimationFrame(loop);return}
 if(!practice&&root.bayRun&&!root.toolsRun&&s.tools.has('stone')&&!runtime.stoneSaved)try{localStorage.setItem('cv:tool:stone','1');runtime.stoneSaved=true}catch{}
 if(!practice&&runtime.bay&&s.inventory>sessionInventory){
  sessionInventory=s.inventory;
  if(root.bayRun&&!root.toolsRun)try{localStorage.setItem(adventureKey,String(Math.max(progress(),s.inventory)))}catch{storageFail=true}
 }
 view=stepCamera(runtime,view,dt,manualZoom);
 if(manualZoom===null&&Math.round(view.z*100)!==Math.round(camZoom*100))showZoom(view.z);
 drawScene(g,L,runtime,view,image);
 if(now>=hudAt||s.won){hudAt=now+100;const count=id=>[...s.coins].filter(o=>o.id===id).length+'/'+runtime.coin.filter(o=>o.id===id).length;
 if(runtime.boss){
  const score='Guardião: '+runtime.boss.hp+'/'+runtime.boss.maxHP+' · '+(s.tools.has('stone')?'Pedras prontas':'Recolha as pedras')+' · Retornos: '+s.deaths;
  if($('playScore').textContent!==score)$('playScore').textContent=score;
  if(s.won&&!summary)finish();
 }else if(runtime.bay&&runtime.boxes.length){
  const values=[s.broken.size+'/'+runtime.boxes.length,count('cv_cristal'),count('moeda')];
  for(const [i,el] of [...$('playScore').querySelectorAll('b')].entries())if(el.textContent!==values[i])el.textContent=values[i];
  if(s.won&&!summary)finish();
  const hud=$('cvGear'),gear=['','ore','pick','pearl'][s.inventory];
  const state=s.shield+':'+s.inventory+':'+s.met+':'+s.tools.has('stone');
  if(hud.dataset.state!==state){
   hud.dataset.state=state;hud.replaceChildren();
   for(const [id,name] of [[s.met?(s.shield?'nilo':'rest'):'','Proteção de Nilo'],[gear,['','Minério','Picareta','Pérola da Enseada'][s.inventory]]])if(id){
    const icon=new Image();icon.src='playassets/cv_'+id+'.webp';icon.title=icon.alt=name;hud.append(icon);
    if(id!==gear)hud.append(String(s.shield))
   }
  }
  if(s.tools.has('stone')&&!hud.querySelector('.stoneGear')){const el=document.createElement('span');el.className='stoneGear';el.textContent='● Pedras · F';hud.append(el)}
  const act=document.querySelector('[data-play-key="action"]'),caption=s.prompt||'Quebrar';
  if(act.textContent!==caption)act.textContent=caption;
 }else{
  const score=(s.tools.has('stone')?'Pedras · F  |  ':'')+'Moedas: '+count('moeda')+(runtime.bay?' · Joias: '+count('diamante'):' · Comportas: '+s.opened.size+'/'+runtime.gates.length+' · Segredo: '+count('diamante'))+' · Retornos: '+s.deaths;
  if($('playScore').textContent!==score)$('playScore').textContent=score;
 }
 const movingNear=runtime.elevators.find(e=>e.moving&&Math.abs(e.x-s.x)<2.5&&Math.abs(e.y-s.y)<2.5);
 const near=runtime.elevators.find(e=>!e.moving&&Math.abs(e.x-s.x)<1.8);
 const comboNear=runtime.tools.locks.find(o=>Tools.receiverConfig(o).signalChannels.length>1&&Math.abs(o.x-s.x)<4&&Math.abs(o.y-s.y)<2);
 const condition=o=>{const r=runtime.tools.signal(o);return (r.signalMode==='all'?'Ative todos os canais: ':r.signalMode==='count'?'Ative '+r.required+' de '+r.signalChannels.length+' canais: ':'Ative qualquer canal: ')+r.signalChannels.join(' / ')+' · '+Math.min(r.count,r.required)+'/'+r.required+'.'};
 const switchNear=runtime.tools.targets.find(o=>(Tools.mode(o)!=='permanent'||!runtime.tools.active.has(o))&&Math.abs(o.x-s.x)<4&&Math.abs(o.y-s.y)<1.6);
 const fragileNear=runtime.tools.fragile.find(o=>!s.used.has(o)&&Math.abs(o.x-s.x)<3.2&&Math.abs(o.y-s.y)<1.5);
 const plateNear=runtime.tools.plates.find(o=>Math.abs(o.x-s.x)<2.5&&Math.abs(o.y-s.y)<1.6);
 const hazardNear=runtime.tools.hazards.find(o=>Math.abs(o.x-s.x)<3.3&&Math.abs(o.y-s.y)<3.2);
 const guardNear=runtime.enemies.find(e=>!e.dead&&!e.kind&&e.hearing>0&&e.mode!=='still'&&Math.abs(e.x-s.x)<e.hearing+2&&Math.abs(e.y-s.y)<1.5);
 const byBox=runtime.boxes.some(o=>!s.broken.has(o)&&Math.abs(o.x-s.x)<2.1&&Math.abs(o.y-s.y)<1.2);
 const warning=runtime.enemies.find(e=>e.state==='warning'&&!e.dead&&(!runtime.gruta||(s.x<runtime.gruta.seam)===(e.home<runtime.gruta.seam)));
 const hint=s.won?'':runtime.boss?runtime.boss.hint():warning?(warning.kind==='fish'?'O peixe vai saltar!':'O papagaio-do-mar vai mergulhar!'):s.notice>s.time?s.message:s.tip?s.tip:hazardNear&&runtime.tools.hazardStatus(hazardNear).state==='warning'?'Atenção: o jato de maré vai subir!':plateNear?(Tools.plateConfig(plateNear).plateActor==='enemy'?'↓ + F: atraia o siri para a placa '+Tools.channel(plateNear)+'.':'Pise na placa '+Tools.channel(plateNear)+' para emitir o sinal.'):hazardNear&&Tools.receiver(hazardNear)&&runtime.tools.hazardStatus(hazardNear).state!=='disabled'?'Bloqueie o jato: '+condition(hazardNear):movingNear?(movingNear.enabled?'Suba na plataforma móvel e acompanhe o percurso.':condition(movingNear.source)):comboNear&&!runtime.tools.signal(comboNear).open?condition(comboNear):switchNear&&s.tools.has('stone')?(Tools.mode(switchNear)==='timed'?'Acerte o interruptor para ativar o sinal por '+Tools.duration(switchNear)+' s. Novo impacto reinicia o tempo.':Tools.mode(switchNear)==='permanent'?'F: acerte o interruptor '+Tools.channel(switchNear)+' para ativar o mecanismo.':'Cada impacto alterna o interruptor entre ligado e desligado.'):fragileNear?(s.tools.has('stone')?'F: arremesse contra a madeira rachada. '+(runtime.tools.damage.get(fragileNear)||0)+'/'+Tools.strength(fragileNear)+' impactos.':'A barreira precisa de pedras.'):guardNear&&s.tools.has('stone')?'↓ + F: lance uma pedra no piso para distrair o siri. O contato ainda causa dano.':byBox?'Pule sobre a caixa ou use E / Quebrar de frente para ela.':
 s.broken.size&&s.broken.size===runtime.boxes.length?'Chegue à saída para receber o diamante.':runtime.farol&&!s.won?(
   s.x>63?'Alterne os saltos entre as galerias até a luz.':
   near?'Espere a plataforma subir antes de saltar.':
   s.x>25&&s.x<29&&s.y<16?'↓ + espaço: desça para explorar a gruta.':
   s.checkpoint?'Ponto de retorno ativado.':'Suba pelas falésias até a lanterna do farol.'
  ):near&&!s.won?(runtime.lift.get(runtime.gates[near.gate])<.95?'Acione a comporta para mover o elevador.':'Suba no elevador para explorar o caminho alto.'):runtime.boxes.length?(s.checkpoint?(root.campaignRun?'Ponto de retorno ativado. Siga até a bandeira.':'Cais ativado. Siga até o farol.'):'Quebre todas as caixas marcadas para ganhar o diamante.'):s.message;
 if($('playMessage').textContent!==hint)$('playMessage').textContent=hint;$('playWin').hidden=!s.won;
 $('playProgress').value=s.won?100:100*clamp(runtime.boss?(1-runtime.boss.hp/runtime.boss.maxHP)*.98:runtime.farol?(Math.min(64,s.x)+clamp(12-s.y,0,8))/73:(runtime.gruta?(s.x>=runtime.gruta.seam?runtime.gruta.entrada.x:s.x)/runtime.gruta.seam:s.x/runtime.W),0,1);$('playProgress').setAttribute('aria-valuetext',Math.round($('playProgress').value)+'% do caminho');
 const time=runtime.boxes.length?(s.checkpoint?'⚑ '+(runtime.farol?'Ponte':'Cais'):'') : Math.floor(s.time/60)+':'+String(Math.floor(s.time%60)).padStart(2,'0');if($('playTime').textContent!==time)$('playTime').textContent=time;}
 raf=requestAnimationFrame(loop);
}
function loadRecord(farol){
 try{return JSON.parse(localStorage.getItem('cv:goals:v1:'+farol))||{}}catch{return {}}
}
function showRecord(farol){
 const el=$(farol?'recordFarol':'recordBay'),r=loadRecord(farol);
 if(!r.boxes)return;
 el.hidden=false;el.textContent=(r.complete?'100%':r.diamond?'Diamante conquistado':'Concluída')+' · '+r.best+'/'+r.boxes+' caixas · '+r.crystals.length+'/'+r.total+' cristais';
}
const campaignMap='campanha/mapa/?v=12#mundo-1';
const isEmbeddedCampaign=()=>!!root.campaignRun&&root.parent!==root&&new URLSearchParams(location.search).get('embed')==='1';
function navigateCampaignMap(){if(isEmbeddedCampaign())root.parent.postMessage({type:'caveaust:map',stage:root.campaignRun.id},location.origin);else location.replace(campaignMap);}
function campaignNextUrl(next){return root.CaveCampaign.play(next)+'&map=12'+(isEmbeddedCampaign()?'&embed=1':'');}
function finish(){
 const farol=runtime.farol;
 summary=record(runtime,root.bayRun&&!root.toolsRun?loadRecord(farol):{});
 const earned=!runtime.boss&&runtime.s.broken.size===runtime.boxes.length;
 const label=document.createElement('span');
 const missing=runtime.boxes.length-runtime.s.broken.size;
 label.textContent=runtime.boss?'Guardião vencido! Mundo 1 concluído.':(summary.complete?'100% · ':root.campaignRun?'Fase '+root.campaignRun.id+' concluída · ':root.toolsRun?'Treino concluído · ':farol?'Farol alcançado · ':'Enseada concluída · ')+(earned?'Diamante conquistado!':summary.diamond?'Diamante já obtido':missing===1?'Faltou 1 caixa para o diamante.':'Faltaram '+missing+' caixas para o diamante.');
 if(earned){
  const jewel=new Image();jewel.src='playassets/cv_diamond.webp';jewel.alt='';label.prepend(jewel);
 }
 if(root.bayRun&&!root.toolsRun&&!practice){
  if(storageFail)label.append(' Não foi possível salvar o inventário.');
  try{localStorage.setItem('cv:goals:v1:'+farol,JSON.stringify(summary))}catch{label.append(' Registro não salvo.')}
  const link=document.createElement('a');link.href=farol?'?jogar=travessia':'?jogar=farol';link.className='btn pri';link.textContent=farol?(runtime.s.inventory===1?'Visitar o inventor em 1-1':'Revisitar 1-1'):'Seguir para 1-2 →';
  $('playWin').replaceChildren(label,link);
 }else if(root.campaignRun&&!practice){
  const next=root.CaveCampaign.next(root.campaignRun.id);
  const link=document.createElement('a');link.className='btn pri';link.href=next?campaignNextUrl(next):campaignMap;link.textContent=next?'Seguir para '+next.id+' →':'Voltar ao mapa';
  const map=document.createElement('a');map.className='btn';map.href=campaignMap;map.textContent='Mapa';
  map.onclick=e=>{e.preventDefault();navigateCampaignMap();};if(!next)link.onclick=map.onclick;
  $('playWin').replaceChildren(label,link,...(next?[map]:[]));
 }else $('playWin').replaceChildren(label);
}
function setup(){
 updateZoom(null);
 summary=null;$('playWin').hidden=true;$('playScore').replaceChildren();
 view=null;
 $('sizeControl').hidden=!runtime.bay;
 $('cvGear').replaceChildren();$('cvGear').dataset.state='';
 $('playOverlay').classList.toggle('coast',runtime.bay);
 const action=document.querySelector('[data-play-key="action"]');
 action.hidden=!!runtime.boss;document.querySelector('[data-play-key=throw]').hidden=!runtime.tools.stones.length&&!runtime.s.tools.has('stone');
 action.textContent=runtime.bay?'Quebrar':'Acionar';
 if(runtime.boxes.length){
  for(const [id,name] of [['box','Caixas'],['crystal','Cristais'],['gold','Moedas']]){
   const span=document.createElement('span'),icon=new Image();
   icon.src='playassets/cv_'+id+'.webp';icon.alt=name;span.title=name;
   span.append(icon,document.createElement('b'));$('playScore').append(span)
  }
 }
}
function close(){root.CaveAudio?.close();if(root.bayRun){if(root.campaignRun)navigateCampaignMap();else location.replace(runtime.farol?'./#farol':'./#travessia');return}opened=false;cancelAnimationFrame(raf);keys=controls();$('playOverlay').hidden=true;oldFocus?.focus();}
let practice=null;
function newRuntime(){
 const L=root.__lvl;
 const r=create({...L.enc(L.cur()),farol:!!L.K.cfg.farol,travessia:!!L.K.cfg.travessia},root.toolsRun?0:practice?(practice.inventory===2?2:0):progress());
 if(!practice&&root.bayRun&&!root.toolsRun)try{if(localStorage.getItem('cv:tool:stone')==='1')r.s.tools.add('stone')}catch{}
 if(practice&&!r.place(practice))practice=null;
 return r;
}
function open(point=null){
 const L=root.__lvl;if(!L?.K||!(L.K.cfg.world==='w3'||L.K.cfg.travessia)){alert('Abra a Travessia da Enseada ou uma fase do Mundo 3.');return}
 practice=point;runtime=newRuntime();
 if(runtime.caveError){alert(runtime.caveError);return}
 $('playExit').textContent=root.campaignRun?'Mapa':root.bayRun?'Biblioteca':'Voltar ao editor';
 $('playOverlay').classList.toggle('campaign-game',!!root.campaignRun);
 const fs=$('playFullscreen');if(fs)fs.hidden=!root.campaignRun;
 document.querySelector('#playOverlay header strong').textContent=(practice?'Treino · ':'Caveaust · ')+L.cur().nome;
 document.querySelector('#playOverlay footer span').textContent=runtime.bay?'Setas / WASD · Espaço 2×: pulo duplo · ↓ + espaço: descer · E: agir · Esc: sair':'Setas/WASD · Espaço: pular · ↓ + espaço: descer'+(runtime.boxes.length?' · E: quebrar':runtime.bay?'':' · E: acionar')+' · Esc: sair';
 if(runtime.tools.stones.length||runtime.s.tools.has('stone'))document.querySelector('#playOverlay footer span').textContent+=' · F: arremessar · ↑/↓: mirar';
 setup();
 $('playWin').textContent=runtime.farol?'Você alcançou a lanterna do farol!':runtime.bay?'Você chegou à Ponta do Farol!':'Parabéns! A vila está conectada.';
 if(root.bayRun&&!runtime.farol&&!runtime.boxes.length){
  const next=document.createElement('a');next.href='?jogar=farol';next.className='btn pri';next.textContent='Seguir para 1-2 →';next.style.marginLeft='12px';$('playWin').append(next)
 }
 $('playWin').hidden=true;hudAt=0;last=performance.now();keys=controls();oldFocus=document.activeElement;opened=true;$('playOverlay').hidden=false;root.CaveAudio?.open(!!root.campaignRun);$('playExit').focus();raf=requestAnimationFrame(loop);
}
function install(){
 root.CaveAudio?.install($('playAudio'));
 showRecord(false);showRecord(true);
 const fs=$('playFullscreen');if(fs){let doc=document;try{if(isEmbeddedCampaign())doc=root.parent.document;}catch{}const sync=()=>{const active=!!doc.fullscreenElement;fs.setAttribute('aria-label',active?'Sair da tela cheia':'Ativar tela cheia');fs.title=active?'Sair da tela cheia':'Tela cheia';fs.textContent=active?'⛶ Sair':'⛶ Tela cheia';};doc.addEventListener('fullscreenchange',sync);sync();fs.onclick=async()=>{try{if(doc.fullscreenElement)await doc.exitFullscreen();else if(doc.documentElement.requestFullscreen)await doc.documentElement.requestFullscreen();else throw Error('unsupported');}catch{fs.title='Tela cheia indisponível neste navegador';}sync();};}
 $('zoomOut').onclick=()=>updateZoom(camZoom-.1);
 $('zoomIn').onclick=()=>updateZoom(camZoom+.1);
 $('zoomHome').onclick=()=>updateZoom(null);
 for(const id of ['nilo','nilo2','ore','pick','rest','pearl'])image('cv_'+id);
 for(const n of [...Object.values(root.CaveaustHero).flat().filter(v=>typeof v==='string'),'hero0','hero1','hero2','hero3','hero4','hero5','hero_jump','crab0','crab1','crab2','gate0','gate1','gate2','gate3','gate4','lift'])image(n);
 $('lPlay').onclick=()=>open();$('playExit').onclick=close;$('playReset').onclick=()=>{runtime=newRuntime();setup();hudAt=0;keys=controls()};
 for(const b of document.querySelectorAll('[data-play-key]')){const k=b.dataset.playKey;b.onpointerdown=e=>{e.preventDefault();keys.set(k,true);b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys.set(k,false)}}
 addEventListener('keydown',e=>{if(!opened)return;if(runtime.bay&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['+','=','-','0'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();updateZoom(e.key==='0'?null:camZoom+(e.key==='-'?-.1:.1));return}if(e.code==='Escape'){close();e.stopImmediatePropagation();return}if(codes[e.code]){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)keys.set(codes[e.code],true)}},true);
 addEventListener('keyup',e=>{if(opened&&codes[e.code]){e.preventDefault();e.stopImmediatePropagation();keys.set(codes[e.code],false)}},true);
 addEventListener('blur',()=>{keys=controls();last=performance.now()});
 document.addEventListener('visibilitychange',()=>{keys=controls();last=performance.now()});
}
root.CaveaustPlay.drawScene=(g,L,r,v,load=image)=>drawScene(g,L,r,v,load);root.CaveaustPlay.drawHero=drawHero;root.CaveaustPlay.open=open;root.CaveaustPlay.install=install;
})(typeof window==='undefined'?globalThis:window);
