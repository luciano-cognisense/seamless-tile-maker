/* Caveaust: isolated playtest runtime, tile-space coordinates. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tide=root.Mare||(typeof require==='function'?require('./enseada/tide.js'):null);
function create(phase){
 const tiles=phase.camadas, W=phase.cols,H=phase.rows, objects=phase.objetos||[], markers=phase.marcadores||[];
 const at=(l,x,y)=>tiles[l]?.[y]?.[x]||'.',solid=(x,y)=>'#RcQ'.includes(at('frente',x,y)),platform=(x,y)=>'=DU'.includes(at('frente',x,y));
 const mark=t=>markers.find(m=>m.tipo===t),start=mark('inicio')||{c:1,r:8},end=mark('fim')||{c:W-2,r:8},checkpoint=mark('checkpoint');
 const coin=objects.filter(o=>o.id==='moeda'||o.id==='diamante'),gates=objects.filter(o=>o.id==='comporta');
 const farol=phase.farol??objects.some(o=>o.id==='luz_lanterna');
 const bay=farol||objects.some(o=>o.id.startsWith('enseada_'));
 const s={x:start.c+.5,y:start.r+1,vx:0,vy:0,ground:false,face:1,coins:new Set(),opened:new Set(),deaths:0,checkpoint:false,won:false,message:farol?'Siga até a lanterna do farol.':bay?'Salte pelos conveses até a bandeira vermelha.':'Explore a vila e acione as comportas.',time:0,walk:0};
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
 function respawn(){const m=s.checkpoint&&checkpoint?checkpoint:start;s.x=m.c+.5;s.y=m.r+1;s.vx=s.vy=0;s.ground=false;s.onLift=null;s.coyote=s.buffer=s.drop=0;s.climbing=false;s.deaths++;s.invulnerable=1.4;s.message='De volta ao ponto seguro.'}
 function step(dt,keys){
  if(s.won||!(dt>0))return;dt=Math.min(dt,1/30);s.time+=dt;s.invulnerable=Math.max(0,s.invulnerable-dt);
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
  for(const o of coin)if(Math.abs(o.x-s.x)<.58&&Math.abs(o.y-(s.y-.35))<.8)s.coins.add(o);
  if(checkpoint&&!s.checkpoint&&(bay?s.x>=checkpoint.c&&s.x<=checkpoint.c+5&&s.ground:Math.abs(s.x-checkpoint.c-.5)<.8)&&Math.abs(s.y-checkpoint.r-1)<1){s.checkpoint=true;s.message='Checkpoint ativado!'}
  if(keys.action){const gate=gates.find(o=>!s.opened.has(o)&&Math.abs(o.x-s.x)<1.8&&Math.abs(o.y-s.y)<2.6);if(gate){s.opened.add(gate);s.message='Comporta subindo — aguarde a passagem!';}}
  if((!bay||s.ground)&&Math.abs(s.x-end.c-.5)<.85&&Math.abs(s.y-end.r-1)<1){if(s.opened.size===gates.length){s.won=true;s.message='Fase concluída!'}else s.message='Acione todas as comportas antes de chegar ao final.'}
 }
 return {farol,bay,end,s,step,respawn,coin,gates,enemies,lift,elevators,W,H};
}
if(typeof module!=='undefined')module.exports={create};
root.CaveaustPlay={create};
if(!root.document)return;
const $=id=>document.getElementById(id);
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
 for(let n=0;n<8;n++)g.drawImage(im,Math.cos(n*Math.PI/4)*4,Math.sin(n*Math.PI/4)*4);
 g.globalCompositeOperation='source-in';g.fillStyle='#ffe8aa';g.fillRect(0,0,c.width,c.height);
 g.globalCompositeOperation='source-over';g.filter='saturate(1.4) brightness(1.13)';g.drawImage(im,0,0);
 rimFrames.set(im,c);return c;
}
function drawHero(g,x,y,t,s){
 if(s.ground)shadow(g,x,y,t,.32,.53);
 const skin=root.CaveaustHero;
 const im=image(!s.ground?(s.vy>0?skin.fall:skin.jump):s.vx?skin.run[Math.floor(s.walk*skin.framesPerTile)%skin.run.length]:skin.idle);
 if(ready(im)){g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(x,y);g.scale(s.face,1);if(s.invulnerable&&Math.floor(s.time*12)%2)g.globalAlpha=.5;if(runtime.bay){g.shadowColor='#0e233ede';g.shadowBlur=t*.055;g.drawImage(outlined(im),-t*skin.width*skin.feet[0],-t*skin.height*skin.feet[1],t*skin.width,t*skin.height)}
 else g.drawImage(im,-t*.46,-t*.92,t*.92,t*.92);g.restore();return}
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
 const ts=cv.width/16,zoom=ts/L.K.T;if(runtime.bay&&!runtime.farol)camY=0;else if(!runtime.farol||s.ground||s.y-camY<2.65||s.y-camY>6.5)camY+=(clamp(s.y-5.5,0,Math.max(0,runtime.H-9))-camY)*Math.min(1,dt*6);const vy=camY*L.K.T,target=clamp(s.x-7,0,Math.max(0,runtime.W-16));cam+=(target-cam)*Math.min(1,dt*8);
 const swaps=runtime.gates.map(o=>({obj:o,img:image('gate'+Math.round(runtime.lift.get(o)*4))})).filter(o=>ready(o.img));
 L.playRender(g,cv.width,cv.height,cam*L.K.T,vy,zoom,runtime.bay?[...s.coins,...runtime.enemies.map(e=>e.source)]:s.coins,swaps,s.time);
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
 drawHero(g,(s.x-cam)*ts,s.y*ts-vy*zoom,ts,s);
 if(now>=hudAt||s.won){hudAt=now+100;const count=id=>[...s.coins].filter(o=>o.id===id).length+'/'+runtime.coin.filter(o=>o.id===id).length;
 const score='Moedas: '+count('moeda')+(runtime.bay?' · Diamantes: '+count('diamante')+(s.checkpoint?(runtime.farol?' · Ponte ✓':' · Cais ✓'):''):' · Comportas: '+s.opened.size+'/'+runtime.gates.length+' · Segredo: '+count('diamante'))+' · Retornos: '+s.deaths;if($('playScore').textContent!==score)$('playScore').textContent=score;
 const near=runtime.elevators.find(e=>Math.abs(e.x-s.x)<1.8);
 const hint=runtime.farol&&!s.won?(
   s.x>63?'Alterne os saltos entre as galerias até a luz.':
   near?'Espere a plataforma subir antes de saltar.':
   s.x>25&&s.x<29&&s.y<16?'↓ + espaço: desça para explorar a gruta.':
   s.checkpoint?'Ponto de retorno ativado.':'Suba pelas falésias até a lanterna do farol.'
  ):near&&!s.won?(runtime.lift.get(runtime.gates[near.gate])<.95?'Acione a comporta para mover o elevador.':'Suba no elevador para explorar o caminho alto.'):s.message;
 if($('playMessage').textContent!==hint)$('playMessage').textContent=hint;$('playWin').hidden=!s.won;
 $('playProgress').value=s.won?100:100*clamp(runtime.farol?(Math.min(64,s.x)+clamp(12-s.y,0,8))/73:s.x/runtime.W,0,1);$('playProgress').setAttribute('aria-valuetext',Math.round($('playProgress').value)+'% do caminho');
 const time=Math.floor(s.time/60)+':'+String(Math.floor(s.time%60)).padStart(2,'0');if($('playTime').textContent!==time)$('playTime').textContent=time;}
 raf=requestAnimationFrame(loop);
}
function close(){if(root.bayRun){location.replace(runtime.farol?'./#farol':'./#travessia');return}opened=false;cancelAnimationFrame(raf);keys={};$('playOverlay').hidden=true;oldFocus?.focus();}
function open(){
 const L=root.__lvl;if(!L?.K||!(L.K.cfg.world==='w3'||L.K.cfg.travessia)){alert('Abra a Travessia da Enseada ou uma fase do Mundo 3.');return}
 const phase=L.enc(L.cur());phase.farol=!!L.K.cfg.farol;runtime=create(phase);
 $('playExit').textContent=root.bayRun?'Biblioteca':'Voltar ao editor';
 document.querySelector('#playOverlay header strong').textContent='Caveaust · '+phase.nome;
 document.querySelector('#playOverlay footer span').textContent='Setas/WASD · Espaço: pular · ↓ + espaço: descer'+(runtime.bay?'':' · E: acionar')+' · Esc: sair';
 document.querySelector('[data-play-key="action"]').hidden=runtime.bay;
 $('playWin').textContent=runtime.farol?'Você alcançou a lanterna do farol!':runtime.bay?'Você chegou à Ponta do Farol!':'Parabéns! A vila está conectada.';
 if(root.bayRun&&!runtime.farol){
  const next=document.createElement('a');next.href='?jogar=farol';next.className='btn pri';next.textContent='Seguir para 1-2 →';next.style.marginLeft='12px';$('playWin').append(next)
 }
 $('playWin').hidden=true;hudAt=0;cam=0;camY=clamp(runtime.s.y-5.5,0,runtime.H-9);last=performance.now();keys={};oldFocus=document.activeElement;opened=true;$('playOverlay').hidden=false;$('playExit').focus();raf=requestAnimationFrame(loop);
}
function install(){
 for(const n of [root.CaveaustHero.idle,...root.CaveaustHero.run,root.CaveaustHero.jump,root.CaveaustHero.fall,'crab0','crab1','crab2','gate0','gate1','gate2','gate3','gate4','lift'])image(n);
 $('lPlay').onclick=open;$('playExit').onclick=close;$('playReset').onclick=()=>{runtime=create({...root.__lvl.enc(root.__lvl.cur()),farol:!!root.__lvl.K.cfg.farol});cam=0;camY=clamp(runtime.s.y-5.5,0,runtime.H-9);hudAt=0;keys={}};
 for(const b of document.querySelectorAll('[data-play-key]')){const k=b.dataset.playKey;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys[k]=false}}
 addEventListener('keydown',e=>{if(!opened)return;if(e.code==='Escape'){close();e.stopImmediatePropagation();return}if(codes[e.code]){e.preventDefault();e.stopImmediatePropagation();keys[codes[e.code]]=true}},true);
 addEventListener('keyup',e=>{if(opened&&codes[e.code]){e.preventDefault();e.stopImmediatePropagation();keys[codes[e.code]]=false}},true);
 addEventListener('blur',()=>{keys={};last=performance.now()});
 document.addEventListener('visibilitychange',()=>{keys={};last=performance.now()});
}
root.CaveaustPlay.open=open;root.CaveaustPlay.install=install;
})(typeof window==='undefined'?globalThis:window);
