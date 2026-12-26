// Enemy design uses the same bounds as the playtest, including static prefabs.
(function(root){
 'use strict';
 const number=v=>v.toFixed(2).replace('.',',');
 const kind={still:'Parado',guard:'Vigia',patrol:'Patrulha'};
 const B=root.CaveBestiary;
 const enemy=o=>o.id==='enseada_siri'||!!B.kind(o);
 const marker=o=>Math.floor(o.y)-(B.kind(o)?0:1);
 const route=(o,phase,floors)=>B.kind(o)?B.create(o,phase):root.CavePatrol.route(o,floors);
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 const keys=['radius','speed','pause','sense','hearing','depth','warning','cooldown'];
 function install(L,Play,pick){
  const P=root.CavePatrol,$=id=>document.getElementById(id);
  let phase,active=false,choice=0,action='',floors=[],routes=[],draft=null;
  const level=()=>L.cur(),current=()=>routes[choice],tell=t=>$('foeNote').textContent=t;
  const controls=()=>Object.fromEntries(keys.map(k=>[k,+$(k+'Range').value]));
  function cancel(){
   $('foeCancel').hidden=true;action='';
   tell(routes.length?'Selecione um inimigo no mapa ou na lista.':'Escolha a espécie e clique em Inserir.');
   L.redraw();
  }
  function aim(a){
   action=a;$('foeCancel').hidden=false;
   const type=placing();
   tell(a==='test'?'Clique no piso onde o protagonista deve começar.':
    type==='bird'?'Clique no ar para marcar o centro do voo.':
    type==='fish'?'Clique na água. O peixe patrulha junto à superfície.':'Clique em um piso fixo para posicionar o siri.');
   L.redraw();
  }
  function placing(){
   if(action==='test')return null;
   return action==='add'?$('foeType').value:current()?.kind||'crab';
  }
  function summary(e){
   $('foeModeRow').hidden=$('crabTip').hidden=!!e.kind;
   $('attackFields').hidden=!e.kind;$('hearingField').hidden=!!e.kind||e.mode==='still';
   if(e.kind){
    const fish=e.kind==='fish';
    $('foeWalk').hidden=$('senseField').hidden=false;$('pauseField').hidden=true;
    $('depthLabel').textContent=fish?'Altura do salto':'Mergulho';
    for(const k of keys)if(k!=='pause'&&k!=='hearing')$(k+'Out').textContent=number(e[k])+(k==='speed'?' tiles/s':['warning','cooldown'].includes(k)?' s':' tiles');
    $('foeSpan').textContent=e.dead?'Posição inválida · inativo':(fish?'Salto':'Mergulho')+' de '+number(e.reach)+' tiles';
    $('foeHint').textContent=e.dead?(fish?'Mova o peixe para a água.':'Mova a ave para o céu livre.'):
     'Amarelo indica detecção na posição inicial. O arco coral simula um ataque nessa direção. Só há dano durante o ataque.'+
     (e.hi-e.lo<2*e.radius-.001?' Patrulha limitada pelo cenário.':'');
    L.redraw();return;
   }
   const fixed=e.mode==='still',guard=e.mode==='guard';
   $('foeWalk').hidden=fixed;$('senseField').hidden=!guard;$('pauseField').hidden=guard;
   for(const k of keys)if(k in e)$(k+'Out').textContent=number(e[k])+({radius:' tiles',sense:' tiles',hearing:' tiles',speed:' tiles/s',pause:' s'})[k];
   $('foeSpan').textContent=e.dead?'Sem piso · inativo':'Contato de X '+number(e.lo-.48)+' a '+number(e.hi+.48);
   $('foeHint').textContent=e.dead?'Mova o siri para um piso fixo de pelo menos 0,80 tile.':
    (guard?'Amarelo: detecção. O vigia avisa por 0,30 s, persegue e volta ao posto. ':'')+
    'Coral: faixa de risco lateral. '+(e.hearing&&!fixed?'Ciano: audição de impacto no ponto inicial. ':'')+(!fixed&&e.hi-e.lo<2*e.radius-.001?' Trajeto limitado pela borda.':'');
   L.redraw();
  }
  function focus(){
   const e=current();if(e)L.focus(e.home,e.kind?e.y+(e.kind==='fish'?-1:1)*e.reach*.55:e.y-1.4);
  }
  function refresh(center=false){
   draft=null;
   phase={...L.enc(level()),travessia:true,farol:!!L.K.cfg.farol};
   floors=Play.create(phase).surfaces();
   routes=level().obj.filter(enemy).map(o=>route(o,phase,floors));
   choice=clamp(choice,0,Math.max(0,routes.length-1));
   const e=current(),list=$('foeList');
   list.replaceChildren();
   routes.forEach((q,i)=>{
    const option=document.createElement('option');option.value=i;
    option.textContent=(i+1)+' · '+(B.names[q.kind]||'Siri · '+kind[q.mode])+' · X '+number(q.home)+(q.dead?' · inativo':'');
    list.append(option);
   });
   list.value=String(choice);
   for(const id of ['foeList','foeMove','foeDelete','foeFocus'])$(id).disabled=!e;
   const [u,r]=L.historyState();
   $('foeUndo').disabled=!u;$('foeRedo').disabled=!r;
   $('foeFields').hidden=!e;
   if(e){
    if(!e.kind)$('foeMode').value=e.mode;
    $('foeFace').value=String(e.dir);
    for(const k of keys)if(k in e)$(k+'Range').value=e[k];
    summary(e);
    if(center)focus();
   }
   cancel();
  }
  function settings(){
   const e=current();
   return {...e.source,f:+$('foeFace').value<0?1:0,patrol:e.kind?B.config(e.kind,controls()):P.config({...controls(),mode:$('foeMode').value})};
  }
  function apply(){
   const old=current().source,o=settings();
   L.editEnemies(level().obj.map(q=>q===old?o:q));refresh();
  }
  function replace(o,add=false){
   const lv=level(),prev=add?null:current().source;
   const next=add?[...lv.obj,o]:o?lv.obj.map(q=>q===prev?o:q):lv.obj.filter(q=>q!==prev);
   const matches=(m,q)=>m.t==='inimigo'&&m.c===Math.floor(q.x)&&m.r===marker(q);
   const mk=lv.mk.filter(m=>!prev||!matches(m,prev)||next.some(q=>enemy(q)&&matches(m,q)));
   if(o&&!mk.some(m=>matches(m,o)))mk.push({t:'inimigo',c:Math.floor(o.x),r:marker(o)});
   L.editEnemies(next,mk);
   if(add)choice=routes.length;
   refresh();
  }
  function click(p){
   if(!action){
    const i=routes.findIndex(e=>Math.abs(e.source.x-p.x)<.64&&Math.abs(e.y-(e.kind?0:.32)-p.y)<.68);
    if(i>=0){choice=i;refresh()}else tell('Clique em um inimigo ou selecione-o na lista.');
    return;
   }
   const test=action==='test',type=placing();
   if(type==='bird'||type==='fish'){
    const add=action==='add',fish=type==='fish',x=+p.x.toFixed(2);
    const y=fish?B.water(phase,x):+p.y.toFixed(2);
    if(y===null||(fish&&phase.camadas.agua?.[Math.floor(p.y)]?.[Math.floor(x)]!=='~')||!B.clear(phase,x,y,type)){
     tell(fish?'Escolha uma célula de água.':'Escolha uma posição livre acima da água e longe das bordas.');return;
    }
    if(routes.some(e=>(add||e!==current())&&Math.abs(e.home-x)<.82&&Math.abs(e.y-y)<.6)){
     tell('Já existe um inimigo neste ponto.');return;
    }
    const o=add?{id:B.ids[type],z:'frente',f:0,patrol:B.config(type)}:current().source;
    const next={...o,x,y};
    if(B.create(next,phase).dead){tell('Afaste o inimigo da borda da sala.');return}
    replace(next,add);return;
   }
   const point=pick(test?floors:floors.filter(b=>!b.moving&&b.r-b.l>=.8),p,.7);
   if(!point){tell(test?'Escolha a superfície de um piso.':'Use um piso fixo com pelo menos 0,80 tile.');return}
   if(test){
    if(routes.some(e=>!e.dead&&Math.abs(e.home-point.x)<.55&&Math.abs(e.y-point.y)<.8)){tell('Muito perto de um inimigo. Escolha uma saída livre.');return}
    cancel();Play.open({...point,dir:current()?.home<point.x?-1:1});return;
   }
   const floor=floors.find(b=>b.id===point.id),add=action==='add';
   const x=clamp(point.x,floor.l+.4,floor.r-.4);
   if(routes.some(e=>(add||e!==current())&&Math.abs(e.home-x)<.82&&Math.abs(e.y-point.y)<.55)){
    tell('Já existe um inimigo aqui. Escolha outro ponto.');return;
   }
   const base=add?{id:'enseada_siri',z:'frente',f:0,patrol:P.config()}:current().source;
   replace({...base,x:+x.toFixed(4),y:+(point.y+.09).toFixed(4)},add);
  }
  function paint(g,x,y,t){
   g.save();
   g.fillStyle='#07152742';g.fillRect(0,0,g.canvas.width,g.canvas.height);
   if(action&&placing()==='fish'){
    g.fillStyle='#60edd957';g.strokeStyle='#61ffe1';
    for(let c=0;c<phase.cols;c++){
     const row=B.water(phase,c);
     if(row==null)continue;
     const top=y+(row-1.08)*t;
     g.fillRect(x+c*t,top,t,(phase.rows-row+1.08)*t);
     g.fillRect(x+c*t,top,t,3);
    }
   }
   if(action&&(action==='test'||placing()==='crab'))for(const b of floors)if(action==='test'||(!b.moving&&b.r-b.l>=.8)){
    g.fillStyle='#66ffe1';g.fillRect(x+b.l*t,y+b.y*t,(b.r-b.l)*t,3);
   }
   routes.forEach((item,i)=>{
    const sel=i===choice,e=sel&&draft?draft:item;
    const X=a=>x+a*t,Y=y+e.y*t,c=X(e.home);
    if(X(e.hi+9)<0||X(e.lo-9)>g.canvas.width||Y<0||Y>g.canvas.height+2*t)return;
    g.save();g.globalAlpha=sel?1:.66;
    g.lineWidth=sel?2.5:1.5;
    if(!e.dead){
     if(e.kind){
      const sign=e.kind==='bird'?1:-1;
      if(sel){
       const dx=e.sense*t,dy=e.vertical*t;
       g.fillStyle='#ffcd401e';g.strokeStyle='#ffe484';g.setLineDash([6,5]);
       g.fillRect(c-dx,Y-dy,2*dx,2*dy);g.strokeRect(c-dx,Y-dy,2*dx,2*dy);g.setLineDash([]);
       g.fillStyle='#ff77501b';g.fillRect(X(e.lo),Math.min(Y,Y+sign*t*e.reach),(e.hi-e.lo)*t,e.reach*t);
      }
      g.strokeStyle='#7ffff1';g.beginPath();
      g.moveTo(X(e.lo),Y);g.lineTo(X(e.hi),Y);g.stroke();
      for(const z of [e.lo,e.hi]){g.beginPath();g.moveTo(X(z),Y-6);g.lineTo(X(z),Y+6);g.stroke()}
      g.beginPath();
      for(let j=0;j<=40;j++){
       const a=B.arc(e,j/40);g.lineTo(X(a.x),y+a.y*t);
      }
      g.lineWidth=sel?4:2;g.strokeStyle='#ff9078';g.stroke();
      const peak=B.arc(e,.5);
      g.fillStyle='#fff';g.beginPath();g.arc(X(peak.x),y+t*peak.y,4,0,Math.PI*2);g.fill();
     }else{
     if(sel&&e.hearing&&e.mode!=='still'){
      g.strokeStyle='#60e7ec';g.setLineDash([4,5]);g.beginPath();g.arc(c,Y,e.hearing*t,0,Math.PI*2);g.stroke();g.setLineDash([]);
     }
     if(e.mode==='guard'){
      g.fillStyle='#ffce4624';g.strokeStyle='#ffe278';g.setLineDash([7,5]);
      g.fillRect(c-e.sense*t,Y-t,e.sense*2*t,t*2);g.strokeRect(c-e.sense*t,Y-t,e.sense*2*t,t*2);g.setLineDash([]);
     }
     g.fillStyle='#ff503b36';g.strokeStyle='#ff8d75';
     const rect=[X(e.lo-.48),Y-.55*t,(e.hi-e.lo+.96)*t,.55*t];
     g.fillRect(...rect);g.strokeRect(...rect);
     g.strokeStyle='#ffe5ce';g.beginPath();
     for(const z of [e.lo,e.hi]){g.moveTo(X(z),Y+.06*t);g.lineTo(X(z),Y+.18*t)}
     g.moveTo(X(e.lo),Y+.12*t);g.lineTo(X(e.hi),Y+.12*t);g.stroke();
     }
    }
    const size=sel?13:10,cy=Y-Math.max(24,1.05*t);
    g.beginPath();g.arc(c,cy,size,0,Math.PI*2);g.fillStyle=sel?'#ff997f':'#122034';g.fill();
    g.strokeStyle=sel?'#192233':'#ffb69b';g.stroke();
    g.fillStyle=sel?'#172031':'#fff';g.font='bold 12px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(e.dead?'!':String(i+1),c,cy);
    g.restore();
   });
   g.restore();
  }
  function toggle(on){
   active=on;
   $('jumpFields').hidden=$('jumpLegend').hidden=$('jumpBar').hidden=on;
   $('foeBar').hidden=$('patrolPanel').hidden=!on;
   $('showJumps').setAttribute('aria-pressed',!on);$('showPatrol').setAttribute('aria-pressed',on);
   if(on){choice=0;refresh(true)}
   else {action='';routes=[];draft=null}
  }
  $('foeType').onchange=cancel;
  $('foeList').onchange=()=>{choice=+$('foeList').value;refresh(true)};
  $('foeMode').onchange=$('foeFace').onchange=apply;
  for(const k of keys){
   const input=$(k+'Range');
   input.oninput=()=>{draft=route(settings(),phase,floors);summary(draft)};
   input.onchange=apply;
  }
  $('foeFocus').onclick=focus;$('foeCancel').onclick=cancel;
  $('foeAdd').onclick=()=>aim('add');$('foeMove').onclick=()=>aim('move');
  $('foeDelete').onclick=()=>replace(null);$('foeTest').onclick=()=>aim('test');
  $('foeUndo').onclick=()=>{L.doUndo();refresh()};
  $('foeRedo').onclick=()=>{L.doRedo();refresh()};
  return {toggle,click,paint,get active(){return active},escape(){if(!action)return false;cancel();return true}};
 }
 root.CaveEnemies={install};
})(typeof window==='undefined'?globalThis:window);
