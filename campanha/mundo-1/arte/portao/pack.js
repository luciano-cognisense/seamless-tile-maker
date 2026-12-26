// Original limestone and bronze fortress scenery, decorative only.
(function(root){
'use strict';
const base='campanha/mundo-1/arte/portao/';
const item=(id,nome,fw,fh)=>({id:'m1p_'+id,nome,cat:'construcao',z:'atras',fw,fh,anc:[fw/2,fh-1],frames:1,grupo:'portao',img:base+id+'.webp'});
const pack={nome:'Costa dos Pescadores · Portão',T:96,mundo:'w1',panorama:base+'panorama.webp',itens:[
 item('arco','Portão monumental das marés',565,372),
 item('torre','Torre de sentinela',384,395),
 item('muralha','Muralha de calcário',520,195),
 item('eclusa','Maquinaria da eclusa',335,189)
]};
if(typeof module!=='undefined')module.exports=pack;else{
 root.CostaPortao=pack;
 if(root.__bgHD?.w1)root.__bgHD.w1.portao=pack.panorama;
}
})(globalThis);
