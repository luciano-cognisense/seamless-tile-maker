// Original reusable environment sprites, native 96px/tile scale.
// Bottom-centre pivots: these are decorative objects, never collision geometry.
(function(root){
'use strict';
const base='campanha/mundo-1/arte/vila/';
const item=(id,nome,fw,fh,file)=>({id:'m1v_'+id,nome,cat:'construcao',z:'atras',fw,fh,anc:[fw/2,fh-1],frames:1,grupo:'vila',img:base+file+'.webp'});
const pack={nome:'Costa dos Pescadores · Vila',T:96,mundo:'w1',itens:[
 item('casa','Casa dos Pescadores',500,348,'casa'),
 item('redes','Abrigo de redes',360,194,'redes'),
 item('mercado','Mercado da Enseada',430,327,'mercado'),
 item('farol','Farol da Ponta',308,425,'farol')
]};
if(typeof module!=='undefined')module.exports=pack;else root.CostaVila=pack;
})(globalThis);
