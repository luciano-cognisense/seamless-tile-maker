// Workspace controls. Keep project data and per-browser preferences separate.
(function(root){
'use strict';
const paths={
 pincel:'M14 4l3-2 4 4-2 3-9 9-4-4z M6 14c-5 0-1 5-4 7 6 1 8-1 8-3',
 retangulo:'M4 4h16v16H4z M4 9h16 M9 4v16',
 balde:'M3 13 13 3l8 8-10 10zm0 0h16 M4 2l8 8 M20 16q-4 5 0 5t0-5',
 borracha:'M3 13 13 3a2 2 0 0 1 3 0l5 5-12 13H7l-4-4q-2-2 0-4 M7 9l8 8 M9 21h12',
 mao:'M8 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7q0 7-7 7h-1q-4 0-6-3l-4-6q-1-3 2-2l3 3z',
 conta:'M14 10 5 19l-3 2 1-5 9-9 M10 5l9 9 M13 7l5-5q4-1 4 3l-5 5',
 selecao:'M3 8V3h5m8 0h5v5m0 8v5h-5M3 16v5h5M3 11v2m18-2v2M11 3h2m-2 18h2',
 objeto:'M5 3l15 10-7 1-4 7z M14 14l5 6',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15.5 15.5 21 21',
 panel:'M3 4h18v16H3zM9 4v16',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 fit:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5M9 9h6v6H9z',
 undo:'M9 5l-6 6 6 6 M3 11h11q7 0 7 8',
 redo:'M15 5l6 6-6 6 M21 11H10q-7 0-7 8',
 star:'M12 2l3 6.3 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1z',
 close:'M6 6l12 12M6 18 18 6',
 build:'M2 5h12v7H2zM14 5h8v7h-8zM2 12h7v7H2zM9 12h13v7H9z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 layers:'M2 8 12 3l10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
 save:'M4 3h13l4 4v14H4z M8 3v6h8V3M8 21v-7h9v7',
 export:'M12 3v12M7 10l5 5 5-5M3 15v5h18v-5',
 eye:'M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 sector:'M6 21V3h12l-3 4 3 5H6',
 settings:'M3 7h5m4 0h9M3 17h9m4 0h5M8 5h4v4H8zM12 15h4v4h-4z'
};
function icon(id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [key,val] of Object.entries({viewBox:'0 0 24 24',width:18,height:18,fill:'none',stroke:'currentColor','stroke-width':1.75,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))svg.setAttribute(key,val);
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',paths[id]);svg.append(p);return svg;
}
function node(tag,cls='',text=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
}
function symbolize(b,id,label,caption=''){
 b.title=label;b.setAttribute('aria-label',label);
 b.replaceChildren(icon(id));if(caption)b.append(node('span','',caption));return b;
}
function button(id,label,caption=''){return symbolize(node('button','btn sm'),id,label,caption)}
function pressed(b,value){b.setAttribute('aria-pressed',!!value)}
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function search(list,query,type){
 const terms=norm(query).split(/\s+/);
 return list.filter(a=>!type||a.type===type).map(a=>{
  const name=norm(a.name),full=name+' '+norm(a.tags||'');
  return {a,score:terms.reduce((s,q)=>s+(name===q?0:name.startsWith(q)?1:name.includes(q)?2:full.includes(q)?3:Infinity),0)};
 }).filter(v=>Number.isFinite(v.score)).sort((a,b)=>a.score-b.score).map(v=>v.a);
}
function remember(list,key){return [key,...list.filter(id=>id!==key)].slice(0,6)}
function install({tools,choose,current,kit,objects,cur,view,history,redraw,names,syncRef}){
 const el=id=>document.getElementById(id),main=el('mainLvl'),side=el('sideLvl'),cv=el('lCanvas');
 const bar=el('lTools'),header=main.querySelector('header'),footer=el('lvlFooter'),tray=side.closest('.side');
 const toggle=button('panel','Recolher painel'),open=button('search','Buscar peças e ações (Ctrl+K)');
 toggle.id='dockToggle';toggle.setAttribute('aria-controls','sideLvl');open.id='findQuick';
 header.prepend(toggle);el('lSaveQuick').before(open);
 const collapsed=()=>main.classList.contains('wideScene');
 function panel(hide){
  main.classList.toggle('wideScene',hide);
  toggle.setAttribute('aria-expanded',!hide);toggle.title=hide?'Mostrar painel':'Recolher painel';
  toggle.setAttribute('aria-label',toggle.title);
 }
 panel(false);toggle.onclick=()=>panel(!collapsed());
 for(const [id,label,key] of tools){
  const b=bar.querySelector('[data-t="'+id+'"]');
  symbolize(b,id,label+' ('+key+')');b.setAttribute('aria-keyshortcuts',key);
 }
 const toolName=node('span','currentTool');toolName.setAttribute('aria-live','polite');
 bar.querySelector('#designTools').before(toolName);
 for(const [key,id,label,caption] of [
  ['lUndo','undo','Desfazer (Ctrl+Z)'],['lRedo','redo','Refazer (Ctrl+Y)'],
  ['lSaveQuick','save','Salvar projeto JSON','Salvar'],['lExportQuick','export','Exportar Godot','Exportar Godot'],
  ['lFit','fit','Enquadrar fase'],['lZoomOut','minus','Diminuir zoom'],['lZoomIn','plus','Aumentar zoom'],
  ['buildTab','build','Construir','Construir'],['moduleTab','layers','Módulos','Módulos'],
  ['refToggle','eye','Cena de referência','Referência']
 ])symbolize(el(key),id,label,caption);
 const zoom=node('div','stageZoom'),percent=node('output','zoomValue');
 zoom.append(el('lFit'),el('lZoomOut'),percent,el('lZoomIn'));
 footer.querySelector('.grow').after(zoom);
 const mapBtn=button('map','Minimapa (M)','Minimapa');
 mapBtn.id='mapToggle';mapBtn.setAttribute('aria-keyshortcuts','M');footer.prepend(mapBtn);
 const prefs=node('div','sceneOptions'),options=button('settings','Opções de visualização','Exibir');
 prefs.id='sceneOptions';prefs.setAttribute('popover','auto');
 options.id='showOptions';options.setAttribute('popovertarget',prefs.id);
 prefs.append(node('strong','','Exibir na cena'),...footer.querySelectorAll('.chk'));
 document.body.append(prefs);el('lClean').before(options);
 prefs.addEventListener('beforetoggle',e=>{
  if(e.newState!=='open')return;
  const r=options.getBoundingClientRect();
  prefs.style.left=Math.max(6,Math.min(r.right-204,innerWidth-216))+'px';
  prefs.style.top=Math.max(6,Math.min(innerHeight-220,r.top-216))+'px';
 });
 footer.querySelector('.dim')?.remove();
 const quick=node('button','workSearch');quick.append(icon('search'),node('span','','Buscar peças e ações'),node('kbd','','Ctrl K'));
 const tabs=el('levelTabs');tabs.before(quick);
 const selected=el('selectedAsset'),strip=node('div','assetShelf'),star=button('star','Adicionar aos favoritos');
 const pickRow=node('div','pickedRow');selected.before(pickRow);pickRow.append(selected,star);pickRow.after(strip);
 strip.setAttribute('aria-label','Favoritos e recentes');
 const shelfHead=node('div','shelfHead'),shelfList=node('div','shelfList');
 const pins=node('button','','Favoritos'),last=node('button','','Recentes');shelfHead.append(pins,last);strip.append(shelfHead,shelfList);
 const importBtn=el('oneArt');
 const hint=importBtn.nextElementSibling.nextElementSibling;
 if(hint.classList.contains('hint')){importBtn.title=hint.textContent;hint.hidden=true}
 el('lObjs').after(importBtn);
 const empty=node('div','noMatches','Nenhuma peça encontrada.');el('lPal').after(empty);empty.hidden=true;
 el('lTileSearch').addEventListener('input',()=>{
  const items=[...el('lPal').querySelectorAll('.pal:not([hidden])')];
  empty.hidden=!!items.length;
  const sep=el('lPal').querySelector('.sub');if(sep)sep.hidden=!items.some(b=>b.dataset.k==='mk');
 });
 let index=[],stored={},world='',activeShelf='recent';
 function refresh(){
  if(!kit())return;
  const id=kit().cfg.world;
  if(world!==id){
   world=id;stored={};
   try{stored=JSON.parse(localStorage.getItem('cave-shelf-1-'+world))||{}}catch{}
   if(typeof stored!=='object'||Array.isArray(stored))stored={};
   for(const name of ['recent','pins'])stored[name]=Array.isArray(stored[name])?stored[name].filter(k=>typeof k==='string'):[];
   activeShelf=stored.pins.length?'pins':'recent';
  }
  index=[...el('lPal').querySelectorAll('.pal')].map(b=>({
   key:b.dataset.k+':'+b.dataset.id,kind:b.dataset.k,id:b.dataset.id,name:b.title,
   type:'tiles',tags:b.dataset.k==='mk'?'Marcador':'Tile',image:b.querySelector('canvas')
  }));
  for(const it of objects().values())index.push({key:'obj:'+it.id,kind:'obj',id:it.id,name:it.nome,
   type:'objects',tags:(names[it.cat]||it.cat)+' '+it.id,it});
  drawShelf();
 }
 function persist(){try{localStorage.setItem('cave-shelf-1-'+world,JSON.stringify(stored))}catch{}}
 function thumbnail(a){
  const c=node('canvas');c.width=c.height=80;
  const g=c.getContext('2d'),it=a.it;
  if(!it){if(a.image)g.drawImage(a.image,0,0,80,80);return c}
  const draw=()=>{
   const s=76/Math.max(it.fw,it.fh);
   g.clearRect(0,0,80,80);g.imageSmoothingQuality='high';
   g.drawImage(it.sheet,0,0,it.fw,it.fh,40-it.fw*s/2,40-it.fh*s/2,it.fw*s,it.fh*s);
  };
  if(it.ready&&!it.loaded)it.ready.then(draw);else draw();return c;
 }
 const key=()=>current().kind+':'+current().id;
 function drawShelf(){
  if(!stored.pins)return;
  const a=index.find(v=>v.key===key()),pinned=stored.pins.includes(key());
  star.disabled=!a;pressed(star,pinned);
  star.title=pinned?'Remover dos favoritos':'Adicionar aos favoritos';star.setAttribute('aria-label',star.title);
  if(a){selected.replaceChildren(thumbnail(a),node('span','',a.name));selected.title=a.name}
  pressed(pins,activeShelf==='pins');pressed(last,activeShelf==='recent');
  shelfList.replaceChildren();
  for(const id of stored[activeShelf]){
   const v=index.find(i=>i.key===id);if(!v)continue;
   const b=node('button');b.title=v.name;b.setAttribute('aria-label',v.name);
   pressed(b,id===key());b.append(thumbnail(v));b.onclick=()=>select(v);shelfList.append(b);
  }
  if(!shelfList.children.length)shelfList.append(node('small','',activeShelf==='pins'?'Use a estrela para fixar uma peça.':'As últimas peças usadas aparecem aqui.'));
 }
 last.onclick=()=>{activeShelf='recent';drawShelf()};
 pins.onclick=()=>{activeShelf='pins';drawShelf()};
 star.onclick=()=>{
  const k=key();if(stored.pins.includes(k))stored.pins=stored.pins.filter(id=>id!==k);
  else {stored.pins.unshift(k);activeShelf='pins'}
  persist();drawShelf();
 };
 function picked(record){
  if(!stored.recent)return;
  if(record&&index.some(v=>v.key===key())){
   stored.recent=remember(stored.recent,key());persist();
  }
  drawShelf();
 }
 function select(a){
  choose(a.kind,a.id);
  const tab=side.querySelector('[data-panel="'+a.type+'"]');tab.click();
  if(a.type==='objects'){
   el('lObjectTree').open=false;el('lObjSearch').value='';el('lObjCat').value='all';el('lObjCat').dispatchEvent(new Event('change'));
  }else{el('lTileSearch').value='';el('lTileSearch').dispatchEvent(new Event('input'))}
  cv.focus({preventScroll:true});
 }
 function onPanel(p){
  side.dataset.tab=p;tray.scrollTop=0;
  for(const b of tabs.children)pressed(b,b.dataset.panel===p);
  pickRow.hidden=strip.hidden=!['tiles','objects'].includes(p);
 }
 function onTool(t){
  if(t==='construir'||t==='objeto')panel(false);
  for(const b of bar.querySelectorAll('[data-t]'))pressed(b,b.dataset.t===t);
  toolName.textContent=tools.find(a=>a[0]===t)?.[1]||'Construir';
 }
 el('refToggle').addEventListener('click',()=>{panel(false);tray.scrollTop=0});
 el('jumpMode').addEventListener('click',()=>panel(false));
 onPanel('tiles');onTool('pincel');
 // One catalog, independent of the current palette filters.
 const dialog=node('dialog');dialog.id='studioFinder';dialog.setAttribute('aria-label','Buscar peças e ações');
 const row=node('div','findRow'),input=node('input'),close=button('close','Fechar busca');
 input.type='search';input.placeholder='Buscar na fase…';input.setAttribute('aria-label','Busca rápida');
 row.append(icon('search'),input,close);
 const filters=node('div','findFilters'),results=node('div','findResults');
 const groups={'':'Tudo',objects:'Objetos',tiles:'Tiles',commands:'Ações',zones:'Trechos'};
 const notice=node('div','findNotice');notice.setAttribute('role','status');
 dialog.append(row,filters,results,notice);document.body.append(dialog);
 let type='',cursor=0,items=[],catalog=[];
 const action=(id,cmd,name,tags='')=>({id,name,tags,type:'commands',run:()=>el(cmd).click()});
 function openSearch(){
  if(!kit()||dialog.open)return;
  refresh();type='';input.value='';
  catalog=[
   action('build','buildTab','Construir','terreno píer estruturas'),
   action('layers','moduleTab','Módulos'),action('fit','lFit','Enquadrar fase'),
   action('map','mapToggle','Minimapa'),action('settings','lCamera','Câmera','zoom'),
   action('grid','showPhysics','Colisões'),action('eye','refToggle','Cena de referência'),
   ...tools.map(([id,name,k])=>({id,name,tags:k,type:'commands',run:()=>bar.querySelector('[data-t="'+id+'"]').click()})),
   ...(cur().setores||[]).map((v,i)=>({id:'sector',type:'zones',name:v.nome,run:()=>{
    el('lSector').value=String(i);el('lSector').dispatchEvent(new Event('change'));
   }})),...index
  ];
  if(!el('lPlay').hidden)catalog.unshift(action('sector','lPlay','Testar fase','jogar'));
  dialog.showModal();list();input.focus();
 }
 function activate(i){
  const a=items[i];if(!a)return;
  dialog.close();
  if(a.run)a.run();else select(a);
 }
 function highlight(i){
  if(!items.length)return;
  cursor=(i+items.length)%items.length;
  const b=results.children[cursor];
  results.querySelector('.chosen')?.classList.remove('chosen');b.classList.add('chosen');
  b.scrollIntoView({block:'nearest'});
 }
 function list(){
  for(const b of filters.children)pressed(b,b.dataset.type===type);
  items=search(catalog,input.value,type);cursor=0;results.replaceChildren();
  items.forEach((a,i)=>{
   const b=node('button','findResult');b.tabIndex=-1;
   b.append(a.key?thumbnail(a):icon(a.id),node('span','',a.name),node('small','',a.kind==='mk'?'Marcador':groups[a.type]));
   b.onclick=()=>activate(i);results.append(b);
  });
  if(!items.length)results.append(node('p','noMatches','Nada encontrado. Tente um nome mais curto ou escolha Tudo.'));
  notice.textContent=items.length+' '+(items.length===1?'resultado':'resultados')+'   ·   ↑ ↓ Navegar    ↵ Escolher    Esc Fechar';
  results.scrollTop=0;highlight(0);
 }
 for(const [k,name] of Object.entries(groups)){
  const b=node('button','',name);b.dataset.type=k;b.onclick=()=>{type=k;list();input.focus()};filters.append(b);
 }
 quick.onclick=open.onclick=openSearch;
 input.oninput=list;close.onclick=()=>dialog.close();
 dialog.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();highlight(cursor+(e.key==='ArrowDown'?1:-1))}
  if(e.key==='Escape'){e.preventDefault();dialog.close();return}
  if(e.key==='Enter'&&!e.isComposing&&e.target===input){e.preventDefault();activate(cursor)}
 };
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 // A navigable schematic, drawn in tile coordinates without re-rendering the artwork.
 const nav=node('div','stageMap'),map=node('canvas'),mapClose=button('close','Fechar minimapa');
 const title=node('div','mapTitle');title.append(node('strong','','Visão geral'),mapClose);
 nav.append(title,map);cv.parentNode.append(nav);nav.hidden=true;pressed(mapBtn,false);
 map.setAttribute('aria-label','Minimapa da fase. Clique ou arraste para navegar.');map.tabIndex=0;
 function size(lv){
  const w=Math.max(108,Math.min(272,cv.width*.45));
  return [Math.round(w),Math.round(Math.min(115,Math.max(42,w*lv.rows/lv.cols)))];
 }
 function drawMap(){
  const lv=cur(),cfg=kit();if(nav.hidden||el('lClean').classList.contains('on')||!cfg||!lv||main.classList.contains('jumping'))return;
  const [w,h]=size(lv);
  if(map.width!==2*w||map.height!==2*h){
   map.width=w*2;map.height=h*2;map.style.width=w+'px';map.style.height=h+'px';
  }
  const g=map.getContext('2d'),sx=w/lv.cols,sy=h/lv.rows;
  g.setTransform(2,0,0,2,0,0);g.fillStyle='#0b1420';g.fillRect(0,0,w,h);
  for(const [layer,color] of [['agua','#20517c'],['fundo','#405469'],['frente','#dcb37b']]){
   const data=lv.L[layer];g.fillStyle=color;
   for(let i=0;i<data.length;i++)if(data[i])g.fillRect(i%lv.cols*sx,Math.floor(i/lv.cols)*sy,sx+.3,layer==='frente'&&data[i]===61?Math.max(1.5,sy*.42):sy+.2);
  }
  for(const o of lv.obj||[]){
   const hit=o.hit;
   if(hit){
    const mid=o.x+(o.f?-1:1)*(hit.x||0);
    g.fillStyle='#dcb37b';g.fillRect((mid-hit.w/2)*sx,(o.y+(hit.y||0)-hit.h/2)*sy,hit.w*sx,Math.max(1.5,hit.h*sy));
   }else{g.fillStyle='#88a4bc';g.fillRect(o.x*sx-1,o.y*sy-1,1.8,1.8)}
  }
  for(const m of lv.mk){
   g.fillStyle=m.t==='inicio'?'#7cffe1':m.t==='fim'?'#ff9a87':'#f9d482';
   g.fillRect((m.c+.5)*sx-1.5,(m.r+.5)*sy-2,3,4);
  }
  const rect=viewport(lv,view,cfg.T,cv.width,cv.height,w,h);
  g.fillStyle='#69ebc329';g.fillRect(...rect);
  g.lineWidth=1.5;g.strokeStyle='#8effd9';g.strokeRect(...rect);
 }
 mapBtn.onclick=()=>{
  if(el('lClean').classList.contains('on')){el('lClean').click();nav.hidden=false}
  else nav.hidden=!nav.hidden;
  pressed(mapBtn,!nav.hidden);drawMap()};
 mapClose.onclick=()=>mapBtn.click();
 function panTo(x,y){
  const lv=cur(),unit=kit().T;
  view.x=offset(x*unit,lv.cols*unit,cv.width/view.z);
  view.y=offset(y*unit,lv.rows*unit,cv.height/view.z);
  if(lv.setores?.length){
   const sector=el('lSector'),cx=(view.x+cv.width/(2*view.z))/unit;
   const nearest=lv.setores.reduce((best,s,i)=>Math.abs(s.x-cx)<Math.abs(lv.setores[best].x-cx)?i:best,0);
   if(sector.value!==String(nearest)){sector.value=String(nearest);syncRef()}
  }
  redraw();
 }
 function locate(e){
  const r=map.getBoundingClientRect();
  panTo((e.clientX-r.left)/r.width*cur().cols,(e.clientY-r.top)/r.height*cur().rows);
 }
 map.onpointerdown=e=>{if(e.button===0){map.setPointerCapture(e.pointerId);locate(e)}};
 map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId))locate(e)};
 map.onkeydown=e=>{
  const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!v)return;
  e.stopPropagation();e.preventDefault();const T=kit().T;
  panTo((view.x+cv.width/(2*view.z))/T+v[0],(view.y+cv.height/(2*view.z))/T+v[1]);
 };
 function sync(){
  const z=Math.round(view.z*100)+'%';if(percent.textContent!==z)percent.textContent=z;
  const [u,r]=history();
  el('lUndo').disabled=!u;el('lRedo').disabled=!r;
  drawMap();
 }
 function shortcut(e){
  if(dialog.open)return true;
  if(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();openSearch();return true}
  if(e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return false;
  if(e.key.toLowerCase()==='m'){e.preventDefault();mapBtn.click();return true}
  if(e.key==='Escape'&&e.target===map){mapClose.click();cv.focus({preventScroll:true});return true}
  return false;
 }
 return {refresh,onTool,onPanel,picked,sync,shortcut};
}
function viewport(lv,v,T,cw,ch,w,h){
 const x=w/(T*lv.cols),y=h/(T*lv.rows);
 const clip=(n,max)=>Math.max(1,Math.min(max-1,n));
 const l=clip(v.x*x,w),t=clip(v.y*y,h);
 return [l,t,Math.max(0,clip((v.x+cw/v.z)*x,w)-l),Math.max(0,clip((v.y+ch/v.z)*y,h)-t)];
}
function offset(center,length,span){
 return span>=length?(length-span)/2:Math.max(0,Math.min(length-span,center-span/2));
}
const api={install,search,remember,viewport,offset};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.CaveWorkspace=api;
})(globalThis);
