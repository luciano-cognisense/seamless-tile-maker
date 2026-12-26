// Original maritime scenery. The ferry skin keeps cv_moving's native
// 154px width and its horizontal collision anchor at the upper edge.
(function(root){
'use strict';
const base='campanha/mundo-1/arte/baia/';
const item=(id,nome,fw,fh)=>({id:'m1b_'+id,nome,cat:'natureza',z:'atras',fw,fh,anc:[fw/2,fh-1],frames:1,grupo:'baia',img:base+id+'.webp'});
const pack={nome:'Costa dos Pescadores · Baía',T:96,mundo:'w1',itens:[
 item('recife_a','Recife de corais ocres',384,172),
 item('recife_b','Recife de algas violetas',360,192),
 item('ilhota','Base de calcário da baía',370,438)
],balsa:{id:'cv_moving',nome:'Balsa móvel da Baía',cat:'mecanismo',z:'frente',fw:154,fh:42,anc:[77,0],frames:1,grupo:'baia',img:base+'balsa.webp'}};
if(typeof module!=='undefined')module.exports=pack;else root.CostaBaia=pack;
})(globalThis);
