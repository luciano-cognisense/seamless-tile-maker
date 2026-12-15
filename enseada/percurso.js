// A route is a chain of independent, reproducible jump trials. Walking across
// each connecting floor and the complete run are deliberately not inferred.
(function(root){
 'use strict';
 const Play=root.CaveaustPlay||(typeof require==='function'?require('../playtest.js'):null);
 const J=root.CaveJumps||(typeof require==='function'?require('./saltos.js'):null);
 const center=b=>(b.l+b.r)/2;
 const clamp=(n,l,r)=>Math.min(r,Math.max(l,n));
 const anchor=(b,dir,pad)=>({id:b.id,x:dir>0?Math.max(center(b),b.r-pad):Math.min(center(b),b.l+pad),y:b.y});
 const span=(a,b)=>Math.max(0,b.l-a.r,a.l-b.r);
 const label={open:'Amplo',tight:'Atenção',hard:'Exigente',gap:'A verificar'};
 const color={open:'#59efd0',tight:'#ffd16a',hard:'#ff8781',gap:'#d4b6ff'};
 function layout(phase){
  const r=Play.create(phase),seam=r.gruta?.seam??phase.cols;
  const points=phase.marcadores||[],get=tipo=>points.find(m=>m.tipo===tipo);
  const floors=r.surfaces().filter(b=>b.l<seam&&b.r>0&&b.r>b.l);
  function locate(m){
   if(!m)return;
   const p=J.pick(floors,{x:m.c+.5,y:m.r+1},.8);
   return floors.find(b=>b.id===p?.id);
  }
  const start=locate(get('inicio')),end=locate(get('fim'));
  return {floors,start,end,bay:r.bay,seam,
   error:!start?'Marque o início sobre um piso.':!end?'Marque o fim sobre um piso.':null};
 }
 // Retain real landings only. When comparing two ways to reach the same
 // floor prefer full support, then simpler controls and clearance.
 function cost(a){
  return (a.landing.margin<.2?6:0)+(a.delay ? .45 : 0)+(a.stomps ? .5 : 0)+
   Math.max(0,.68-a.landing.margin)+a.wait/600;
 }
 function* probe(phase,plan,b,dir,stats,retry=false){
  const links=new Map();
  const high=plan.floors.some(t=>t!==b&&t.y<b.y&&span(b,t)<1.5);
  const pads=retry?[.45,.6,1.6]:high?[.6,1.6,Infinity]:[.6,1.6];
  const seen=new Set();
  for(const pad of pads){
   const from=anchor(b,dir,pad);
   if(seen.has(from.x))continue;
   seen.add(from.x);
   for(const delay of plan.bay?[0,28,42]:[0]){
    const holds=delay?[18,36,56,120]:[16,31,120];
    if(high)holds.push(0);
    const waits=retry?[0,45,120,180]:b.lift?[0,90,165]:[0];
    for(const wait of waits)for(const hold of holds){
     const a=J.trial(phase,from,{dir,delay,hold},wait);
     stats.trials++;yield stats;
     const outcome=J.outcome(a,b.id);
     if(outcome!=='safe'&&outcome!=='edge')continue;
     const to=plan.floors.find(t=>t.id===a.landing.id);
     if(!to)continue;
     const old=links.get(to.id);
     if(!old||cost(a)<cost(old.a))links.set(to.id,{b,to,from,a});
    }
   }
  }
  return [...links.values()];
 }
 // Shortest path with a large penalty for untested links. These links are
 // kept visibly separate so a missing crossing never hides the rest of a map.
 function route(plan,graph){
  const {start,end,floors}=plan;
  const dist=new Map([[start,0]]),prev=new Map(),todo=new Set(floors);
  const penalty=(floors.length+1)*12;
  while(todo.size){
   let b;
   for(const f of todo)if(!b||(dist.get(f)??Infinity)<(dist.get(b)??Infinity))b=f;
   if(b===end)break;
   todo.delete(b);
   const links=graph.get(b)||[];
   for(const to of todo){
    const link=links.find(e=>e.to===to);
    const gap=span(b,to),rise=Math.abs(b.y-to.y);
    const distance=dist.get(b)+(link?1+cost(link.a):penalty*(1+gap/5+rise/5)+Math.abs(center(b)-center(to)));
    if(distance>=(dist.get(to)??Infinity))continue;
    dist.set(to,distance);
    prev.set(to,link||{b,to,from:anchor(b,Math.sign(center(to)-center(b))||1,.6),grade:'gap'});
   }
  }
  const chain=[];
  for(let f=end;f!==start;){const e=prev.get(f);chain.unshift(e);f=e.b}
  return chain;
 }
 function measure(e,rows){
  const group=state=>rows.filter(a=>J.outcome(a,e.b.id,e.to.id)===state);
  const safe=group('safe'),edge=group('edge'),hits=group('enemy');
  const best=safe.length?safe:edge;
  if(best.length)e.a=best.sort((a,b)=>cost(a)-cost(b))[0];
  e.good=safe.length;e.edge=edge.length;e.hits=hits.length;e.total=rows.length;
  e.threats=[...new Set(hits.map(a=>a.impact?.kind).filter(Boolean))];
  e.grade=e.good<4?'hard':e.good<10||e.a.delay||e.a.stomps?'tight':'open';
 }
 function* analyze(phase){
  const plan=layout(phase),stats={trials:0,progress:0},graph=new Map();
  if(plan.error||plan.start===plan.end)return {...plan,edges:[],trials:0};
  const {floors,start,end}=plan;
  const dir=center(end)>=center(start)?1:-1;
  for(const [index,b] of floors.entries()){
   stats.progress=Math.floor(index*72/floors.length);
   if(b===end)continue;
   const directions=[dir];
   if(floors.some(t=>t!==b&&t.y<b.y&&span(t,b)<5&&(center(t)-center(b))*dir<1))directions.push(-dir);
   const links=[];
   for(const side of directions){
    links.push(...(yield* probe(phase,plan,b,side,stats)));
   }
   graph.set(b,links.sort((a,b)=>cost(a.a)-cost(b.a)));
  }
  // Revisit missing links at other points in the enemy or lift cycle.
  // Keep retries local so a gap does not restart a whole-stage search.
  let edges=route(plan,graph);
  const gaps=edges.filter(e=>(!e.a||e.a.landing.margin<.2)&&span(e.b,e.to)<10);
  for(const e of gaps){
   const side=center(e.to)>=center(e.b)?1:-1;
   const links=graph.get(e.b);
   links.push(...(yield* probe(phase,plan,e.b,side,stats,true)));
   links.sort((a,b)=>cost(a.a)-cost(b.a));
  }
  if(gaps.length)edges=route(plan,graph);
  for(const [index,e] of edges.entries()){
   stats.progress=72+Math.floor(index*28/edges.length);
   if(!e.a)continue;
   const rows=[];
   for(let wait=0;wait<=J.horizon;wait+=15){
    rows.push(J.trial(phase,e.from,e.a,wait));stats.trials++;yield stats;
   }
   measure(e,rows);
  }
  return {...plan,edges,trials:stats.trials};
 }
 function install(L,openTrial){
  const $=id=>document.getElementById(id),cv=$('lCanvas'),n=x=>x.toFixed(2).replace('.',',');
  let active=false,phase=null,map=null,index=0,token=0;
  const agent=root.CaveAgent.install(L,choose);
  $('agentStart').onclick=()=>agent.open(phase,map);
  const sector=e=>{
   const list=(phase.setores||[]).filter(s=>s.x<map.seam);
   return list.sort((a,b)=>Math.abs(a.x-e.from.x)-Math.abs(b.x-e.from.x))[0]?.nome||'X '+n(e.from.x);
  };
  const critical=e=>e.grade==='hard'||e.grade==='gap';
  function visible(el){
   const box=el.parentElement;
   if(el.offsetTop-box.offsetTop<box.scrollTop||el.offsetTop-box.offsetTop+el.offsetHeight>box.scrollTop+box.clientHeight)
    box.scrollTop=el.offsetTop-box.offsetTop-box.clientHeight/2+el.offsetHeight/2;
   if(el.offsetLeft-box.offsetLeft<box.scrollLeft||el.offsetLeft-box.offsetLeft+el.offsetWidth>box.scrollLeft+box.clientWidth)
    box.scrollLeft=el.offsetLeft-box.offsetLeft-box.clientWidth/2+el.offsetWidth/2;
  }
  function choose(i){
   if(!map?.edges.length)return;
   index=clamp(i,0,map.edges.length-1);
   const e=map.edges[index],a=e.a;
   $('routeFit').textContent='Ver fase';
   for(const id of ['routeList','routeStrip']){
    const list=$(id);
    [...list.children].forEach((button,j)=>button.setAttribute('aria-pressed',index===j));
    visible(list.children[index]);
   }
   $('routePosition').textContent=(index+1)+' / '+map.edges.length;
   $('routePrev').disabled=index===0;
   $('routeForward').disabled=index+1===map.edges.length;
   $('routeNext').disabled=!map.edges.some((t,j)=>index!==j&&critical(t));
   $('routeDetail').style.setProperty('--c',color[e.grade]);
   $('routeTitle').textContent='Trecho '+(index+1)+(a?(a.delay?' · Duplo':' · Simples'):'');
   $('routeGrade').textContent=label[e.grade];
   $('routePlace').textContent=sector(e)+' · X '+n(e.from.x)+' → '+n(a?.end.x??center(e.to));
   $('routeStats').textContent=a?e.good+' de '+e.total+' partidas seguras':'Sem conexão confirmada';
   const cause=[];
   if(a){
    if(e.hits)cause.push(e.threats.join(' e ')+' · '+e.hits+(e.hits===1?' golpe':' golpes'));
    if(e.edge)cause.push(e.edge+(e.edge===1?' pouso na borda':' pousos na borda'));
    if(e.b.moving||e.to.moving)cause.push((e.b.lift||e.to.lift)?'Elevador em movimento':'Barco em movimento');
    if(a.stomps)cause.push('Pisão na tentativa exibida');
    cause.push('Margem de '+n(a.landing.margin)+' tile');
   }else cause.push('Tente outra saída ou ajuste a distância entre os pisos');
   $('routeHint').textContent=cause.join('. ')+'.';
   $('routeInspect').textContent=a?'Analisar janelas':'Investigar salto';
   const arrival=a?.end||{x:center(e.to),y:e.to.y};
   const high=Math.min(a?.apex.y??e.b.y,e.to.y),low=Math.max(e.b.y,arrival.y,e.to.y);
   const w=Math.max(12,Math.abs(arrival.x-e.from.x)+5),h=Math.max(8,low-high+4);
   const t=Math.min(cv.width/w,cv.height/h,1.5*L.K.T);
   if(t>0){
    L.view.z=t/L.K.T;
    L.view.x=((arrival.x+e.from.x)/2-cv.width/(2*t))*L.K.T;
    L.view.y=((low+high)/2-.45-cv.height/(2*t))*L.K.T;
   }
   L.redraw();
  }
  function show(){
   $('agentStart').hidden=!!map.error;
   const {edges,error}=map,missing=edges.filter(e=>!e.a).length;
   $('routeTotal').textContent=edges.length?edges.length+' trechos':'';
   $('routeSummary').textContent=error||(!edges.length?'Início e fim no mesmo piso. Avalie o caminho a pé.':
    (missing?missing+(missing===1?' ligação a verificar.':' ligações a verificar.'):'Rota candidata do início ao fim.')+' Saltos testados separadamente.');
   if(!edges.length)return;
   $('routeResults').hidden=$('routeBar').hidden=false;
   $('routeLegend').replaceChildren();
   for(const k of Object.keys(color)){
    const span=document.createElement('span');
    span.textContent=label[k]+' · '+edges.filter(e=>e.grade===k).length;
    span.style.setProperty('--c',color[k]);$('routeLegend').append(span);
   }
   for(const id of ['routeList','routeStrip']){
    const list=$(id);list.replaceChildren();
    edges.forEach((e,i)=>{
     const b=document.createElement('button'),no=String(i+1).padStart(2,'0');
     b.type='button';b.style.setProperty('--c',color[e.grade]);b.onclick=()=>choose(i);
     b.title=no+' · '+sector(e)+' · '+label[e.grade];b.setAttribute('aria-label',b.title);
     if(id==='routeList'){
      for(const [tag,text] of [['b',no],['span',sector(e)],['small',e.a?e.good+'/'+e.total:'?']]){
       const el=document.createElement(tag);el.textContent=text;b.append(el);
      }
     }else b.textContent=no;
     list.append(b);
    });
   }
   choose(index);
  }
  function toggle(on,p){
   if(active===on)return;
   if(!on)agent.close();
   active=on;const current=++token;
   $('showRoute').setAttribute('aria-pressed',on);$('showJumps').setAttribute('aria-pressed',!on);
   $('jumpFields').hidden=$('jumpLegend').hidden=$('jumpBar').hidden=on;
   $('routePanel').hidden=!on;$('routeBar').hidden=true;
   if(!on){L.redraw();return}
   $('sideLvl').parentElement.scrollTop=0;
   if(phase===p&&map){show();return}
   phase=p;map=null;$('agentStart').hidden=true;
   L.fit();
   $('routeResults').hidden=true;$('routeTotal').textContent='';
   $('routeSummary').textContent='Procurando conexões entre os pisos…';
   const run=analyze(phase);
   function batch(){
    if(current!==token)return;
    const start=performance.now();let result;
    do{result=run.next()}while(!result.done&&performance.now()-start<10);
    if(!result.done){
     $('routeSummary').textContent='Simulando saltos · '+result.value.progress+'%';
     setTimeout(batch,0);return;
    }
    map=result.value;
    index=Math.max(0,map.edges.findIndex(critical));
    show();L.redraw();
   }
   setTimeout(batch,0);
  }
  $('routeNext').onclick=()=>{
   for(let k=1;k<map.edges.length;k++){
    const i=(index+k)%map.edges.length;
    if(critical(map.edges[i]))return choose(i);
   }
  };
  $('routePrev').onclick=()=>choose(index-1);
  $('routeForward').onclick=()=>choose(index+1);
  $('routeFit').onclick=()=>{
   if($('routeFit').textContent==='Ver trecho')return choose(index);
   const t=Math.min((cv.width-32)/phase.cols,(cv.height-64)/phase.rows);
   if(t<=0)return;
   L.view.z=t/L.K.T;
   L.view.x=(phase.cols-cv.width/t)*L.K.T/2;
   L.view.y=(phase.rows-cv.height/t)*L.K.T/2;
   $('routeFit').textContent='Ver trecho';
   L.redraw();
  };
  $('routeInspect').onclick=()=>{const e=map.edges[index];toggle(false);openTrial(e)};
  $('routeTest').onclick=()=>{
   const e=map.edges[index];Play.open({...e.from,dir:e.a?.dir??(center(e.to)>=e.from.x?1:-1)});
  };
  function click(p){
   if(agent.active)return;
   if(!map?.edges.length)return;
   let d=Infinity,best=-1;
   map.edges.forEach((e,i)=>{
    for(const o of [e.from,...(e.a?.path||[{x:center(e.to),y:e.to.y}])]){
     const dist=Math.hypot(o.x-p.x,o.y-p.y);
     if(dist<d){d=dist;best=i}
    }
   });
   if(d<1.35)choose(best);
  }
  function paint(g,x,y,t){
   const X=v=>x+v*t,Y=v=>y+v*t,all=phase.cols*t<=g.canvas.width+1;
   // The editor extends the parallax outside the stage when zoomed out.
   if(all){
    g.save();g.fillStyle='#0a1420';
    g.beginPath();g.rect(0,0,g.canvas.width,g.canvas.height);
    g.rect(x,y,phase.cols*t,phase.rows*t);g.fill('evenodd');g.restore();
   }
   if(!map?.edges.length)return;
   g.save();g.fillStyle='rgba(3,14,29,.42)';g.fillRect(0,0,g.canvas.width,g.canvas.height);
   g.lineCap='round';g.lineJoin='round';
   function stroke(c,w,gap=false){
    g.strokeStyle='#051728';g.lineWidth=w+3;g.stroke();
    g.strokeStyle=c;g.lineWidth=w;if(gap)g.setLineDash([6,5]);g.stroke();g.setLineDash([]);
   }
   function draw(e,i){
    const sel=i===index,c=color[e.grade],a=e.a;
    const points=a?.path??[e.from,{x:center(e.to),y:e.to.y}];
    g.globalAlpha=sel?1:(all ? .82 : .28);
    g.beginPath();
    points.forEach((p,j)=>g[j?'lineTo':'moveTo'](X(p.x),Y(p.y)));stroke(c,sel?4:2,!a);
    if(sel){
     for(const [b,h] of [[e.b,points[0].y],[e.to,points.at(-1).y]]){
      if(b.lift&&Math.abs(h-b.y)*t>16&&!all){
       const cx=X(center(b));
       g.beginPath();g.moveTo(cx,Y(b.y));g.lineTo(cx,Y(h));stroke('#eee',1,true);
       g.fillStyle='#061724';g.fillRect(X(b.l),Y(h),X(b.r)-X(b.l),18);
       g.font='bold 11px system-ui';g.textAlign='center';g.fillStyle=c;
       g.fillText(b===e.b?'Saída':'Pouso',cx,Y(h)+13);
      }
      g.beginPath();g.moveTo(X(b.l),Y(h));g.lineTo(X(b.r),Y(h));stroke(c,3,b.moving);
     }
    }
    for(const p of [points[0],points.at(-1)]){
     g.beginPath();g.arc(X(p.x),Y(p.y),sel?6:3,0,Math.PI*2);g.fillStyle=c;g.fill();g.lineWidth=2;g.strokeStyle='#061724';g.stroke();
    }
    if(sel&&a?.second){
     g.save();g.translate(X(a.second.x),Y(a.second.y));g.rotate(Math.PI/4);
     g.fillStyle='#fff';g.fillRect(-5,-5,10,10);g.restore();
    }
    if(sel||all){
     const p=a?.apex??e.from;
     const text=sel&&!all?(i+1)+' · '+label[e.grade]:String(i+1);
     g.font='bold 12px system-ui';g.textAlign='center';g.textBaseline='middle';
     const w=g.measureText(text).width+14,tx=X(p.x),ty=Y(p.y)-(all?15:24);
     g.fillStyle='#061724';g.beginPath();g.roundRect(tx-w/2,ty-11,w,22,6);g.fill();
     g.fillStyle=c;g.fillText(text,tx,ty);
    }
   }
   map.edges.forEach((e,i)=>{if(i!==index)draw(e,i)});
   draw(map.edges[index],index);
   if(all&&g.canvas.height-Y(phase.rows)>50){
    let last=-Infinity;
    const names={inicio:'Início',checkpoint:'Checkpoint',fim:'Fim'};
    const markers=phase.marcadores.filter(m=>Object.hasOwn(names,m.tipo)&&m.c<map.seam).sort((a,b)=>a.c-b.c);
    for(const mark of markers){
     const px=X(mark.c+.5),py=Y(phase.rows);
     if(px-last<88)continue;
     last=px;g.fillStyle='#cbdfed';g.fillRect(px-1,py+5,2,9);
     g.font='600 12px system-ui';g.textAlign='center';g.textBaseline='middle';
     g.fillText(names[mark.tipo],clamp(px,37,g.canvas.width-37),py+28);
    }
   }
   g.restore();
  }
  return {agent,toggle,click,paint,get active(){return active}};
 }
 const api={layout,analyze,label,color,install};
 if(typeof module!=='undefined')module.exports=api;
 root.CaveRoute=api;
})(typeof window==='undefined'?globalThis:window);
