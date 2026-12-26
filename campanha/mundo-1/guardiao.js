// First-world boss. The normal stone target is its core; no new editor schema.
// All coordinates are in tiles; attacks are fixed after their visible warning.
(function(root){
'use strict';
const CORE='guardiao-nucleo',clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function create(objects,s,W,tell){
 const core=objects.find(o=>o.id==='cv_target'&&o.channel===CORE);
 if(!core)return null;
 const b={core,maxHP:3,hp:3,state:'intro',left:2.8,span:2.8,zones:[],floor:core.y+.66,cycle:0,flash:0};
 const enter=(state,time)=>{b.state=state;b.left=b.span=time};
 function warn(){
  const stage=3-b.hp,x=clamp(s.x,1.25,W-1.25);
  b.zones=stage===0?[{x,w:2.1,h:2.55}]:stage===1?[{x,w:2.05,h:2.6},{x:clamp(W-x,1.25,W-1.25),w:2.05,h:2.6}]:[{x:2.5,w:2.6,h:2.7},{x:W/2,w:2.6,h:2.7},{x:W-2.5,w:2.6,h:2.7}];
  // The mirrored pair can overlap, but must never cover the entire arena.
  b.cycle++;enter('warning',[1.45,1.25,1.12][stage]);
 }
 b.reset=()=>{b.hp=3;b.cycle=0;b.zones=[];b.flash=0;enter('intro',2.8)};
 b.hit=o=>{
  if(o!==core)return false;
  if(b.state!=='vulnerable'){if(b.hp>0)tell('Núcleo protegido. Espere a abertura.');return true}
  b.hp--;b.flash=.4;b.zones=[];
  if(!b.hp){enter('defeated',Infinity);s.discoveries.add('m1:guardiao');tell('Guardião vencido! Siga até a bandeira.')}
  else{enter('recover',.82);tell('Núcleo atingido! Prepare-se para o próximo padrão.')}
  return true;
 };
 b.step=dt=>{
  b.flash=Math.max(0,b.flash-dt);
  if(!b.hp)return;
  // Opening the web page is not the start signal. Give the player time to read.
  if(b.state==='intro'&&!s.tools?.has('stone'))return;
  b.left-=dt;if(b.left>1e-7)return;
  if(['intro','recover','vulnerable'].includes(b.state))warn();
  else if(b.state==='warning')enter('attack',1.05);
  else if(b.state==='attack'){b.zones=[];enter('vulnerable',[4.3,3.9,3.45][3-b.hp]);}
 };
 b.contact=()=>b.state==='attack'&&b.zones.some(z=>Math.abs(s.x-z.x)<z.w/2+.23&&s.y>b.floor-z.h&&s.y-.78<b.floor);
 b.hint=()=>b.state==='defeated'?'Guardião vencido! Siga até a bandeira.':b.state==='intro'?'Recolha as pedras. Evite os jatos e acerte o núcleo quando brilhar verde.':b.state==='warning'?'Atenção · saia das zonas laranjas!':b.state==='attack'?'Jatos ativos · fique nas zonas seguras.':b.state==='vulnerable'?'Núcleo aberto! F / Arremessar · mire na luz verde ('+Math.ceil(b.left)+' s).':'Impacto confirmado · prepare-se.';
 return b;
}
function draw(g,b,cam,cy,t,time){
 g.save();g.translate((b.core.x-cam)*t,(b.core.y-cy)*t);g.scale(t,t);
 const live=b.hp>0,open=b.state==='vulnerable',color=open?'#65ffd1':live?'#ffc067':'#718d87',pulse=.5+.5*Math.sin(time*8);
 // Original bronze-and-limestone tidal automaton: large shell, hinged claws,
 // patinated joints, lighthouse crown. Silhouette is behind the player.
 const poly=(pts,fill,stroke='#25373b',w=.065)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();g.lineWidth=w;g.strokeStyle=stroke;g.stroke()};
 const oval=(x,y,rx,ry,fill,stroke='#20383e',w=.055)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=w;g.stroke()};
 const metal=g.createLinearGradient(0,-3.6,1,.5);metal.addColorStop(0,'#fff1bd');metal.addColorStop(.22,'#b68a4b');metal.addColorStop(.53,'#7a6041');metal.addColorStop(.8,'#3f665e');metal.addColorStop(1,'#253b3a');
 const stone=g.createLinearGradient(-1,-4,1,.8);stone.addColorStop(0,'#d5d5b7');stone.addColorStop(.35,'#93a299');stone.addColorStop(.75,'#5e706c');stone.addColorStop(1,'#324a4b');
 oval(0,.68,2.7,.17,'#132f4090','transparent');
 for(const d of [-1,1]){
  g.save();g.scale(d,1);
  for(let j=0;j<3;j++){
   const y=-.65-j*.43,x=1.05+j*.31;
   poly([[x,y],[x+.62,y-.12],[x+1.15,.45],[x+.96,.66],[x+.54,.08],[x-.12,y+.25]],metal);
   oval(x+.52,y+.05,.18,.18,'#658a80');
  }
  const raise=b.state==='warning'?.2:b.state==='attack'?-.1:0;
  g.translate(2.02,-1.7+raise);g.rotate(.16*Math.sin(time*2)*(live?1:0));
  poly([[-.88,.33],[-.46,-.23],[.15,-.42],[.52,.14],[.28,.64],[-.43,.75]],metal);
  oval(.35,.22,.35,.43,stone);
  poly([[.28,-.1],[.67,-.69],[1.2,-.7],[1.06,-.26],[.69,.08],[.42,.39]],metal);
  poly([[.42,.36],[.78,.35],[1.22,.08],[1.12,.69],[.69,.9],[.28,.66]],metal);
  g.restore();
 }
 poly([[-1.7,-.8],[-2,-1.75],[-1.65,-2.9],[-.78,-3.47],[.78,-3.47],[1.65,-2.9],[2,-1.75],[1.7,-.8],[.95,.39],[-.95,.39]],stone);
 poly([[-1.6,-1],[-1.8,-1.9],[-1.4,-2.76],[-.65,-3.16],[.65,-3.16],[1.4,-2.76],[1.8,-1.9],[1.6,-1],[.8,-.15],[-.8,-.15]],metal,'#d6c18b',.035);
 // The crown recalls the coastal lighthouse.
 poly([[-.72,-3.24],[-.54,-3.88],[-.38,-3.88],[-.38,-3.38],[.38,-3.38],[.38,-3.88],[.54,-3.88],[.72,-3.24]],stone);
 oval(0,-2.72,.75,.39,'#263f40');
 for(const x of [-.34,.34]){oval(x,-2.73,.18,.12,live?(b.state==='attack'?'#ff7b51':'#9cf2d8'):'#67847e','#aab6a1',.025)}
 for(const x of [-1.29,-.7,.7,1.29]){oval(x,-1.45,.095,.095,'#e0c994');oval(x,-1.02,.07,.07,'#c8af7b')}
 // Hull segments and a central armoured valve, precisely at the stone hitbox.
 oval(0,-.61,.69,.81,'#21383e','#d9c37c',.08);
 oval(0,0,.46,.46,metal,'#273a3f',.055);
 if(open){g.save();g.shadowBlur=14*pulse;g.shadowColor=color;oval(0,0,.31,.31,color,'#efffe1',.045);g.restore()}
 else {oval(0,0,.31,.31,'#314345','#a99468',.045);poly([[-.24,-.15],[.24,-.15],[.24,.15],[-.24,.15]],'#8f7952')}
 if(b.flash){g.globalAlpha=b.flash/.4*.55;oval(0,0,.5,.5,'#ffffff','transparent');g.globalAlpha=1}
 // Status is visible above the silhouette and mirrored in the accessible HUD.
 g.fillStyle='#152931ec';g.fillRect(-1.34,-4.42,2.68,.32);
 for(let i=0;i<3;i++){g.fillStyle=i<b.hp?'#e9b15d':'#4d6767';g.fillRect(-1.24+i*.84,-4.35,.76,.17)}
 g.restore();
}
function drawAttacks(g,b,cam,cy,t,time){
 if(!['warning','attack'].includes(b.state))return;
 for(const z of b.zones){
  const x=(z.x-cam)*t,y=(b.floor-cy)*t,w=z.w*t,h=z.h*t;
  g.save();g.translate(x,y);
  if(b.state==='warning'){
   g.fillStyle='#ff9f3850';g.fillRect(-w/2,-h,w,h);
   g.strokeStyle='#ffb953';g.lineWidth=t*.05;g.setLineDash([t*.16,t*.1]);g.strokeRect(-w/2,-h,w,h);g.setLineDash([]);
   g.fillStyle='#ffc46c';g.fillRect(-w/2,-t*.09,w,t*.09);g.font='bold '+t*.4+'px system-ui';g.textAlign='center';g.fillText('!',0,-h*.6);
  }else{
   const gr=g.createLinearGradient(0,-h,0,0);gr.addColorStop(0,'#8ce9f0a0');gr.addColorStop(.28,'#d4ffff');gr.addColorStop(1,'#1989bcdd');
   g.fillStyle=gr;g.fillRect(-w/2,-h,w,h);g.strokeStyle='#f1ffff';g.lineWidth=t*.04;
   for(let i=0;i<6;i++){const p=(time*3+i/6)%1;g.beginPath();g.moveTo(-w/2+p*w,-h);g.lineTo(-w/2+p*w+w*.14,0);g.stroke()}
  }
  g.restore();
 }
}
const api={create,draw,drawAttacks,CORE};if(typeof module!=='undefined')module.exports=api;else root.CaveGuardiao=api;
})(globalThis);
