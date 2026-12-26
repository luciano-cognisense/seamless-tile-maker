// Original hillside scenery; no physical or interaction geometry.
(function(root){
'use strict';
const base='campanha/mundo-1/arte/encosta/';
const item=(id,nome,fw,fh)=>({id:'m1e_'+id,nome,cat:'construcao',z:'atras',fw,fh,anc:[fw/2,fh-1],frames:1,grupo:'encosta',img:base+id+'.webp'});
const pack={nome:'Costa dos Pescadores · Encosta',T:96,mundo:'w1',panorama:base+'panorama.webp',itens:[
 item('casa','Casa de calcário da encosta',450,250),
 item('cipreste','Cipreste vergado pelo vento',325,186),
 item('mirante','Mirante de pedra e bandeiras',340,260),
 item('moinho','Moinho de velas',373,435)
]};
if(typeof module!=='undefined')module.exports=pack;else{
 root.CostaEncosta=pack;
 if(root.__bgHD?.w1)root.__bgHD.w1.encosta=pack.panorama;
}
})(globalThis);
