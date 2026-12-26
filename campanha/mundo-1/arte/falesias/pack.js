// Original coastal cliff kit. Pivots and native dimensions match the
// corresponding legacy Farol objects, so geometry is independent from art.
(function(root){
'use strict';
const base='campanha/mundo-1/arte/falesias/';
const item=(id,nome,fw,fh,anc,z,hit)=>({id:'m1f_'+id,nome,cat:'construcao',z,fw,fh,anc,frames:1,grupo:'falesias',img:base+id+'.webp',...(hit?{hit}: {})});
const platform=w=>({kind:'oneway',w,h:.15,x:0,y:.075});
const pack={nome:'Costa dos Pescadores · Falésias',T:96,mundo:'w1',itens:[
 item('rocha','Falésia estratificada',498,432,[249,34],'meio',platform(5)),
 item('ponta','Ponta de calcário',400,503,[200,40],'meio',platform(4)),
 item('gruta','Arco da gruta',596,425,[298,42],'atras',platform(6)),
 item('sala','Galeria do Farol',576,390,[288,388],'atras')
]};
if(typeof module!=='undefined')module.exports=pack;else root.CostaFarolR2=pack;
})(globalThis);
