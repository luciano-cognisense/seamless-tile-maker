/* Profiles are expanded to native cells and objects. No changes to saved levels. */
(function (root) {
'use strict';
const structures=[
 {id:'pier',name:'Píer',min:2},
 {id:'steps',name:'Passarela',min:4,rise:true},
 {id:'casa',name:'Casa do cais',min:6,asset:'enseada_casa',height:4},
 {id:'guincho',name:'Guincho',min:5,asset:'enseada_guincho',height:3},
 {id:'mercado',name:'Mercado',min:6,asset:'enseada_mercado',height:4},
 {id:'farol',name:'Farol',min:5,asset:'enseada_farol',height:4}
];
const terrains=['Platô','Degraus','Colina','Vale'].map((name,i)=>({
 id:['flat','grade','hill','valley'][i],name,min:i>1?5:2,rise:i>0,terrain:true
}));
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const available=(models,assets)=>models.filter(m=>!m.asset||assets.has(m.asset));
const ground=t=>t===35||t===82;
function profile(model,width,height,reverse){
 const last=width-1;
 return Array.from({length:width},(_,i)=>{
  const d=reverse?last-i:i;
  const peak=Math.min(d,last-d),half=Math.floor(last/2);
  switch(model.id){
   case 'steps':case 'grade':return -Math.round(d*Math.min(last,height)/last);
   case 'hill':case 'valley':return (model.id==='hill'?-1:1)*Math.round(peak*Math.min(half,height)/half);
   default:return 0;
  }
 });
}
function plan(lv,settings,assets=new Map()){
 const {model:m,x,y,width:w,depth,spacing=4,height=2,reverse=false,details=true,material='#',replace=false}=settings;
 const {cols,rows}=lv,front=lv.L.frente,back=lv.L.fundo;
 const cells=[],objects=[],blocked=[],line=profile(m,w,height,reverse).map(v=>v+y);
 const result={x,y,w,cells,objects,blocked,line,error:''};
 if(x<0||x+w>cols||w<m.min||Math.min(...line)<(m.height||0)||Math.max(...line)>=rows){
  result.error='Ajuste a posição ou o tamanho para caber na fase.';
  return result;
 }
 const vessels=[],surfaces=new Set(),reserved=new Set((lv.mk||[]).map(p=>p.r*cols+p.c));
 for(const o of lv.obj||[]){
  if(o.id==='enseada_barco'||o.id==='enseada_coral'){
   // Keep masts and sails clear even though the collision shape only covers the deck.
   vessels.push({x:o.x,y:o.y});
  }
  if(o.hit&&o.hit.w>0){
   const cx=o.x+(o.f?-1:1)*(o.hit.x||0),cy=o.y+(o.hit.y||0);
   for(let r=Math.floor(cy-o.hit.h/2);r<Math.ceil(cy+o.hit.h/2);r++)
    for(let c=Math.floor(cx-o.hit.w/2);c<Math.ceil(cx+o.hit.w/2);c++)
     if(c>=0&&c<cols){reserved.add(r*cols+c);surfaces.add(r*cols+c)}
  }else reserved.add(Math.floor(o.y-.001)*cols+Math.floor(o.x));
 }
 function put(l,c,r,ch){
  const i=r*cols+c,old=lv.L[l][i];
  if(old===(ch.charCodeAt(0)||0))return;
  const sail=vessels.some(v=>Math.abs(v.x-c-.5)<1.65&&r+1>v.y-3.05&&r<v.y);
  if(l==='frente'&&(sail||reserved.has(i)||old&&!(replace&&ground(old)))){
   blocked.push({c,r});return;
  }
  cells.push({l,c,r,ch});
 }
 if(m.terrain){
  // Reshape only the contiguous surface that touches this profile.
  for(let j=0;j<w;j++){
   const c=x+j,top=line[j],bottom=Math.min(rows,Math.max(top,y)+depth);
   if(replace&&ground(front[top*cols+c])){
    for(let r=top-1;r>=y&&ground(front[r*cols+c]);r--)put('frente',c,r,'');
   }
   for(let r=top;r<bottom;r++){
    const i=r*cols+c;
    if(front[i]&&r>top&&(!ground(front[i])||!replace))break;
    put('frente',c,r,material);
   }
  }
 }else{
  for(let j=0;j<w;j++)put('frente',x+j,line[j],'=');
  // Even end spans, with a support under each end. Existing scenery stays intact.
  const spans=Math.ceil((w-1)/spacing);
  for(let j=0;j<=spans;j++){
   const d=Math.round(j*(w-1)/spans),c=x+d,top=line[d];
   const limit=Math.min(rows,top+depth+1);
   if(vessels.some(v=>Math.abs(v.x-c-.5)<1.65&&limit>v.y-3.05&&top+1<v.y))continue;
   for(let r=top+1;r<limit;r++){
    const i=r*cols+c;
    if(front[i]||surfaces.has(i)||back[i]&&back[i]!==124)break;
    put('fundo',c,r,'|');
   }
  }
  function prop(id,dx,dy,flip=false){
   if(!assets.has(id))return;
   const px=x+(reverse?w-dx:dx),py=y+dy;
   if(py<0||py>rows)return;
   if((lv.obj||[]).some(o=>o.id===id&&Math.abs(o.x-px)<.35&&Math.abs(o.y-py)<.35))return;
   objects.push({id,x:+px.toFixed(3),y:+py.toFixed(3),z:'meio',f:flip&&reverse,g:'build'});
  }
  if(m.asset)prop(m.asset,Math.min(w/2,3),.07,true);
  if(details&&!m.rise){
   if(y>=1&&w>=(m.asset?m.min+1:3))prop('enseada_amarra',w-.76,.05);
   if(!m.asset&&w>=5&&y>=2)prop('enseada_carga',.88,.11);
   if(w>=4&&depth>=2&&y+2<=rows&&[1,2].every(j=>!front[(y+1)*cols+x+(reverse?w-1-j:j)]))
    prop('enseada_rede',2,.17,true);
  }
 }
 if(blocked.length)result.error='Há espaços ocupados em vermelho. Reposicione a prévia.';
 else if(!cells.length&&!objects.length)result.error='O trecho já está preenchido.';
 return result;
}
function compose(lv,plan){
 const L={...lv.L},obj=[...(lv.obj||[]),...plan.objects];
 for(const {l,c,r,ch} of plan.cells){
  if(L[l]===lv.L[l])L[l]=L[l].slice();
  L[l][r*lv.cols+c]=ch.charCodeAt(0)||0;
 }
 return {...lv,L,obj};
}

function install({cur,kit,objMap,tileAt,setTool,redraw,apply,toast}){
 const el=id=>document.getElementById(id),panel=el('buildPanel'),tab=el('buildTab');
 const fields=[['Width','Largura',2,48,8],['Depth','Profundidade',1,16,5],['Spacing','Entre pilares',2,8,4],['Height','Desnível',1,8,2]];
 panel.innerHTML=`
 <div class="buildHead"><strong>Construir</strong><button class="btn sm" id="buildClose">Sair</button></div>
 <div class="buildModes"><button id="buildStruct">Estruturas</button><button id="buildLand">Terreno</button></div>
 <div id="buildCards"></div>
 <div id="buildControls">
 ${fields.map(([id,label,min,max,value])=>`<label><span>${label}</span><output for="b${id}"></output><input id="b${id}" type="range" min="${min}" max="${max}" value="${value}"></label>`).join('')}
 <label><input type="checkbox" id="bExtend">Estender até o chão</label>
 <label>Material<select id="bMaterial"><option value="#">Solo A</option><option value="R">Solo B</option></select></label>
 <label><input type="checkbox" id="bDetails" checked>Adicionar adereços</label>
 <label><input type="checkbox" id="bReverse">Inverter direção</label>
 <label title="Recorta e preenche o solo existente. Preserva plataformas e objetos."><input type="checkbox" id="bReplace">Remodelar solo existente</label>
 </div>
 <div class="buildBottom">
 <div id="buildStatus" role="status"></div>
 <div class="buildActions"><button id="buildCancel" class="btn sm">Cancelar</button><button id="buildApply" class="btn sm pri">Aplicar ↵</button></div>
 </div>`;
 const range=id=>el('b'+id),num=id=>+range(id).value;
 let currentWorld=null,preferredHeight=2;
 let model=structures[0],active=false,anchor=null,drag=false,left=false,draft=null,p=null,source=null;
 function thumb(canvas,m){
  const assets=objMap(),T=kit().T,cols=12,rows=10;
  const lv={cols,rows,L:{frente:new Uint8Array(cols*rows),fundo:new Uint8Array(cols*rows),agua:new Uint8Array(cols*rows)}};
  const y=m.asset?5:m.rise&&m.id!=='valley'?4:3;
  const sample=plan(lv,{model:m,x:2,y,width:8,depth:m.asset||m.id==='valley'?2:3,material:range('Material').value},assets);
  const scene=compose(lv,sample),g=canvas.getContext('2d'),s=22;
  g.clearRect(0,0,canvas.width,canvas.height);
  g.save();g.translate(0,-(m.asset?18:m.id==='valley'?12:7));
  for(const l of ['fundo','frente']){
   for(const {l:layer,c,r} of sample.cells)if(layer===l){
    const t=tileAt(scene,l,c,r);
    if(t)g.drawImage(t.canvas,c*s,r*s,s,s);
   }
   if(l==='fundo')for(const o of sample.objects){
    const it=assets.get(o.id);
    g.drawImage(it.sheet,0,0,it.fw,it.fh,(o.x-it.anc[0]/T)*s,(o.y-it.anc[1]/T)*s,it.fw*s/T,it.fh*s/T);
   }
  }
  g.restore();
 }
 function cards(){
  const land=!!model.terrain,assets=objMap(),box=el('buildCards');
  el('buildStruct').setAttribute('aria-pressed',!land);
  el('buildLand').setAttribute('aria-pressed',land);
  box.replaceChildren();
  for(const m of available(land?terrains:structures,assets)){
   const b=document.createElement('button'),canvas=document.createElement('canvas');
   b.dataset.id=m.id;canvas.width=264;canvas.height=156;
   b.append(canvas,m.name);box.append(b);
   b.onclick=()=>{model=m;update()};
   thumb(canvas,m);
   Promise.all([m.asset,'enseada_amarra','enseada_carga','enseada_rede'].map(id=>assets.get(id)?.ready))
    .then(()=>{if(active&&canvas.isConnected&&objMap()===assets){thumb(canvas,m);redraw()}});
  }
 }
 function settings(){
  const width=num('Width');
  return {model,x:anchor.c-(left?width-1:0),y:anchor.r,width,depth:range('Extend').checked?cur().rows:num('Depth'),
   spacing:num('Spacing'),height:num('Height'),material:range('Material').value,
   reverse:!range('Reverse').parentNode.hidden&&range('Reverse').checked,
   details:range('Details').checked,replace:!!model.terrain&&range('Replace').checked};
 }
 function update(){
  if(!active)return;
  const lv=cur(),land=!!model.terrain;
  for(const b of el('buildCards').children)b.setAttribute('aria-pressed',b.dataset.id===model.id);
  range('Width').min=model.min;range('Width').max=Math.min(64,lv.cols);
  range('Depth').max=lv.rows;
  range('Height').max=Math.min(12,Math.floor((num('Width')-1)/(model.id==='hill'||model.id==='valley'?2:1)));
  range('Height').value=preferredHeight;
  const hide=(id,flag)=>range(id).parentNode.hidden=flag;
  hide('Depth',range('Extend').checked);hide('Spacing',land);hide('Height',!model.rise);hide('Material',!land);hide('Replace',!land);
  hide('Details',land||model.rise||!objMap().has('enseada_amarra'));
  hide('Reverse',land?model.id!=='grade':!model.rise&&!model.asset&&range('Details').parentNode.hidden);
  for(const [id] of fields)range(id).parentNode.querySelector('output').textContent=num(id);
  source=lv;p=anchor?plan(lv,settings(),objMap()):null;
  draft=p?compose(lv,p):null;
  const info=el('buildStatus');
  info.classList.toggle('warn',!!p?.error);
  info.textContent=!p?'Clique no início do piso ou arraste para definir a largura.':
   p.error||`Prévia · ${p.cells.length} ${p.cells.length===1?'bloco':'blocos'}${p.objects.length?' · '+p.objects.length+(p.objects.length===1?' objeto':' objetos'):''}. Aplique antes de testar ou salvar.`;
  el('buildCancel').disabled=!p;el('buildApply').disabled=!p||!!p.error;
  redraw();
 }
 function reset(){
  drag=false;anchor=null;left=false;draft=p=source=null;
  if(active)update();
 }
 function toggle(on){
  if(!on&&!active)return;
  active=on;panel.hidden=!on;tab.classList.toggle('on',on);tab.setAttribute('aria-pressed',on);
  el('sideLvl').classList.toggle('building',on);
  if(on){
   if(el('lClean').classList.contains('on'))el('lClean').click();
   if(currentWorld!==kit().cfg.world){
    currentWorld=kit().cfg.world;range('Material').value=currentWorld==='w1'?'R':'#';
   }
   if(model.asset&&!objMap().has(model.asset))model=structures[0];
   range('Replace').checked=false;cards();panel.closest('.side').scrollTop=0;
  }
  reset();
 }
 function confirmBuild(){
  if(!active||!anchor||source!==cur())return;
  update();if(p.error)return;
  apply(p);reset();toast(model.name+' na fase. Ctrl+Z desfaz a construção.');
 }
 function overlay(g,x0,y0,s){
  if(!p||source!==cur())return;
  const x=x0+p.x*s,props=p.objects.some(o=>o.id==='enseada_carga'||o.id==='enseada_amarra');
  const top=y0+(Math.min(...p.line)-(model.height||(props?1:0)))*s;
  const bottom=y0+(Math.max(...p.line,...p.cells.map(t=>t.r))+1)*s;
  g.save();
  g.strokeStyle=p.error?'#ff766c':'#78ffdc';g.lineWidth=2;
  g.setLineDash([6,4]);g.strokeRect(x,top,p.w*s,bottom-top);g.setLineDash([]);
  for(const {c,r} of p.blocked){g.fillStyle='#ff37269c';g.fillRect(x0+c*s,y0+r*s,s,s)}
  for(const {c,r,ch} of p.cells)if(!ch){g.fillStyle='#ffae4460';g.fillRect(x0+c*s,y0+r*s,s,s)}
  g.beginPath();p.line.forEach((r,j)=>{g.lineTo(x+j*s,y0+r*s);g.lineTo(x+(j+1)*s,y0+r*s)});g.stroke();
  const label=model.name+' · '+p.w+' blocos',ty=Math.max(3,top-27);
  g.font='bold 12px system-ui';g.fillStyle='#101a26ed';g.fillRect(x,ty,g.measureText(label).width+18,23);
  g.fillStyle=g.strokeStyle;g.fillText(label,x+9,ty+16);g.restore();
 }
 tab.onclick=()=>setTool(active?'pincel':'construir');
 el('buildClose').onclick=()=>setTool('pincel');
 el('buildStruct').onclick=()=>{if(model.terrain){model=structures[0];cards();update()}};
 el('buildLand').onclick=()=>{if(!model.terrain){model=terrains[0];cards();update()}};
 el('buildControls').oninput=e=>{if(e.target===range('Height'))preferredHeight=num('Height');if(e.target===range('Material'))cards();update()};
 el('buildCancel').onclick=reset;el('buildApply').onclick=confirmBuild;
 return {toggle,reset,overlay,confirmBuild,preview:()=>active&&source===cur()?draft:null,
  down(pos){
   if(pos.c<0||pos.c>=cur().cols||pos.r<0||pos.r>=cur().rows)return;
   anchor=pos;drag=true;left=false;update();
  },
  move(pos){
   if(!drag||!anchor)return;
   const delta=pos.c-anchor.c;
   if(!delta)return;
   const w=clamp(Math.abs(delta)+1,model.min,+range('Width').max);
   if(w===num('Width')&&left===(delta<0))return;
   left=delta<0;range('Width').value=w;update();
  },
  up(){drag=false},
  escape(){if(anchor)reset();else setTool('pincel')}
 };
}
const api={structures,terrains,plan,compose,install};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.CaveBuild=api;
})(globalThis);
