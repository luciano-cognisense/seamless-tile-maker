// The manifest is the single release list for production-stage play and edit.
// Experiments keep their old URLs; the campaign has no persistent unlocks yet.
(function(root){
'use strict';
const stages=[
 {id:'1-1',nome:'Travessia da Enseada',descr:'Vila artesanal, barcos e rotas elevadas',revision:3,dim:'74 × 10',farol:false},
 {id:'1-2',nome:'Caminho do Farol',descr:'Falésias estratificadas, gruta e farol ao poente',revision:2,dim:'72 × 25',farol:true},
 {id:'1-3',nome:'Oficina das Redes',descr:'Oficinas artesanais, depósito e reparos de barcos',revision:3,dim:'70 × 10',farol:false},
 {id:'1-4',nome:'Baía das Marés',descr:'Recifes, balsa artesanal e jatos de maré',revision:2,dim:'80 × 10',farol:false},
 {id:'1-5',nome:'Gruta das Marés',descr:'Galerias de calcário, mineração e câmara secreta',revision:3,dim:'76 × 12',farol:false},
 {id:'1-6',nome:'Cais da Correnteza',descr:'Porto de carga, guindastes, balsa e comportas',revision:2,dim:'86 × 10',farol:false},
 {id:'1-7',nome:'Encosta dos Ventos',descr:'Mirantes, moinhos e circuitos E, OU e 2 de 3',revision:2,dim:'78 × 21',farol:false},
 {id:'1-8',nome:'Portão das Marés',descr:'Fortaleza costeira, eclusa e selos das marés',revision:2,dim:'92 × 12',farol:false},
 {id:'1-chefe',nome:'Guardião das Marés',descr:'Arena com três padrões e núcleo vulnerável · revisão artística',revision:2,dim:'16 × 10',farol:false}
];
const find=id=>stages.find(s=>s.id===id&&s.revision)||null;
const next=id=>{const i=stages.findIndex(s=>s.id===id);return i>=0?find(stages[i+1]?.id):null;};
const project=s=>'campanha/mundo-1/'+s.id+'.json?v='+s.revision;
const play=s=>'?jogar='+s.id+'&v='+s.revision;
function mount(container,edit){
 if(!container)return;
 const make=(tag,txt,cls)=>{const e=document.createElement(tag);e.textContent=txt||'';if(cls)e.className=cls;return e;};
 const header=make('header');header.append(make('h2','Mundo 1 · Costa dos Pescadores'));
 const intro=make('p',stages.filter(s=>s.revision).length+' de '+stages.length+' fases disponíveis · rodada artística 02 concluída.','gallery-intro');
 const map=make('a','Abrir mapa-múndi','btn pri');map.href='campanha/mapa/?v=11';const mapRow=make('div','','row');mapRow.style.cssText='padding:0 16px 12px';mapRow.append(map);
 const list=make('div');list.style.cssText='display:grid;gap:8px;padding:0 16px 16px';
 for(const s of stages){
  const row=make('div','','row');row.style.cssText='border-top:1px solid var(--line);padding:10px 0;justify-content:space-between;align-items:center';
  const name=make('div');name.style.flex='1 1 230px';name.append(make('strong',s.id+' · '+s.nome),make('p',s.descr+(s.revision?' · '+s.dim:''),'hint'));row.append(name);
  const actions=make('div','','row');
  if(s.revision){
   const a=make('a','Jogar','btn pri sm');a.href=play(s);a.target='_blank';a.rel='noopener';
   const b=make('button','Editar','btn sm');b.onclick=()=>edit(s.id);
   const d=make('a','JSON','btn sm');d.href=project(s);d.download=s.id+'.json';actions.append(a,b,d);
  }else actions.append(make('span','Planejada','hint'));
  row.append(actions);list.append(row);
 }
 const doc=make('a','Planejamento do Mundo 1','btn sm');doc.href='docs/mundo-1-producao.md';doc.target='_blank';doc.rel='noopener';const footer=make('div','','row');footer.style.cssText='padding:0 16px 16px';footer.append(doc);
 container.replaceChildren(header,intro,mapRow,list,footer);
}
const API={stages,find,next,project,play,mount};
if(typeof module!=='undefined')module.exports=API;else root.CaveCampaign=API;
})(globalThis);
