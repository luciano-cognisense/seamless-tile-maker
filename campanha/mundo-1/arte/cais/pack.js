// Original working-port scenery; no physical or interaction geometry.
(function(root){
'use strict';
const base='campanha/mundo-1/arte/cais/';
const item=(id,nome,fw,fh)=>({id:'m1c_'+id,nome,cat:'construcao',z:'atras',fw,fh,anc:[fw/2,fh-1],frames:1,grupo:'cais',img:base+id+'.webp'});
const pack={nome:'Costa dos Pescadores · Cais',T:96,mundo:'w1',itens:[
 item('armazem','Armazém de carga',475,215),
 item('guindaste','Guindaste industrial do cais',380,349),
 item('guincho','Guincho de carga',292,142),
 item('vigia','Torre de vigia portuária',252,402)
]};
if(typeof module!=='undefined')module.exports=pack;else root.CostaCais=pack;
})(globalThis);
