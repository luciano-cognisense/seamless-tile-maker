// The playtest and editor share the same time and tile-space offsets.
// All transformations are transient: never move an editor object in its JSON.
(function(root){
 const {sin,cos,PI}=Math;
 const ship=id=>id==='enseada_barco'||id==='enseada_coral';
 function bob(x,t){return .068*sin(t*2.04+x*1.73)+.018*sin(t*3.78+x*.76)}
 function pose(g,o,T,t){
  const phase=t*2.2+o.x*1.3;
  if(ship(o.id)){
   const pivot=(o.hit?o.hit.y-o.hit.h*.5:-.775)*T;
   g.translate(0,pivot+T*bob(o.x,t));g.rotate(.019*sin(t*1.52+o.x));g.translate(0,-pivot);
  }else switch(o.id){
   case 'enseada_espuma': g.translate(0,T*bob(o.x+.04,t)*.48);g.scale(1+.043*sin(phase),1+.2*cos(phase));break;
   case 'enseada_palma':case 'enseada_folhas':g.transform(1,0,.021*sin(phase*.79)+.008*cos(phase*1.76),1,0,0);break;
   case 'enseada_festao':g.transform(1,0,.045*sin(phase),1+.035*cos(phase),0,0);break;
   case 'enseada_flutuador':case 'enseada_rede':g.rotate(.042*sin(phase));break;
   case 'peixe':g.globalAlpha=.66;g.translate(T*.26*sin(phase*.32),T*.077*sin(phase));break;
   case 'cv_inventor':g.scale(1,1+.01*sin(phase));break;
   case 'cv_nilo':case 'cv_ore':g.translate(0,T*.075*sin(phase*1.65));break;
   case 'cv_cristal':case 'moeda':case 'diamante':g.translate(0,T*.058*sin(phase*1.55));g.scale(.91+.09*cos(phase*1.35),1);break;
  }
 }
 // A distinct camera speed for wheeling birds. Sparkles sit on the distant water, behind the piers.
 function far(g,x,y,T,vw,t,cliff=false){
  g.save();g.translate(x*.41,y);g.scale(T,T);
  const cx=-x*.41/T;
  for(let flock=0;flock<6;flock++){
   const at=(flock*12.23+4.8+t*.64)%74-4;
   if(at<cx-3||at>cx+vw/T+1)continue;
   for(let i=0;i<3;i++){
    const size=.23+i*.027;
    const flap=.055*sin(t*5.2+i*.74+flock);
    g.save();g.translate(at+.53*i,(cliff?2.09:1.06)+.36*sin(flock*2.75)+.12*sin(at*.8+i)+i*.13);
    g.strokeStyle='#467dac99';g.lineWidth=.052;g.beginPath();g.moveTo(-size,-flap);
    g.quadraticCurveTo(-size*.46,-.1-flap*.87,0,.022);g.quadraticCurveTo(size*.43,-.1-flap*.87,size,-flap);
    g.stroke();g.translate(0,-.018);g.strokeStyle='#fffef4';g.lineWidth=.032;g.stroke();g.restore()
   }
  }
  g.restore();g.save();g.translate(x*.264,y);g.scale(T,T);
  for(let i=0;i<210;i++){
   const xx=i*1.549%39,yy=(cliff?7.2:4.82)+2.79*(.5+.5*sin(73*i));
   const amp=sin(i*38.2+t*2.32);
   if(amp<.18)continue;
   g.globalAlpha=amp*amp*.76;g.fillStyle='#ffffe3';
   g.fillRect(xx+.14*sin(t*.88+i),yy,.07+.21*amp,.019);
   if(amp>.93)g.fillRect(xx+.14*sin(t*.88+i)+.128,yy-.043,.021,.098)
  }
  g.restore()
 }
 function surface(g,lv,x,y,T,c0,c1,t,row=7){
  g.save();g.translate(x,y);g.scale(T,T);
  const wave=a=>.039*sin(a*6.28+t*2.6)+.016*sin(13*a-t*3.1);
  for(let j=c0;j<=c1;j++){
   if(lv.L.agua[row*lv.cols+j]!=='~'&&lv.L.agua[row*lv.cols+j]!==126)continue;
   for(let i=0;i<5;i++){
    const a=j+i*.2,yy=row+.672+wave(a);
    g.fillStyle='#46d7ed78';g.fillRect(a,yy,.22,.048);
    g.fillStyle='rgba(232,255,255,'+(.36+.35*sin(a*9.1+t*2))+')';g.fillRect(a,yy,.22,.022);
    const rise=(t*.23+Math.abs(sin(25.1*a))*2)%1;
    g.strokeStyle='#b1ffff60';g.lineWidth=.011;
    if(i===1||i===3){g.beginPath();g.arc(a+.062*sin(a+t*2),row+2.12-1.3*rise,.022+.018*rise,0,2*PI);g.stroke()}
   }
  }
  for(const o of lv.obj){
   if(o.x<c0-3||o.x>c1+3)continue;
   if(ship(o.id)){
    for(let i=0;i<12;i++){
     const p=(i*.368+t*.47)%1,dx=sin(i*13)*1.44;
     g.fillStyle='rgba(10,39,64,'+(.36*(1-p))+')';
     g.fillRect(o.x+dx*.78-.38+.10*sin(t*3+i),o.y-.1+.56*p,.72-.32*p,.053);
     g.fillStyle='rgba(201,252,255,'+(.67*(1-p))+')';
     g.fillRect(o.x+dx-.17+.19*cos(t*2+i),o.y-.11+.28*p,.34,.024)
    }
   }
   if(o.id==='enseada_casa'){
    for(let i=0;i<7;i++){
     const p=(i/7+t*.29)%1;
     const xx=o.x+(o.f?1.42:-1.42)+.61*p+.04*sin(p*9+t),yy=o.y-3.89-p*1.46;
     g.beginPath();g.arc(xx,yy,.052+p*.19,0,2*PI);g.fillStyle='rgba(255,246,230,'+(.43*(1-p))+')';g.fill()
    }
   }
   if(o.id==='luz_lanterna'){
    g.save();g.translate(o.x,o.y-1.31);
    const r=1.62+.18*sin(2.3*t);
    const halo=g.createRadialGradient(0,0,.1,0,0,r);
    halo.addColorStop(0,'#ffffd588');halo.addColorStop(1,'#ffc13000');
    g.fillStyle=halo;g.fillRect(-r,-r,2*r,2*r);g.restore()
   }
   if(o.id==='enseada_farol'){
    const lx=o.x+(o.f?.5:-.5),ly=o.y-2.83;
    const light=g.createRadialGradient(lx,ly,.01,lx,ly,.63);light.addColorStop(0,'#fffddb');light.addColorStop(.27,'#ffde7799');light.addColorStop(1,'#ffcb3800');
    g.save();g.globalAlpha=.34+.65*Math.pow(.5+.5*sin(t*2.4),6);g.fillStyle=light;g.fillRect(lx-.63,ly-.63,1.26,1.26);g.restore()
   }
  }
  g.restore()
 }
 root.Mare={ship,bob,pose,far,surface};
 if(typeof module!=='undefined')module.exports=root.Mare
})(typeof window==='undefined'?globalThis:window);
// Godot source embedded for offline editor exports.
if(typeof window!=="undefined")window.Mare.gd="extends Node2D\n## Tide is independent from the player. Embedded with exports from Caveaust.\n@export var intensidade:float=1.0\n@export var vento:float=1.0\nvar tempo:=0.0\nvar actors: Array=[]\nvar water: Array=[]\nvar highlights: Node2D\nvar birds: Node2D\nvar t: float\n\nfunc _ready():\n t=float($frente.tile_set.tile_size.x)\n process_physics_priority=-10\n for o in $Objetos.get_children():\n  var art=o.get_node_or_null(\"Visual\")\n  if not art: art=o\n  var tag=art.get_meta(\"arte\",\"\")\n  if tag in [\"enseada_barco\",\"enseada_coral\",\"enseada_espuma\",\"enseada_palma\",\"enseada_folhas\",\"enseada_festao\",\"enseada_flutuador\",\"enseada_rede\",\"moeda\",\"diamante\",\"cv_cristal\",\"peixe\",\"enseada_casa\",\"enseada_farol\",\"luz_lanterna\"]:\n   actors.append([o,tag,o.position,o.scale,art])\n for cell in $agua.get_used_cells():\n  if $agua.get_cell_source_id(cell+Vector2i.UP)==-1:water.append(cell)\n highlights=Node2D.new()\n add_child(highlights)\n highlights.z_index=4\n highlights.draw.connect(glints)\n birds=Node2D.new()\n add_child(birds)\n birds.z_index=-50\n birds.draw.connect(gulls)\n\nfunc _physics_process(dt):\n tempo+=dt\n for a in actors:\n  var o:Node2D=a[0]\n  if not is_instance_valid(o) or not o.visible: continue\n  var pos:Vector2=a[2]\n  var x:=pos.x/t\n  var p:=tempo*2.2+x*1.3\n  match a[1]:\n   \"enseada_barco\",\"enseada_coral\":\n    # The body translates; only the art rolls, pivoting about the deck.\n    o.position.y=pos.y+t*bob(x)\n    var v:Node2D=a[4]\n    if v!=o:\n     v.rotation=.019*sin(tempo*1.52+x)*intensidade\n     var pivot:=Vector2(0,-.775*t)\n     v.position=pivot-pivot.rotated(v.rotation)\n   \"enseada_espuma\":\n    o.position.y=pos.y+t*bob(x+.04)*.48\n    o.scale=a[3]*Vector2(1+.043*sin(p)*intensidade,1+.2*cos(p)*intensidade)\n   \"enseada_palma\",\"enseada_folhas\":o.skew=(.021*sin(p*.79)+.008*cos(p*1.76))*vento\n   \"enseada_festao\":\n    o.skew=.045*sin(p)*vento\n    o.scale.y=a[3].y*(1+.035*cos(p)*vento)\n   \"enseada_rede\",\"enseada_flutuador\":o.rotation=.042*sin(p)*vento\n   \"peixe\":\n    o.modulate.a=.66\n    o.position=pos+t*Vector2(.26*sin(p*.32),.077*sin(p))\n   \"moeda\",\"diamante\",\"cv_cristal\":\n    o.position.y=pos.y+t*.058*sin(p*1.55)\n    o.scale.x=a[3].x*(.91+.09*cos(p*1.35))\n highlights.queue_redraw()\n birds.queue_redraw()\n\nfunc bob(x:float)->float:\n return intensidade*(.068*sin(tempo*2.04+x*1.73)+.018*sin(tempo*3.78+x*.76))\n\nfunc glints():\n var center:=get_viewport().get_canvas_transform().affine_inverse()*get_viewport_rect().size*.5\n var radius:=get_viewport_rect().size.x/absf(get_viewport().get_canvas_transform().x.x)*.5+t\n for cell in water:\n  if absf(cell.x*t-center.x)>radius:continue\n  for i in 5:\n   var x:float=cell.x+i*.2\n   var pos:=Vector2(x,cell.y+.672+.039*sin(x*TAU+tempo*2.6)+.016*sin(x*13-tempo*3.1))*t\n   highlights.draw_line(pos,pos+Vector2(t*.22,0),Color(.88,1,1,.4+.34*sin(x*9+tempo*2)),t*.027,true)\n   if i==1 or i==3:\n    var rise:=fmod(tempo*.23+absf(sin(x*25.1))*2,1)\n    highlights.draw_arc(pos+Vector2(.06*sin(x+tempo*2),1.4-rise*1.3)*t,t*(.022+.018*rise),0,TAU,10,Color(.72,1,1,.42),t*.011,true)\n for a in actors:\n  if a[1]==\"enseada_casa\":\n   for i in 7:\n    var p:=fmod(i/7.0+tempo*.29,1)\n    var xx:float=-1.42*signf(a[3].x)+.61*p+.04*sin(p*9+tempo)\n    highlights.draw_circle(a[2]+Vector2(xx,-3.89-p*1.46)*t,(.052+p*.19)*t,Color(1,.96,.90,.43*(1-p)))\n  if a[1]==\"luz_lanterna\":\n   var beacon:Vector2=a[2]+Vector2(0,-1.31*t)\n   for j in 20:\n    highlights.draw_circle(beacon,(j+1)*t*(.081+.009*sin(tempo*2.3)),Color(1,.94,.6,.035))\n  if a[1]!=\"enseada_farol\":continue\n  var center_light:Vector2=a[2]+Vector2(-.5*signf(a[3].x),-2.83)*t\n  for j in 12:\n   highlights.draw_circle(center_light,(j+1)*t*.05,Color(1,.91,.48,.029+.07*pow(.5+.5*sin(tempo*2.4),6)))\n\nfunc gulls():\n var dy:=0.0\n if has_node(\"Paisagem/Plano_0\") and $Paisagem/Plano_0.scroll_scale.y<1:\n  dy=1.03+.92*get_viewport().get_canvas_transform().affine_inverse().origin.y/t\n var left:=get_viewport().get_canvas_transform().affine_inverse().origin.x/t\n for group in 6:\n  var x:=fmod(group*12.23+4.8+tempo*.64,74)-4\n  for i in 3:\n   var p:=Vector2(x+.53*i+left*.59,dy+1.06+.36*sin(group*2.75)+.12*sin(x*.8+i)+i*.13)\n   var flap:=.055*sin(tempo*5.2+i*.74+group)\n   var wing:=.23+i*.027\n   var line:=PackedVector2Array()\n   for side in [-1,1]:\n    for j in 6:\n     var f:=float(5-j if side<0 else j)/5\n     line.append((p+Vector2(side*wing*f,-flap*f-.22*f*(1.0-f)))*t)\n   birds.draw_polyline(line,Color(1,1,.96,.95),.03*t,true)\n";
