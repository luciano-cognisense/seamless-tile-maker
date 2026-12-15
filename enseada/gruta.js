// Shared by project I/O, the inspector, and the playtest. Coordinates are in tiles.
(function(root){
'use strict';
const points=['entrada','destino','saida','retorno'];
const names=['Entrada','Chegada','Saída','Retorno'];
const pickRequired=g=>g.requires.tools.includes('pickaxe');
function read(g){
 if(!g||!points.every(k=>Number.isFinite(g[k]?.x)&&Number.isFinite(g[k]?.y)))return null;
 const tools=g.requires===undefined?['pickaxe']:g.requires?.tools;
 if(!Array.isArray(tools)||tools.some(t=>t!=='pickaxe'))return null;
 // Old prototypes put the landing 2.5 tiles into the annex. Freeze that
 // boundary on import so moving the landing never moves the barrier.
 const seam=g.seam??g.destino.x-2.5;
 if(!Number.isFinite(seam))return null;
 const data={seam,requires:{tools:[...tools]}};
 for(const k of points)data[k]={x:g[k].x,y:g[k].y};
 return data;
}
function floor(p,x,y){
 return y>=1&&y<p.rows&&x>=.24&&x<=p.cols-.24&&Number.isInteger(y)&&
  '#RcQ=DU'.includes(p.camadas.frente[y]?.[Math.floor(x)]||'.')&&
  !'#RcQ'.includes(p.camadas.frente[y-1]?.[Math.floor(x)]||'.');
}
function blocked(p,x,y){
 return p.objetos?.some(o=>{
  const h=o.hit;
  return h?.kind==='solid'&&Math.abs(x-o.x-(o.f?-h.x:h.x))<h.w/2+.23&&Math.abs(y-.39-o.y-h.y)<h.h/2+.39;
 });
}
function error(p,g){
 if(!g||g.seam<2||g.seam>p.cols-2)return 'Verifique o limite da gruta.';
 if(p.marcadores?.some(m=>['inicio','checkpoint','fim'].includes(m.tipo)&&m.c+.5>=g.seam))return 'Mantenha início, checkpoint e fim fora da gruta.';
 for(const [i,k] of points.entries()){
  const {x,y}=g[k],inside=i===1||i===2;
  if(inside?x<g.seam+.24:x>g.seam-.24)return names[i]+(inside?' deve ficar na gruta.':' deve ficar na fase principal.');
  if(!floor(p,x,y))return names[i]+' precisa de um piso fixo.';
  if(k!=='entrada'&&blocked(p,x,y))return names[i]+' sem espaço livre para o personagem.';
 }
 return '';
}
function append(p,a){
 if(p.gruta||p.cols>240||p.rows<8||!floor(p,a.x,a.y)||blocked(p,a.x,a.y))return null;
 const c=p.cols,y=p.rows-4;
 const camadas={};
 for(const [layer,rows] of Object.entries(p.camadas)){
  camadas[layer]=rows.map((row,i)=>{
   let tail='................';
   if(layer==='frente'){
    if(i===y)tail='################';
    if(i===y-2)tail='....====........';
    if(i===y-3)tail='..........====..';
   }
   if(layer==='fundo'&&(i<y-4||i>y))tail='RRRRRRRRRRRRRRRR';
   return row+tail;
  });
 }
 return {...p,camadas,cols:c+16,
  gruta:{seam:c,entrada:{...a},retorno:{...a},destino:{x:c+2.5,y},saida:{x:c+14,y},requires:{tools:['pickaxe']}},
  setores:[...(p.setores||[]),{nome:'Gruta das Marés',x:c+8,y:y-1.5}],
  marcadores:[...p.marcadores,{tipo:'segredo',c:c+12,r:y-4}],
  objetos:[...p.objetos,...[['cv_cristal',12,3.6],['moeda',5,2.5],['moeda',7,2.5]].map(([id,x,h])=>({id,x:c+x,y:+(y-h).toFixed(3),z:'frente',f:0}))]};
}
function practice(p,inventory){
 const g=read(p.gruta);
 if(error(p,g))return null;
 const a=g.entrada;
 for(const d of [0,-.75,.75,-1.12,1.12]){
  const x=a.x+d;
  if(floor(p,x,a.y)&&x<g.seam-.24&&!blocked(p,x,a.y))return {x,y:a.y,grotto:true,inventory,dir:d>0?-1:1};
 }
 return null;
}
function install(L,Play,pick){
 const $=id=>document.getElementById(id);
 let active=false,action='',p,g,floors;
 const note=t=>$('caveNote').textContent=t;
 function focus(k){
  const a=g[k];L.focus(a.x,a.y-1.6);
 }
 function cancel(){
  action='';$('caveCancel').hidden=true;
  note(g?'Escolha um ponto para centralizar ou mover.':'A gruta será anexada à direita da fase.');
  L.redraw();
 }
 function refresh(){
  p=L.enc(L.cur());g=p.gruta;
  floors=Play.create(p).surfaces().filter(b=>b.id.startsWith('t'));
  $('caveNew').hidden=!!g;$('caveFields').hidden=!g;
  $('caveAdd').disabled=p.cols>240;
  $('caveNewText').textContent=p.cols>240?'Reserve 16 colunas. A fase pode ter até 240 antes da adição.':'Adicione uma sala com duas plataformas, moedas e um cristal. A fase ganha 16 colunas.';
  const [u,r]=L.historyState();
  $('caveUndo').disabled=!u;$('caveRedo').disabled=!r;
  cancel();
  if(!g)return;
  $('caveKey').value=pickRequired(g)?'pickaxe':'free';
  for(const [i,k] of points.entries()){
   const a=g[k];
   $('cavePt'+i).textContent=(i+1)+' · '+names[i]+'  ('+Number(a.x.toFixed(2))+', '+a.y+')';
  }
  const reason=error(p,g)||(!practice(p,0)?'Libere espaço em frente à entrada.':'');
  $('caveBare').disabled=$('cavePick').disabled=!!reason;
  $('caveStatus').textContent=reason||'4 pontos válidos · teste sem salvar progresso';
  $('caveStatus').classList.toggle('bad',!!reason);
  if(reason)note(reason);
 }
 function aim(k){
  action=k;$('caveCancel').hidden=false;
  const inside=['destino','saida'].includes(k);
  note('Clique no piso destacado '+(inside?'da gruta.':'da fase principal.'));
  L.redraw();
 }
 function click(pos){
  if(!action)return;
  const q=pick(floors,pos,.7);
  if(!q){note('Escolha um piso fixo destacado.');return}
  const a={x:+q.x.toFixed(2),y:q.y};
  if(action==='add'){
   const next=append(p,a);
   if(!next){note('Selecione um piso livre, longe da borda e de objetos sólidos.');return}
   L.editCave(next);refresh();focus('destino');return;
  }
  const next={...g,[action]:a};
  const why=error(p,next);
  if(why){note(why);return}
  L.editCave({...p,gruta:next});refresh();
 }
 function paint(ctx,x,y,t){
  ctx.save();
  ctx.fillStyle='#05122566';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
  if(action){
   const inside=['destino','saida'].includes(action),cut=g?.seam??p.cols;
   ctx.fillStyle='#63ffe0';
   for(const b of floors){
    const l=inside?Math.max(b.l,cut):b.l,r=inside?b.r:Math.min(b.r,cut);
    if(r>l)ctx.fillRect(x+l*t,y+b.y*t,(r-l)*t,4);
   }
  }
  if(g){
   const edge=x+t*g.seam;
   ctx.fillStyle='#10405955';ctx.fillRect(edge,0,t*(p.cols-g.seam),ctx.canvas.height);
   ctx.strokeStyle='#a6e0ed';ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(edge,0);ctx.lineTo(edge,ctx.canvas.height);ctx.stroke();ctx.setLineDash([]);
   ctx.font='bold 12px system-ui';ctx.textBaseline='middle';ctx.textAlign='center';
   points.forEach((k,i)=>{
    const a=g[k],cx=x+a.x*t,cy=y+a.y*t,color=i<2?'#70f2d5':'#ffd07e';
    const text=(i+1)+' · '+names[i],w=ctx.measureText(text).width+18;
    const tx=Math.min(ctx.canvas.width-w/2-3,Math.max(w/2+3,cx));
    const ty=cy-Math.max(25,1.1*t)-(i>=2?32:0);
    if(cx<0||cx>ctx.canvas.width)return;
    ctx.lineWidth=2;ctx.strokeStyle=ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(cx,cy,5,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(tx,ty);ctx.stroke();
    ctx.beginPath();ctx.roundRect(tx-w/2,ty-12,w,24,6);ctx.fillStyle='#091523';ctx.fill();ctx.stroke();
    ctx.fillStyle=color;ctx.fillText(text,tx,ty);
   });
  }
  ctx.restore();
 }
 function toggle(on){
  active=on;
  $('jumpFields').hidden=$('jumpLegend').hidden=$('jumpBar').hidden=on;
  $('caveBar').hidden=$('cavePanel').hidden=!on;
  $('showCave').setAttribute('aria-pressed',on);$('showJumps').setAttribute('aria-pressed',!on);
  if(on){refresh();if(g)focus('entrada')}
  else action='';
  L.redraw();
 }
 points.forEach((k,i)=>{
  $('cavePt'+i).onclick=()=>{cancel();focus(k)};
  $('caveMove'+i).onclick=()=>{focus(k);aim(k)};
 });
 $('caveKey').onchange=()=>{
  const tools=$('caveKey').value==='free'?[]:['pickaxe'];
  L.editCave({...p,gruta:{...g,requires:{tools}}});refresh();
 };
 $('caveAdd').onclick=()=>aim('add');
 $('caveCancel').onclick=cancel;
 $('caveUndo').onclick=()=>{L.doUndo();refresh();if(!g)L.fit()};
 $('caveRedo').onclick=()=>{L.doRedo();refresh();if(g)focus('destino')};
 $('cavePick').onclick=()=>Play.open(practice(p,2));
 $('caveBare').onclick=()=>Play.open(practice(p,0));
 return {toggle,click,paint,get active(){return active},escape(){if(!action)return false;cancel();return true}};
}
// Backdrop below the playable layers, in world coordinates.
function backdrop(ctx,g,x,y,t,w,h,images){
 const left=x+g.seam*t;
 if(left>=ctx.canvas.width||left+w-g.seam*t<=0)return;
 ctx.save();
 ctx.beginPath();ctx.rect(left,0,w-g.seam*t,ctx.canvas.height);ctx.clip();
 const light=ctx.createRadialGradient(left+8*t,y+4*t,0,left+8*t,y+4*t,10*t);
 light.addColorStop(0,'#237985');light.addColorStop(.55,'#104056');light.addColorStop(1,'#061326');
 ctx.fillStyle=light;ctx.fillRect(left,0,w,ctx.canvas.height);
 ctx.translate(left,y);ctx.scale(t,t);
 for(let layer=0;layer<3;layer++){
  ctx.fillStyle=['#114557','#102f45','#0a2034'][layer];
  const step=1.6-layer*.36;
  for(let i=0;i*step<w/t-g.seam+1;i++){
   const a=step*i,d=.55+.45*Math.sin(17*i+layer*45);
   const depth=1.4+(.85+layer*.26)*d;
   ctx.beginPath();ctx.moveTo(a,-4);ctx.lineTo(a+step,-4);
   ctx.lineTo(a+step,depth-.4);ctx.lineTo(a+.65*step,depth);ctx.lineTo(a+.4*step,depth+d*(2.2-layer*.67));ctx.lineTo(a,depth-.35);
   ctx.fill();
  }
 }
 // Reuse the coastal rock arch and mineral clusters from the Farol kit.
 const floorY=h/t-4;
 function sprite(id,cx,base,width,height,flip,alpha){
  const item=images.get(id);
  if(!item?.sheet?.width)return;
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx,base);
  if(flip)ctx.scale(-1,1);
  ctx.drawImage(item.sheet,-width/2,-height,width,height);ctx.restore();
 }
 for(let i=0;i*8<w/t-g.seam;i++){
  sprite('luz_gruta',4+8*i,floorY+.08,8.8,6.85,i%2,.82);
  sprite('luz_cristal',.85+i*8,floorY+.04,1.55,1.1,i%2,.92);
  sprite('luz_cristal',7.6+i*8,floorY+.05,.92,.65,!(i%2),.86);
  sprite('luz_pedra',2+i*8,floorY+8.13,4.2,8,false,.75);
  sprite('luz_pedra',6+i*8,floorY+8.13,4.2,8,true,.75);
 }
 for(let i=0;i<70;i++){
  ctx.fillStyle=i%3?'#a2fff969':'#5dece64d';
  ctx.beginPath();ctx.arc((i*7.78)%16,2+Math.sin(i*33)*1.8+2,(i%4+1)*.009,0,7);ctx.fill();
 }
 ctx.restore();
}
function portal(ctx,x,y,t,time){
 ctx.save();ctx.translate(x,y);ctx.scale(t,t);
 const pulse=.5+.5*Math.sin(time*3);
 const light=ctx.createRadialGradient(0,-.6,0,0,-.6,1.15);
 light.addColorStop(0,'rgba(52,247,237,.44)');light.addColorStop(1,'rgba(52,247,237,0)');
 ctx.fillStyle=light;ctx.fillRect(-1.2,-1.8,2.4,2.4);
 ctx.beginPath();ctx.moveTo(-.46,0);ctx.arc(0,-.78,.46,Math.PI,Math.PI*2);ctx.lineTo(.46,0);ctx.closePath();
 ctx.fillStyle='#061f37';ctx.fill();
 ctx.lineWidth=.11;ctx.strokeStyle='#174851';ctx.stroke();
 ctx.lineWidth=.032;ctx.strokeStyle='#89fcef';ctx.stroke();
 ctx.translate(0,-.67+.06*pulse);ctx.rotate(Math.PI/4);
 ctx.fillStyle='#9dfff6';ctx.fillRect(-.11,-.11,.22,.22);
 ctx.restore();
}
const api={backdrop,portal,read,append,error,practice,pickRequired,install};
if(typeof module!=='undefined')module.exports=api;
root.CaveGrotto=api;
})(typeof window==='undefined'?globalThis:window);
