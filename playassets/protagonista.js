// Nome sem .webp. A âncora marca a sola dos pés no quadro, não a caixa física.
(function(root){
 const skin = {
  idle:"hero0",run:["hero0","hero1","hero2","hero3","hero4","hero5"],
  jump:"hero_jump",fall:"hero_jump",framesPerTile:2.6,
  width:1.06,height:1.06,feet:[0.5,0.967]
 };
 if(typeof module!=="undefined")module.exports=skin;
 root.CaveaustHero=skin;
})(typeof window==="undefined"?globalThis:window);
