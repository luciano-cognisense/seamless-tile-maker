extends Node2D
## Tide is independent from the player. Embedded with exports from Caveaust.
@export var intensidade:float=1.0
@export var vento:float=1.0
var tempo:=0.0
var actors: Array=[]
var water: Array=[]
var highlights: Node2D
var birds: Node2D
var t: float

func _ready():
 t=float($frente.tile_set.tile_size.x)
 process_physics_priority=-10
 for o in $Objetos.get_children():
  var art=o.get_node_or_null("Visual")
  if not art: art=o
  var tag=art.get_meta("arte","")
  if tag in ["enseada_barco","enseada_coral","enseada_espuma","enseada_palma","enseada_folhas","enseada_festao","enseada_flutuador","enseada_rede","moeda","diamante","cv_cristal","peixe","enseada_casa","enseada_farol","luz_lanterna"]:
   actors.append([o,tag,o.position,o.scale,art])
 for cell in $agua.get_used_cells():
  if $agua.get_cell_source_id(cell+Vector2i.UP)==-1:water.append(cell)
 highlights=Node2D.new()
 add_child(highlights)
 highlights.z_index=4
 highlights.draw.connect(glints)
 birds=Node2D.new()
 add_child(birds)
 birds.z_index=-50
 birds.draw.connect(gulls)

func _physics_process(dt):
 tempo+=dt
 for a in actors:
  var o:Node2D=a[0]
  if not is_instance_valid(o) or not o.visible: continue
  var pos:Vector2=a[2]
  var x:=pos.x/t
  var p:=tempo*2.2+x*1.3
  match a[1]:
   "enseada_barco","enseada_coral":
    # The body translates; only the art rolls, pivoting about the deck.
    o.position.y=pos.y+t*bob(x)
    var v:Node2D=a[4]
    if v!=o:
     v.rotation=.019*sin(tempo*1.52+x)*intensidade
     var pivot:=Vector2(0,-.775*t)
     v.position=pivot-pivot.rotated(v.rotation)
   "enseada_espuma":
    o.position.y=pos.y+t*bob(x+.04)*.48
    o.scale=a[3]*Vector2(1+.043*sin(p)*intensidade,1+.2*cos(p)*intensidade)
   "enseada_palma","enseada_folhas":o.skew=(.021*sin(p*.79)+.008*cos(p*1.76))*vento
   "enseada_festao":
    o.skew=.045*sin(p)*vento
    o.scale.y=a[3].y*(1+.035*cos(p)*vento)
   "enseada_rede","enseada_flutuador":o.rotation=.042*sin(p)*vento
   "peixe":
    o.modulate.a=.66
    o.position=pos+t*Vector2(.26*sin(p*.32),.077*sin(p))
   "moeda","diamante","cv_cristal":
    o.position.y=pos.y+t*.058*sin(p*1.55)
    o.scale.x=a[3].x*(.91+.09*cos(p*1.35))
 highlights.queue_redraw()
 birds.queue_redraw()

func bob(x:float)->float:
 return intensidade*(.068*sin(tempo*2.04+x*1.73)+.018*sin(tempo*3.78+x*.76))

func glints():
 var center:=get_viewport().get_canvas_transform().affine_inverse()*get_viewport_rect().size*.5
 var radius:=get_viewport_rect().size.x/absf(get_viewport().get_canvas_transform().x.x)*.5+t
 for cell in water:
  if absf(cell.x*t-center.x)>radius:continue
  for i in 5:
   var x:float=cell.x+i*.2
   var pos:=Vector2(x,cell.y+.672+.039*sin(x*TAU+tempo*2.6)+.016*sin(x*13-tempo*3.1))*t
   highlights.draw_line(pos,pos+Vector2(t*.22,0),Color(.88,1,1,.4+.34*sin(x*9+tempo*2)),t*.027,true)
   if i==1 or i==3:
    var rise:=fmod(tempo*.23+absf(sin(x*25.1))*2,1)
    highlights.draw_arc(pos+Vector2(.06*sin(x+tempo*2),1.4-rise*1.3)*t,t*(.022+.018*rise),0,TAU,10,Color(.72,1,1,.42),t*.011,true)
 for a in actors:
  if a[1]=="enseada_casa":
   for i in 7:
    var p:=fmod(i/7.0+tempo*.29,1)
    var xx:float=-1.42*signf(a[3].x)+.61*p+.04*sin(p*9+tempo)
    highlights.draw_circle(a[2]+Vector2(xx,-3.89-p*1.46)*t,(.052+p*.19)*t,Color(1,.96,.90,.43*(1-p)))
  if a[1]=="luz_lanterna":
   var beacon:Vector2=a[2]+Vector2(0,-1.31*t)
   for j in 20:
    highlights.draw_circle(beacon,(j+1)*t*(.081+.009*sin(tempo*2.3)),Color(1,.94,.6,.035))
  if a[1]!="enseada_farol":continue
  var center_light:Vector2=a[2]+Vector2(-.5*signf(a[3].x),-2.83)*t
  for j in 12:
   highlights.draw_circle(center_light,(j+1)*t*.05,Color(1,.91,.48,.029+.07*pow(.5+.5*sin(tempo*2.4),6)))

func gulls():
 var dy:=0.0
 if has_node("Paisagem/Plano_0") and $Paisagem/Plano_0.scroll_scale.y<1:
  dy=1.03+.92*get_viewport().get_canvas_transform().affine_inverse().origin.y/t
 var left:=get_viewport().get_canvas_transform().affine_inverse().origin.x/t
 for group in 6:
  var x:=fmod(group*12.23+4.8+tempo*.64,74)-4
  for i in 3:
   var p:=Vector2(x+.53*i+left*.59,dy+1.06+.36*sin(group*2.75)+.12*sin(x*.8+i)+i*.13)
   var flap:=.055*sin(tempo*5.2+i*.74+group)
   var wing:=.23+i*.027
   var line:=PackedVector2Array()
   for side in [-1,1]:
    for j in 6:
     var f:=float(5-j if side<0 else j)/5
     line.append((p+Vector2(side*wing*f,-flap*f-.22*f*(1.0-f)))*t)
   birds.draw_polyline(line,Color(1,1,.96,.95),.03*t,true)
