// Enemy design uses the same bounds as the playtest, including static prefabs.
(function(root){
 'use strict';
 const number=v=>v.toFixed(2).replace('.',',');
 const kind={still:'Parado',guard:'Vigia',patrol:'Patrulha'};
 const isCrab=o=>o.id==='enseada_siri';
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 const keys=['radius','speed','pause','sense'];
 function install(L,Play,pick){
  const P=root.CavePatrol,$=id=>document.getElementById(id);
  let active=false,choice=0,action='',floors=[],routes=[],draft=null;
  const level=()=>L.cur(),current=()=>routes[choice],tell=t=>$('foeNote').textContent=t;
  const controls=()=>Object.fromEntries(keys.map(k=>[k,+$(k+'Range').value]));
  function cancel(){
   $('foeCancel').hidden=true;action='';
   tell(routes.length?'Selecione um siri no mapa ou na lista.':'Insira um siri em um piso fixo.');
   L.redraw();
  }
  function aim(a){
   action=a;$('foeCancel').hidden=false;
   tell(a==='test'?'Clique no piso onde o protagonista deve começar.':'Clique em um piso fixo para posicionar o siri.');
   L.redraw();
  }
  function summary(e){
   const fixed=e.mode==='still',guard=e.mode==='guard';
   $('foeWalk').hidden=fixed;$('senseField').hidden=!guard;$('pauseField').hidden=guard;
   for(const k of keys)$(k+'Out').textContent=number(e[k])+({radius:' tiles',sense:' tiles',speed:' tiles/s',pause:' s'})[k];
   $('foeSpan').textContent=e.dead?'Sem piso · inativo':'Contato de X '+number(e.lo-.48)+' a '+number(e.hi+.48);
   $('foeHint').textContent=e.dead?'Mova o siri para um piso fixo de pelo menos 0,80 tile.':
    (guard?'Amarelo: detecção. O vigia avisa por 0,30 s, persegue e volta ao posto. ':'')+
    'Coral: faixa de risco lateral.'+(!fixed&&e.hi-e.lo<2*e.radius-.001?' Trajeto limitado pela borda.':'');
   L.redraw();
  }
  function focus(){
   const e=current();if(e)L.focus(e.home,e.y-1.4);
  }
  function refresh(center=false){
   draft=null;
   const phase={...L.enc(level()),travessia:true,farol:!!L.K.cfg.farol};
   floors=Play.create(phase).surfaces();
   routes=level().obj.filter(isCrab).map(o=>P.route(o,floors));
   choice=clamp(choice,0,Math.max(0,routes.length-1));
   const e=current(),list=$('foeList');
   list.replaceChildren();
   routes.forEach((q,i)=>{
    const option=document.createElement('option');option.value=i;
    option.textContent=(i+1)+' · '+kind[q.mode]+' · X '+number(q.home)+(q.dead?' · sem piso':'');
    list.append(option);
   });
   list.value=String(choice);
   for(const id of ['foeList','foeMove','foeDelete','foeFocus'])$(id).disabled=!e;
   const [u,r]=L.historyState();
   $('foeUndo').disabled=!u;$('foeRedo').disabled=!r;
   $('foeFields').hidden=!e;
   if(e){
    $('foeMode').value=e.mode;$('foeFace').value=String(e.dir);
    for(const k of keys)$(k+'Range').value=e[k];
    summary(e);
    if(center)focus();
   }
   cancel();
  }
  function settings(){
   const e=current();
   return {...e.source,f:+$('foeFace').value<0?1:0,patrol:{...controls(),mode:$('foeMode').value}};
  }
  function apply(){
   const old=current().source,o=settings();
   L.editSiris(level().obj.map(q=>q===old?o:q));refresh();
  }
  function replace(o,add=false){
   const lv=level(),prev=add?null:current().source;
   const next=add?[...lv.obj,o]:o?lv.obj.map(q=>q===prev?o:q):lv.obj.filter(q=>q!==prev);
   const matches=(m,q)=>m.t==='inimigo'&&m.c===Math.floor(q.x)&&m.r===Math.floor(q.y)-1;
   const mk=lv.mk.filter(m=>!prev||!matches(m,prev)||next.some(q=>isCrab(q)&&matches(m,q)));
   if(o&&!mk.some(m=>matches(m,o)))mk.push({t:'inimigo',c:Math.floor(o.x),r:Math.floor(o.y)-1});
   L.editSiris(next,mk);
   if(add)choice=routes.length;
   refresh();
  }
  function click(p){
   if(!action){
    const i=routes.findIndex(e=>Math.abs(e.source.x-p.x)<.64&&Math.abs(e.y-.32-p.y)<.68);
    if(i>=0){choice=i;refresh()}else tell('Clique no corpo do siri ou selecione-o na lista.');
    return;
   }
   const test=action==='test';
   const point=pick(test?floors:floors.filter(b=>!b.moving&&b.r-b.l>=.8),p,.7);
   if(!point){tell(test?'Escolha a superfície de um piso.':'Use um piso fixo com pelo menos 0,80 tile.');return}
   if(test){
    if(routes.some(e=>!e.dead&&Math.abs(e.home-point.x)<.55&&Math.abs(e.y-point.y)<.8)){tell('Muito perto do siri. Escolha uma saída livre.');return}
    cancel();Play.open({...point,dir:current()?.home<point.x?-1:1});return;
   }
   const floor=floors.find(b=>b.id===point.id),add=action==='add';
   const x=clamp(point.x,floor.l+.4,floor.r-.4);
   if(routes.some(e=>(add||e!==current())&&Math.abs(e.home-x)<.82&&Math.abs(e.y-point.y)<.55)){
    tell('Já existe um siri aqui. Escolha outro ponto.');return;
   }
   const base=add?{id:'enseada_siri',z:'frente',f:0,patrol:P.config()}:current().source;
   replace({...base,x:+x.toFixed(4),y:+(point.y+.09).toFixed(4)},add);
  }
  function paint(g,x,y,t){
   g.save();
   g.fillStyle='#07152742';g.fillRect(0,0,g.canvas.width,g.canvas.height);
   if(action)for(const b of floors)if(action==='test'||(!b.moving&&b.r-b.l>=.8)){
    g.fillStyle='#66ffe1';g.fillRect(x+b.l*t,y+b.y*t,(b.r-b.l)*t,3);
   }
   routes.forEach((item,i)=>{
    const sel=i===choice,e=sel&&draft?draft:item;
    const X=a=>x+a*t,Y=y+e.y*t,c=X(e.home);
    if(X(e.hi+9)<0||X(e.lo-9)>g.canvas.width||Y<0||Y>g.canvas.height+2*t)return;
    g.save();g.globalAlpha=sel?1:.66;
    g.lineWidth=sel?2.5:1.5;
    if(!e.dead){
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
  $('foeList').onchange=()=>{choice=+$('foeList').value;refresh(true)};
  $('foeMode').onchange=$('foeFace').onchange=apply;
  for(const k of keys){
   const input=$(k+'Range');
   input.oninput=()=>{draft=P.route(settings(),floors);summary(draft)};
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
