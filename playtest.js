/* Caveaust: isolated playtest runtime, tile-space coordinates. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tide=root.Mare||(typeof require==='function'?require('./enseada/tide.js'):null);
// A stage clear, its diamond and the secret crystals are separate goals.
// Best box count is per run, crystals are unioned across completed visits.
function record(r,prior={}){
 if(!r.s.won)return prior;
 const ids=r.coin.filter(o=>o.id==='cv_cristal').map(o=>o.x+':'+o.y);
 const taken=new Set([...(prior.crystals||[]),...[...r.s.coins].filter(o=>o.id==='cv_cristal').map(o=>o.x+':'+o.y)]);
 const crystals=ids.filter(id=>taken.has(id)),best=Math.max(prior.best||0,r.s.broken.size);
 const diamond=!!r.boxes.length&&best===r.boxes.length;
 return {best,boxes:r.boxes.length,crystals,total:ids.length,diamond,complete:diamond&&crystals.length===ids.length};
}
function create(phase){
 const tiles=phase.camadas, W=phase.cols,H=phase.rows, objects=phase.objetos||[], markers=phase.marcadores||[];
 const at=(l,x,y)=>tiles[l]?.[y]?.[x]||'.',solid=(x,y)=>'#RcQ'.includes(at('frente',x,y)),platform=(x,y)=>'=DU'.includes(at('frente',x,y));
 const mark=t=>markers.find(m=>m.tipo===t),start=mark('inicio')||{c:1,r:8},end=mark('fim')||{c:W-2,r:8},checkpoint=mark('checkpoint');
 const coin=objects.filter(o=>o.id==='moeda'||o.id==='diamante'||o.id==='cv_cristal'),gates=objects.filter(o=>o.id==='comporta');
 const farol=phase.farol??objects.some(o=>o.id==='luz_lanterna');
 const bay=farol||objects.some(o=>o.id.startsWith('enseada_'));
 const s={x:start.c+.5,y:start.r+1,vx:0,vy:0,ground:false,face:1,coins:new Set(),opened:new Set(),deaths:0,checkpoint:false,won:false,message:farol?'Siga até a lanterna do farol.':bay?'Salte pelos conveses até a bandeira vermelha.':'Explore a vila e acione as comportas.',time:0,walk:0};
 const boxes=objects.filter(o=>o.id==='cv_caixa');
 Object.assign(s,{broken:new Set(),bursts:[],strike:0,land:0,hurt:0,actionHeld:false});
 function smash(o){
  s.broken.add(o);s.bursts.push({x:o.x,y:o.y-.4,t:s.time});
  s.message=s.broken.size===boxes.length?'Todas as caixas! Chegue à saída para ganhar o diamante.':'Caixas: '+s.broken.size+' de '+boxes.length;
  s.notice=s.time+1.65;
 }
 const half=.23,height=.78;
 const standard=phase.cols===64&&gates.length===2&&phase.nome?.includes('Caminho das Comportas');
 // Ground-level access remains open; lifts connect optional upper routes.
 const decks=objects.filter(o=>o.id==='cv_elevador');
 const elevators=(standard&&!phase.designVersion&&!decks.length?
  [{x:20.55,bottom:9,top:6,gate:0,width:1.6},{x:42.05,bottom:9,top:5,gate:1,width:1.6}]:
  decks.map(o=>({x:o.x,bottom:o.y,top:o.y-(o.travel||3),period:o.period||8,gate:o.link?gates.findIndex(g=>g.uid===o.link):-1,width:1.6}))
 ).map(e=>({...e,y:e.bottom,lastY:e.bottom}));
 const bounds=objects.filter(o=>o.hit).map(o=>{
  const b=o.hit,x=o.x+(o.f?-b.x:b.x),y=o.y+b.y;
  const base=y-b.h/2,boat=!!(bay&&tide?.ship(o.id)),delta=boat?tide.bob(o.x,0):0;
  return {boat,base,at:o.x,prev:base+delta,l:x-b.w/2,r:x+b.w/2,t:base+delta,b:y+b.h/2+delta,solid:b.kind==='solid'}
 });
 const overlaps=b=>s.x+half>b.l+.001&&s.x-half<b.r-.001;
 s.coyote=0;s.buffer=0;s.jumpHeld=false;s.drop=0;s.onLift=null;s.climbing=false;
 const enemies=(phase.cols===64&&gates.length===2?[{x:15,y:9,lo:13.2,hi:17.2},{x:37,y:9,lo:35,hi:40},{x:56,y:8,lo:54,hi:59}]:[]).map(e=>({...e,dir:1,dead:false}));
 if(bay)for(const o of objects.filter(o=>o.id==='enseada_siri')){
  const row=Math.floor(o.y),c=Math.floor(o.x);let a=c,b=c;
  while(a>0&&platform(a-1,row))a--;
  while(b<W-1&&platform(b+1,row))b++;
  enemies.push({source:o,x:o.x,y:row,lo:Math.max(a+.4,o.x-.87),hi:Math.min(b+.6,o.x+.87),dir:o.f?-1:1,dead:false})
 }
 const lift=new Map(gates.map(o=>[o,0]));s.hits=0;s.invulnerable=0;
 function respawn(){const m=s.checkpoint&&checkpoint?checkpoint:start;s.x=m.c+.5;s.y=m.r+1;s.vx=s.vy=0;s.ground=false;s.onLift=null;s.coyote=s.buffer=s.drop=0;s.climbing=false;s.deaths++;s.land=s.strike=0;s.hurt=.22;s.invulnerable=1.4;s.message='De volta ao ponto seguro.'}
 function step(dt,keys){
  if(s.won||!(dt>0))return;dt=Math.min(dt,1/30);s.time+=dt;s.invulnerable=Math.max(0,s.invulnerable-dt);
  const wasStanding=s.ground;
  s.land=Math.max(0,s.land-dt);s.strike=Math.max(0,s.strike-dt);s.hurt=Math.max(0,s.hurt-dt);
  if(keys.action&&!s.actionHeld&&boxes.length)s.strike=.19;
  s.actionHeld=!!keys.action;
  if(s.bursts.length)s.bursts=s.bursts.filter(b=>s.time-b.t<.45);
  for(const b of bounds)if(b.boat){
   b.prev=b.t;b.t=b.base+tide.bob(b.at,s.time);b.b+=b.t-b.prev;
   if(s.ground&&!s.drop&&overlaps(b)&&Math.abs(s.y-b.prev)<.0001)s.y=b.t;
  }
  for(const gate of gates)if(s.opened.has(gate))lift.set(gate,Math.min(1,lift.get(gate)+dt*1.4));
  for(const e of enemies)if(!e.dead){e.x+=e.dir*1.3*dt;if(e.x>e.hi||e.x<e.lo){e.x=clamp(e.x,e.lo,e.hi);e.dir*=-1}}
  for(const e of elevators){
   e.lastY=e.y;
   if(e.gate<0||lift.get(gates[e.gate])>=.95){e.started??=farol?0:s.time;const t=((s.time-e.started)%(e.period||8))/(e.period||8);e.y=e.bottom-(e.bottom-e.top)*(.5-.5*Math.cos(t*Math.PI*2));}
   if(s.onLift===e)s.y+=e.y-e.lastY;
  }
  const dir=Number(!!keys.right)-Number(!!keys.left);if(dir)s.face=dir;
  const target=dir*4.5,accel=(dir?30:42)*dt;s.vx+=clamp(target-s.vx,-accel,accel);
  s.coyote=s.ground?.105:Math.max(0,s.coyote-dt);s.buffer=Math.max(0,s.buffer-dt);s.drop=Math.max(0,s.drop-dt);
  const pressed=keys.jump&&!s.jumpHeld;s.jumpHeld=!!keys.jump;
  if(pressed)s.buffer=.12;
  if(pressed&&keys.down&&s.ground){const row=Math.round(s.y);if(s.onLift||bounds.some(b=>!b.solid&&overlaps(b)&&Math.abs(s.y-b.t)<.02)||platform(Math.floor(s.x),row)){s.drop=.24;s.ground=false;s.coyote=s.buffer=0;s.onLift=null;s.y+=.06;s.vy=1.5;}}
  s.onLift=null;
  const ladder=[Math.floor(s.y-.3),Math.floor(s.y-.8),Math.floor(s.y+.05)].some(y=>at('fundo',Math.floor(s.x),y)==='H');
  const climb=ladder&&(keys.up||keys.down)&&!s.drop&&!keys.jump;
  s.climbing=!!climb;
  if(climb){s.vy=keys.up?-3:3;s.vx=0;s.x+=clamp(Math.floor(s.x)+.5-s.x,-dt*6,dt*6);s.ground=false;s.coyote=0}
  else{if(s.buffer>0&&s.coyote>0){s.vy=-10.5;s.ground=false;s.coyote=s.buffer=0}
   if(!keys.jump&&s.vy< -4)s.vy=Math.max(s.vy,-4);
   s.vy=Math.min(15,s.vy+22*dt)}
  let nx=clamp(s.x+s.vx*dt,half,W-half);
  for(let r=Math.floor(s.y-height+.03);r<=Math.floor(s.y-.04);r++){
   if(dir>0&&solid(Math.floor(nx+half),r))nx=Math.min(nx,Math.floor(nx+half)-half-.001);
   if(dir<0&&solid(Math.floor(nx-half),r))nx=Math.max(nx,Math.floor(nx-half)+1+half+.001);
  }
  for(const gate of gates){const bx=gate.x+1.55;if(lift.get(gate)<.95&&Math.abs(s.y-9)<4&&dir>0&&s.x<=bx&&nx+half>bx)nx=Math.max(s.x,bx-half);}
  for(const b of bounds)if(b.solid&&s.y>b.t+.001&&s.y-height<b.b-.001){
   if(s.x+half<=b.l+.001&&nx+half>b.l){nx=b.l-half;s.vx=0}
   if(s.x-half>=b.r-.001&&nx-half<b.r){nx=b.r+half;s.vx=0}
  }
  s.x=nx;let ny=s.y+s.vy*dt;s.ground=false;
  const l=Math.floor(s.x-half+.03),rr=Math.floor(s.x+half-.03);
  if(s.vy>=0){for(let r=Math.floor(s.y+.001);r<=Math.floor(ny+.001);r++)for(let c=l;c<=rr;c++)if((solid(c,r)||(!climb&&!s.drop&&platform(c,r)))&&s.y<=r+.04&&ny>=r){ny=r;s.vy=0;s.ground=true}}
  else{for(let r=Math.floor(ny-height);r<=Math.floor(s.y-height);r++)for(let c=l;c<=rr;c++)if(solid(c,r)&&s.y-height>=r+1-.03&&ny-height<r+1){ny=r+1+height;s.vy=0}}
  for(const b of bounds)if(overlaps(b)){
   if(s.vy>=0&&(b.solid||(!climb&&!s.drop))&&s.y<=(b.boat?Math.max(b.t,b.prev):b.t)+.001&&ny>=b.t){ny=b.t;s.vy=0;s.ground=true}
   else if(s.vy<0&&b.solid&&s.y-height>=b.b-.001&&ny-height<=b.b){ny=b.b+height;s.vy=0}
  }
  if(s.vy>=0&&!s.drop)for(const e of elevators){if(Math.abs(s.x-e.x)<e.width/2+half&&s.y<=e.y+.10&&ny>=e.y-.015){ny=e.y;s.vy=0;s.ground=true;s.onLift=e}}
  const previousY=s.y;s.y=ny;if(s.ground)s.walk+=Math.abs(s.vx)*dt;
  if(at('agua',Math.floor(s.x),Math.floor(s.y+.05))==='~'&&s.y>(farol?22.66:bay?7.66:10.15)||s.y>H+1){respawn();return}
  for(const e of enemies)if(!e.dead&&Math.abs(e.x-s.x)<.48&&s.y>e.y-.55&&s.y-height<e.y){if(s.vy>=0&&previousY<=e.y-.42){e.dead=true;s.vy=-5.5;s.ground=false;s.message='Caranguejo superado!'}else if(!s.invulnerable){s.hits++;respawn();s.message='Cuidado com os caranguejos!';return}}
  if(!wasStanding&&s.ground&&s.time>.15)s.land=.082;
  for(const o of boxes)if(!s.broken.has(o)){
   const dx=(o.x-s.x)*s.face,dy=o.y-s.y;
   const punch=s.strike>.035&&dx>-.43&&dx<1.24&&dy>-.95&&dy<.53;
   const stomp=s.vy>=0&&Math.abs(dx)<.48&&previousY<=o.y-.63&&dy<=.63;
   if(punch||stomp)smash(o);
  }
  for(const o of coin)if(Math.abs(o.x-s.x)<.58&&Math.abs(o.y-(s.y-.35))<.8)s.coins.add(o);
  if(checkpoint&&!s.checkpoint&&(bay?s.x>=checkpoint.c&&s.x<=checkpoint.c+5&&s.ground:Math.abs(s.x-checkpoint.c-.5)<.8)&&Math.abs(s.y-checkpoint.r-1)<1){s.checkpoint=true;s.message='Checkpoint ativado!'}
  if(keys.action){const gate=gates.find(o=>!s.opened.has(o)&&Math.abs(o.x-s.x)<1.8&&Math.abs(o.y-s.y)<2.6);if(gate){s.opened.add(gate);s.message='Comporta subindo — aguarde a passagem!';}}
  if((!bay||s.ground)&&Math.abs(s.x-end.c-.5)<.85&&Math.abs(s.y-end.r-1)<1){if(s.opened.size===gates.length){s.won=true;s.message='Fase concluída!'}else s.message='Acione todas as comportas antes de chegar ao final.'}
 }
 return {farol,bay,boxes,end,s,step,respawn,coin,gates,enemies,lift,elevators,W,H};
}
if(typeof module!=='undefined')module.exports={create,record};
root.CaveaustPlay={create,record};
if(!root.document)return;
const $=id=>document.getElementById(id);
let heroScale=1,summary=null;
let runtime=null,raf=0,keys={},last=0,cam=0,camY=0,opened=false,oldFocus,hudAt=0;
const codes={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyE:'action'};
const art={};
function image(name){if(!art[name]){const im=new Image();im.src='playassets/'+name+'.webp';art[name]=im}return art[name]}
function ready(im){return im.complete&&im.naturalWidth>0}
function shadow(g,x,y,t,w=.35,opacity=.44){g.save();g.translate(x,y);g.scale(t*w,t*.065);const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'rgba(26,23,15,'+opacity+')');gr.addColorStop(1,'rgba(26,23,15,0)');g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore()}
// Cache a narrow warm rim so the player stays visible over patterned scenery.
const rimFrames=new WeakMap();
function outlined(im){
 if(rimFrames.has(im))return rimFrames.get(im);
 const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
 const g=c.getContext('2d');
 for(let n=0;n<8;n++)g.drawImage(im,Math.cos(n*Math.PI/4)*2.4,Math.sin(n*Math.PI/4)*2.4);
 g.globalCompositeOperation='source-in';g.fillStyle='#ffe8aa';g.fillRect(0,0,c.width,c.height);
 g.globalCompositeOperation='source-over';g.filter='brightness(1.04)';g.drawImage(im,0,0);
 rimFrames.set(im,c);return c;
}
function drawHero(g,x,y,t,s,bay=runtime.bay,get=image){
 if(s.ground)shadow(g,x,y,t,.32,.53);
 const skin=root.CaveaustHero;
 const legacy=!bay;
 const idle=s.time%3.17>3.04?skin.blink:skin.idle;
 const pose=s.hurt?skin.hurt:s.strike?skin.action:!s.ground?(s.vy>0?skin.fall:skin.jump):
  s.land?skin.land:s.vx?skin.run[Math.floor(s.walk*skin.framesPerTile)%skin.run.length]:idle;
 const im=get(legacy?(!s.ground?'hero_jump':'hero'+(s.vx?Math.floor(s.walk*2.6)%6:0)):pose);
 if(ready(im)){
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(x,y);g.scale(s.face,1);
  if(s.invulnerable&&!s.hurt&&Math.floor(s.time*12)%2)g.globalAlpha=.5;
  if(!legacy){
   const h=t*skin.height*heroScale*(pose===idle?1+.009*Math.sin(s.time*3.1):1),w=t*skin.width*heroScale;
   g.shadowColor='#152438d0';g.shadowBlur=t*.055;
   g.drawImage(outlined(im),-w*skin.feet[0],-h*skin.feet[1],w,h);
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
function loop(now){
 if(!opened)return;
 const cv=$('playCanvas'),g=cv.getContext('2d'),L=root.__lvl,s=runtime.s;
 const dt=clamp((now-last)/1000||0,0,.25);last=Math.max(last,now);
 const steps=Math.max(1,Math.ceil(dt*60));for(let i=0;i<steps;i++)runtime.step(dt/steps,keys);
 const ts=cv.width/16,zoom=ts/L.K.T;if(runtime.bay&&!runtime.farol){
  // Anticipate the apex so the hero's head clears high jumps on the upper route.
  const lead=clamp(-s.vy*.19,0,1.35);
  const sky=clamp(s.y-lead-2.6,-2.15,0);
  camY+=(sky-camY)*Math.min(1,dt*(sky<camY?14:4));
 }else if(!runtime.farol||s.ground||s.y-camY<2.65||s.y-camY>6.5)camY+=(clamp(s.y-5.5,0,Math.max(0,runtime.H-9))-camY)*Math.min(1,dt*6);const vy=camY*L.K.T,target=clamp(s.x-7,0,Math.max(0,runtime.W-16));cam+=(target-cam)*Math.min(1,dt*8);
 const swaps=runtime.gates.map(o=>({obj:o,img:image('gate'+Math.round(runtime.lift.get(o)*4))})).filter(o=>ready(o.img));
 L.playRender(g,cv.width,cv.height,cam*L.K.T,vy,zoom,runtime.bay?[...s.coins,...s.broken,...runtime.enemies.map(e=>e.source)]:s.coins,swaps,s.time);
 if(!runtime.farol)for(const e of runtime.elevators){const x=(e.x-cam)*ts,y=e.y*ts-vy*zoom,top=e.top*ts-vy*zoom,bottom=e.bottom*ts-vy*zoom;if(x< -ts||x>cv.width+ts)continue;
  g.save();g.lineWidth=ts*.075;g.strokeStyle='#59452e';g.beginPath();g.moveTo(x-ts*.53,top-ts*.22);g.lineTo(x-ts*.53,bottom+ts*.35);g.moveTo(x+ts*.53,top-ts*.22);g.lineTo(x+ts*.53,bottom+ts*.35);g.stroke();
  g.lineWidth=ts*.026;g.strokeStyle='#cab385';g.beginPath();g.moveTo(x-ts*.48,top-ts*.22);g.lineTo(x-ts*.48,y+ts*.25);g.moveTo(x+ts*.58,top-ts*.22);g.lineTo(x+ts*.58,y+ts*.25);g.stroke();
  const im=image('lift');if(ready(im))g.drawImage(im,x-e.width*ts/2,y,e.width*ts,ts*.59);else{g.fillStyle='#ac7946';g.fillRect(x-e.width*ts/2,y,e.width*ts,ts*.24)}
  g.restore();
 }

 for(const e of runtime.enemies)if(!e.dead){const im=image('crab'+Math.floor(s.time*8)%3),x=(e.x-cam)*ts,y=e.y*ts-vy*zoom;shadow(g,x,y,ts,.36,.47);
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
 drawHero(g,(s.x-cam)*ts,s.y*ts-vy*zoom,ts,s);
 if(now>=hudAt||s.won){hudAt=now+100;const count=id=>[...s.coins].filter(o=>o.id===id).length+'/'+runtime.coin.filter(o=>o.id===id).length;
 if(runtime.bay&&runtime.boxes.length){
  const values=[s.broken.size+'/'+runtime.boxes.length,count('cv_cristal'),count('moeda')];
  for(const [i,el] of [...$('playScore').querySelectorAll('b')].entries())if(el.textContent!==values[i])el.textContent=values[i];
  if(s.won&&!summary)finish();
 }else{
  const score='Moedas: '+count('moeda')+(runtime.bay?' · Joias: '+count('diamante'):' · Comportas: '+s.opened.size+'/'+runtime.gates.length+' · Segredo: '+count('diamante'))+' · Retornos: '+s.deaths;
  if($('playScore').textContent!==score)$('playScore').textContent=score;
 }
 const near=runtime.elevators.find(e=>Math.abs(e.x-s.x)<1.8);
 const byBox=runtime.boxes.some(o=>!s.broken.has(o)&&Math.abs(o.x-s.x)<2.1&&Math.abs(o.y-s.y)<1.2);
 const hint=s.won?'':s.notice>s.time?s.message:byBox?'Pule sobre a caixa ou use E / Quebrar de frente para ela.':
 s.broken.size&&s.broken.size===runtime.boxes.length?'Chegue à saída para receber o diamante.':runtime.farol&&!s.won?(
   s.x>63?'Alterne os saltos entre as galerias até a luz.':
   near?'Espere a plataforma subir antes de saltar.':
   s.x>25&&s.x<29&&s.y<16?'↓ + espaço: desça para explorar a gruta.':
   s.checkpoint?'Ponto de retorno ativado.':'Suba pelas falésias até a lanterna do farol.'
  ):near&&!s.won?(runtime.lift.get(runtime.gates[near.gate])<.95?'Acione a comporta para mover o elevador.':'Suba no elevador para explorar o caminho alto.'):runtime.boxes.length?(s.checkpoint?'Cais ativado. Siga até o farol.':'Quebre todas as caixas marcadas para ganhar o diamante.'):s.message;
 if($('playMessage').textContent!==hint)$('playMessage').textContent=hint;$('playWin').hidden=!s.won;
 $('playProgress').value=s.won?100:100*clamp(runtime.farol?(Math.min(64,s.x)+clamp(12-s.y,0,8))/73:s.x/runtime.W,0,1);$('playProgress').setAttribute('aria-valuetext',Math.round($('playProgress').value)+'% do caminho');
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
function finish(){
 const farol=runtime.farol;
 summary=record(runtime,root.bayRun?loadRecord(farol):{});
 const earned=runtime.s.broken.size===runtime.boxes.length;
 const label=document.createElement('span');
 const missing=runtime.boxes.length-runtime.s.broken.size;
 label.textContent=(summary.complete?'100% · ':farol?'Farol alcançado · ':'Enseada concluída · ')+(earned?'Diamante conquistado!':summary.diamond?'Diamante já obtido':missing===1?'Faltou 1 caixa para o diamante.':'Faltaram '+missing+' caixas para o diamante.');
 if(earned){
  const jewel=new Image();jewel.src='playassets/cv_diamond.webp';jewel.alt='';label.prepend(jewel);
 }
 if(root.bayRun){
  try{localStorage.setItem('cv:goals:v1:'+farol,JSON.stringify(summary))}catch{label.append(' Registro não salvo.')}
  const link=document.createElement('a');link.href=farol?'?jogar=travessia':'?jogar=farol';link.className='btn pri';link.textContent=farol?'Revisitar 1-1':'Seguir para 1-2 →';
  $('playWin').replaceChildren(label,link);
 }else $('playWin').replaceChildren(label);
}
function setup(){
 summary=null;$('playWin').hidden=true;$('playScore').replaceChildren();
 $('sizeControl').hidden=!runtime.bay;
 const action=document.querySelector('[data-play-key="action"]');
 action.hidden=runtime.bay&&!runtime.boxes.length;
 action.textContent=runtime.bay?'Quebrar':'Acionar';
 if(runtime.boxes.length){
  for(const [id,name] of [['box','Caixas'],['crystal','Cristais'],['gold','Moedas']]){
   const span=document.createElement('span'),icon=new Image();
   icon.src='playassets/cv_'+id+'.webp';icon.alt=name;span.title=name;
   span.append(icon,document.createElement('b'));$('playScore').append(span)
  }
 }
}
function close(){if(root.bayRun){location.replace(runtime.farol?'./#farol':'./#travessia');return}opened=false;cancelAnimationFrame(raf);keys={};$('playOverlay').hidden=true;oldFocus?.focus();}
function open(){
 const L=root.__lvl;if(!L?.K||!(L.K.cfg.world==='w3'||L.K.cfg.travessia)){alert('Abra a Travessia da Enseada ou uma fase do Mundo 3.');return}
 const phase=L.enc(L.cur());phase.farol=!!L.K.cfg.farol;runtime=create(phase);
 $('playExit').textContent=root.bayRun?'Biblioteca':'Voltar ao editor';
 document.querySelector('#playOverlay header strong').textContent='Caveaust · '+phase.nome;
 document.querySelector('#playOverlay footer span').textContent='Setas/WASD · Espaço: pular · ↓ + espaço: descer'+(runtime.boxes.length?' · E: quebrar':runtime.bay?'':' · E: acionar')+' · Esc: sair';
 setup();
 $('playWin').textContent=runtime.farol?'Você alcançou a lanterna do farol!':runtime.bay?'Você chegou à Ponta do Farol!':'Parabéns! A vila está conectada.';
 if(root.bayRun&&!runtime.farol&&!runtime.boxes.length){
  const next=document.createElement('a');next.href='?jogar=farol';next.className='btn pri';next.textContent='Seguir para 1-2 →';next.style.marginLeft='12px';$('playWin').append(next)
 }
 $('playWin').hidden=true;hudAt=0;cam=0;camY=clamp(runtime.s.y-5.5,0,runtime.H-9);last=performance.now();keys={};oldFocus=document.activeElement;opened=true;$('playOverlay').hidden=false;$('playExit').focus();raf=requestAnimationFrame(loop);
}
function install(){
 showRecord(false);showRecord(true);
 const picker=$('heroSize');
 try{const v=localStorage.getItem('cv:scale');if(['16','18','20'].includes(v))picker.value=v}catch{}
 heroScale=Number(picker.value)/18;
 picker.onchange=()=>{heroScale=Number(picker.value)/18;try{localStorage.setItem('cv:scale',picker.value)}catch{}picker.blur()};

 for(const n of [...Object.values(root.CaveaustHero).flat().filter(v=>typeof v==='string'),'hero0','hero1','hero2','hero3','hero4','hero5','hero_jump','crab0','crab1','crab2','gate0','gate1','gate2','gate3','gate4','lift'])image(n);
 $('lPlay').onclick=open;$('playExit').onclick=close;$('playReset').onclick=()=>{runtime=create({...root.__lvl.enc(root.__lvl.cur()),farol:!!root.__lvl.K.cfg.farol});setup();cam=0;camY=clamp(runtime.s.y-5.5,0,runtime.H-9);hudAt=0;keys={}};
 for(const b of document.querySelectorAll('[data-play-key]')){const k=b.dataset.playKey;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys[k]=false}}
 addEventListener('keydown',e=>{if(!opened)return;if(e.target===$('heroSize')&&e.code!=='Escape')return;if(e.code==='Escape'){close();e.stopImmediatePropagation();return}if(codes[e.code]){e.preventDefault();e.stopImmediatePropagation();keys[codes[e.code]]=true}},true);
 addEventListener('keyup',e=>{if(opened&&codes[e.code]){e.preventDefault();e.stopImmediatePropagation();keys[codes[e.code]]=false}},true);
 addEventListener('blur',()=>{keys={};last=performance.now()});
 document.addEventListener('visibilitychange',()=>{keys={};last=performance.now()});
}
root.CaveaustPlay.drawHero=drawHero;root.CaveaustPlay.open=open;root.CaveaustPlay.install=install;
})(typeof window==='undefined'?globalThis:window);
