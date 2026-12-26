// Original cave scenery: all objects are decor with no gameplay collision.
(function(root){
'use strict';
const base='campanha/mundo-1/arte/gruta/';
const item=(id,nome,fw,fh,anc)=>({id:'m1g_'+id,nome,cat:'deco',z:'atras',fw,fh,anc,frames:1,grupo:'gruta',img:base+id+'.webp'});
const pack={nome:'Costa dos Pescadores · Gruta',T:96,mundo:'w1',itens:[
 item('arco','Arco de calcário da gruta',596,425,[298,42]),
 item('teto','Cortina de estalactites',530,198,[265,0]),
 item('minerais','Veio mineral opaco',250,115,[125,114]),
 item('estalagmites','Estalagmites da gruta',260,210,[130,209]),
 item('panorama','Câmara secreta · fundo pintado',1920,1152,[960,0])
]};
if(typeof module!=='undefined')module.exports=pack;else root.CostaGruta=pack;
})(globalThis);
