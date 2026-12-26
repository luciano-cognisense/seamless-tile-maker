// Original workshop scenery. Bottom-centre pivots; no collision or gameplay.
(function(root){
'use strict';
const base='campanha/mundo-1/arte/oficina/';
const item=(id,nome,fw,fh)=>({id:'m1o_'+id,nome,cat:'construcao',z:'atras',fw,fh,anc:[fw/2,fh-1],frames:1,grupo:'oficina',img:base+id+'.webp'});
const pack={nome:'Costa dos Pescadores · Oficina',T:96,mundo:'w1',itens:[
 item('oficina','Oficina dos Pescadores',512,275),
 item('varal','Estendal de redes',420,230),
 item('deposito','Depósito do Vigia',450,260),
 item('reparo','Guincho de reparos',460,360)
]};
if(typeof module!=='undefined')module.exports=pack;else root.CostaOficina=pack;
})(globalThis);
