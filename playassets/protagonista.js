// Normalized anchors keep the soles on the same plane in Web and Godot.
(function(root){
 const skin={
  idle:"cv_idle",blink:"cv_blink",land:"cv_land",hurt:"cv_hurt",action:"cv_act",
  run:["cv_run0","cv_run1","cv_run2","cv_run3"],jump:"cv_jump",fall:"cv_fall",
  framesPerTile:1.8,width:1.70,height:1.58,feet:[.5,.97]
 };
 if(typeof module!=="undefined")module.exports=skin;
 root.CaveaustHero=skin;
})(typeof window==="undefined"?globalThis:window);
