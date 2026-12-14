// Normalized anchors keep the soles on the same plane in Web and Godot.
(function(root){
 const skin={
  idle:"cv_idle",blink:"cv_blink",land:"cv_land",hurt:"cv_hurt",action:"cv_act",
  run:["cv_run0","cv_run1","cv_run2","cv_run3"],jump:"cv_jump",fall:"cv_fall",
  // Identical keys feed the web renderer and hero/protagonista.json in Godot.
  // Seconds, sprite name, local width/height factors, clockwise degrees, shift in tiles.
  // "base" resumes the current idle/run frame, not a particular leg of the stride.
  motion:{
   launch:[[0,"land",1.06,.92,0,0],[.035,"jump",.94,1.08,-5,0],
    [.095,"jump",.975,1.035,-2,0],[.16,"jump",1,1,0,0]],
   roll:[[0,"land",1,.98,0,0],[.055,"land",.94,.92,36,0],
    [.16,"land",.91,.90,178,0],[.275,"land",.96,.95,331,0],
    [.34,"land",1,1,360,0]],
   impact:[[0,"land",1.02,1,0,0],[.042,"land",1.115,.84,0,0],
    [.100,"land",1,1.09,0,0],[.125,"base",.98,.96,0,0],
    [.166,"base",.995,1.018,0,0],[.205,"base",1,1,0,0]],
   soft:[[0,"base",1.01,.98,0,0],[.035,"base",1.055,.91,0,0],
    [.092,"base",.985,1.02,0,0],[.14,"base",1,1,0,0]],
   hit:[[0,"action",.92,1.01,-5,-.06],[.06,"action",1.065,.995,3,.065],
    [.105,"action",1.015,1,1,.03],[.19,"action",.98,1,0,0]]
  },
  framesPerTile:1.8,width:1.70,height:1.58,feet:[.5,.97]
 };
 if(typeof module!=="undefined")module.exports=skin;
 root.CaveaustHero=skin;
})(typeof window==="undefined"?globalThis:window);
