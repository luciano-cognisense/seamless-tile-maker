(function(root){
'use strict';
// Percentual coordinates belong to the illustrated maps, independent of screen resolution.
const worlds=[
 {id:1,name:'Costa dos Pescadores',description:'Enseadas, pequenas vilas, faróis e mistérios escondidos nas grutas da costa.',x:26,y:80},
 {id:2,name:'Porto dos Contrabandistas',description:'Porto escondido, navios e armazéns à beira do oceano.',x:78,y:82},
 {id:3,name:'Vila das Águas',description:'Rios, quedas-d’água e travessias entre comunidades ribeirinhas.',x:76,y:52},
 {id:4,name:'Aldeia dos Lenhadores',description:'Floresta de trabalho, trilhas e estruturas de madeira.',x:62,y:35},
 {id:5,name:'Entreposto das Montanhas Geladas',description:'Uma expedição pelas alturas nevadas e suas passagens.',x:86,y:21},
 {id:6,name:'Cidade das Profundezas',description:'Cavernas cristalinas e caminhos sob as montanhas.',x:48,y:23},
 {id:7,name:'Santuário da Floresta Antiga',description:'Ruínas e segredos entre árvores ancestrais.',x:27,y:50},
 {id:8,name:'Fortaleza da Forja',description:'Uma fortificação de pedra e metal ao pé do vulcão.',x:23,y:22}
];
const stages=[
 {id:'1-1',x:13,y:78},{id:'1-2',x:41,y:71},{id:'1-3',x:72,y:79},
 {id:'1-4',x:83,y:53},{id:'1-5',x:90,y:26},{id:'1-6',x:66,y:26},
 {id:'1-7',x:48,y:29},{id:'1-8',x:16,y:36},{id:'1-chefe',x:22,y:15}
];
function playUrl(campaign,id){const stage=campaign.find(id);return stage?'../../'+campaign.play(stage)+'&map=2':null;}
const worldUrl=id=>id===1?'#mundo-1':null;
const pointUrl=(campaign,coast,id)=>coast?playUrl(campaign,id):worldUrl(id);
if(typeof module!=='undefined'){module.exports={worlds,stages,playUrl,worldUrl,pointUrl};return;}
const $=id=>document.getElementById(id),campaign=root.CaveCampaign;
let coast=false,selected=1;
function select(id,pan=false){
 selected=id;
 const point=(coast?stages:worlds).find(p=>p.id===id);
 if(!point)return;
 const info=coast?campaign.find(id):point,action=$('action');
 $('selected-title').textContent=coast?info.nome:info.name;
 $('status').textContent=coast?(id==='1-chefe'?'Chefe · disponível':'Fase '+id+' · disponível'):(id===1?'Mundo 1 · 9 desafios disponíveis':'Mundo '+id+' · planejado');
 $('description').textContent=coast?info.descr.replace(' · revisão artística',''):info.description;
 action.hidden=!coast&&id!==1;
 if(!action.hidden){action.href=coast?playUrl(campaign,id):'#mundo-1';action.textContent=coast?'Jogar '+(id==='1-chefe'?'o chefe':id)+' →':'Explorar o mundo →';}
 for(const b of document.querySelectorAll('[data-point]')){const here=b.dataset.point===String(id);b.classList.toggle('selected-point',here);if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(here));}
 if(pan){const sc=$('scroll'),scene=$('scene');const left=scene.clientWidth*point.x/100-sc.clientWidth/2;sc.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
}
function render(){
 coast=location.hash==='#mundo-1';
 $('title').textContent=coast?'Costa dos Pescadores':'Mapa-múndi';
 $('kicker').textContent=coast?'Mundo 1 · Costa dos Pescadores':'A jornada começa aqui';
 $('back').hidden=!coast;
 $('caption').textContent=coast?'Toque em uma fase para jogar · 8 fases + chefe':'Toque no mundo 1 para explorar · outras regiões planejadas';
 $('landscape').src=coast?'costa.webp':'mundo.webp';
 $('landscape').alt=coast?'Costa rochosa com vila de pescadores, farol, estaleiro, gruta, muralha e arena do Guardião':'Ilha de aventura com oito regiões, do litoral ao vulcão';
 $('scene').style.aspectRatio=coast?'1672 / 941':'var(--global-ratio, 1672 / 941)';
 const markerList=$('markers'),index=$('index');markerList.replaceChildren();index.replaceChildren();
 for(const p of coast?stages:worlds){
  const name=coast?campaign.find(p.id).nome:p.name;
  const label=coast?(p.id==='1-chefe'?'♛':p.id.split('-')[1]):String(p.id);
  const href=pointUrl(campaign,coast,p.id);
  const b=document.createElement(href?'a':'button');if(href)b.href=href;else b.type='button';b.className='marker'+(!coast&&p.id!==1?' planned':'')+(p.id==='1-chefe'?' boss':'')+(p.x>75?' edge':'');
  b.style.setProperty('--x',p.x+'%');b.style.setProperty('--y',p.y+'%');b.textContent=label;b.dataset.point=p.id;b.setAttribute('aria-label',(coast?p.id:'Mundo '+p.id)+': '+name+(href?(coast?' · Jogar':' · Explorar'):' · Planejado'));
  const tip=document.createElement('span');tip.className='tip';tip.textContent=name;b.append(tip);if(!href)b.onclick=()=>select(p.id);markerList.append(b);
  const item=document.createElement(href?'a':'button');if(href)item.href=href;else item.type='button';item.dataset.point=p.id;item.textContent=(coast?(p.id==='1-chefe'?'Chefe':p.id):p.id)+' · '+name;if(!href)item.onclick=()=>select(p.id,true);index.append(item);
 }
 select(coast?'1-1':1);$('scroll').scrollLeft=0;
}
$('back').onclick=()=>{location.hash='';};
root.addEventListener('hashchange',()=>{render();root.scrollTo(0,0);$('title').focus({preventScroll:true});});render();
})(globalThis);
