extends Node2D
# The export remains an editable scene. Gameplay is confined to this wrapper.
const T := 96.0
@onready var player: CharacterBody2D = $Jogador
@onready var sprite: Sprite2D = $Jogador/Arte
var frames := {}
var skin:Dictionary
var limits:Vector2
var lighthouse := false
var crates := []
var broken := 0
var diamond := false
var complete := false
var strike := 0.0
var land := 0.0
var hurt := 0.0
var pressing := false
var remembered := []
var found := []
var persist := true

var air := false
var invulnerable := 0.0
var shield := 0
var inventory := 0
var story := []
var follower := Sprite2D.new()
var pickup := Sprite2D.new()
var tool := Sprite2D.new()
var effect := 0.0
var notice := 0.0
var zoom_level := 10.0
var manual_zoom := false
var camera_zones: Array = []
var phase_zoom := 10.0
var anchor_ratio := Vector2(.44,.61)
var horizon := false
var start_y := 6.0
var zoom_now := 1.0
var view_origin := Vector2.ZERO

func _unhandled_key_input(event):
 if not (event is InputEventKey) or not event.pressed or event.echo: return
 match event.keycode:
  KEY_EQUAL, KEY_PLUS, KEY_KP_ADD: adjust_zoom(1)
  KEY_MINUS, KEY_KP_SUBTRACT: adjust_zoom(-1)
  KEY_0, KEY_KP_0:
   manual_zoom=false
   zoom_level=phase_zoom
  KEY_R: get_tree().reload_current_scene();return
  KEY_ENTER, KEY_KP_ENTER:
   if won and ResourceLoader.exists("res://outra.tscn"):
    get_tree().change_scene_to_file("res://jogar.tscn" if scene_file_path=="res://outra.tscn" else "res://outra.tscn")
   return
  _: return
 save_quest()

func adjust_zoom(change:float):
 zoom_level=clampf((zoom_level if manual_zoom else zoom_now*10)+change,9,13)
 manual_zoom=true

func zone_at(pos:Vector2) -> Dictionary:
 for i in range(camera_zones.size()-1,-1,-1):
  var zone:Dictionary=camera_zones[i]
  if Rect2(zone.x,zone.y,zone.w,zone.h).has_point(pos):return zone
 return {}

func follow_camera(dt:float,snap:=false):
 var pos:=player.position/T
 var zone:=zone_at(pos)
 var profile:Dictionary=zone.get("camera",{})
 var auto_zoom:=float(profile.get("zoom",phase_zoom*.1))
 var desired:=zoom_level*.1 if manual_zoom else auto_zoom
 var anchor:=Vector2(profile.get("x",anchor_ratio.x),profile.get("y",anchor_ratio.y))
 var hold:bool=horizon if profile.is_empty() else profile.vertical=="horizonte"
 var old_size:=Vector2(16,9)/zoom_now
 zoom_now=lerpf(zoom_now,desired,1.0 if snap else 1.0-exp(-7.0*dt))
 if absf(zoom_now-desired)<.0005:zoom_now=desired
 $Camera.zoom=Vector2.ONE*zoom_now
 var size:=Vector2(16,9)/zoom_now
 var edge:=(limits/T-size).max(Vector2.ZERO)
 var target:=Vector2(pos.x,start_y if hold else pos.y)-size*anchor
 if not hold and not player.is_on_floor() and not snap: target.y=view_origin.y
 var lead:=clampf(-player.velocity.y/T*.16,0,1.18)
 for o in story:
  if o.visible and o.get_meta("arte")=="cv_ore":
   target.y=minf(target.y,o.position.y/T-.8+maxf(0,absf(pos.x-o.position.x/T)-3)*.6)
 target.y=minf(target.y,pos.y-lead-2.26)
 target.y=maxf(target.y,pos.y-size.y+1.6)
 if zone.get("fixa",false):
  target=Vector2(zone.cx,zone.cy)-size*.5
  target=target.clamp(pos-size+Vector2(.65,.55),pos-Vector2(.65,1.7))
 var lo:=Vector2(0,-4.25)
 target=target.clamp(lo,edge)
 if snap: view_origin=target
 else:
  view_origin+=(old_size-size)*.5
  view_origin.x=lerpf(view_origin.x,target.x,1-exp(-8*dt))
  view_origin.y=lerpf(view_origin.y,target.y,1-exp(-(13 if target.y<view_origin.y else 7)*dt))
  view_origin=view_origin.clamp(pos-size+Vector2(.55,.55),pos-Vector2(.55,1.6)).clamp(lo,edge)
 $Camera.position=(view_origin+size*.5)*T

func say(line:String):
 $HUD/Aviso.text=line
 notice=2.65

func save_quest():
 if not persist:return
 var cfg:=ConfigFile.new()
 cfg.load("user://costa.cfg")
 cfg.set_value("aventura","etapa",maxi(inventory,cfg.get_value("aventura","etapa",0)))
 if cfg.save("user://costa.cfg")!=OK:say("Não foi possível salvar a aventura.")

func icon(node:Sprite2D,id:String,width:float):
 node.texture=frames[id]
 node.scale=Vector2.ONE*width*T/node.texture.get_width()

func interact(action:bool,dt:float)->String:
 var tip:=""
 for o in story:
  if not o.visible:continue
  var tag=o.get_meta("arte")
  var diff:Vector2=(o.position-player.position)/T
  var dx:=absf(diff.x)
  if tag=="cv_nilo" and dx<.69 and absf(diff.y+.86)<.95 and shield<2:
   o.hide()
   shield+=1
   follower.position=player.position
   follower.show()
   say("Nilo protege você de um golpe. Evite o mar." if shield==1 else "Nilo pode absorver dois golpes.")
  if tag=="cv_ore":
   if dx<3.2 and absf(diff.y)<5.3:tip="Use o pulo duplo para alcançar o minério sobre a ponte."
   if dx<.64 and absf(diff.y+.72)<.66:
    o.hide()
    inventory=1
    say("Leve o minério ao inventor no mercado da fase 1-1.")
    save_quest()
  if dx>1.39 or absf(diff.y)>.6 or not player.is_on_floor():continue
  if tag=="cv_inventor":
   tip="E: fabricar a picareta" if inventory==1 else "E: conversar com o inventor"
   if action:
    strike=0
    if inventory==1:
     inventory=2
     say("Picareta pronta! Procure a rocha rachada sob a Ponte dos Ventos.")
     save_quest()
    elif inventory==0:say("Traga o minério que flutua sobre a ponte suspensa da fase 1-2.")
    elif inventory==2:say("Vá até o cais inferior da Ponte dos Ventos.")
    else:say("Você recuperou a pérola da Enseada!")
  if tag=="cv_geode":
   tip="E: usar a picareta" if inventory>=2 else "Rocha rachada · O inventor pode ajudar."
   if action and inventory<2:say("É preciso uma picareta. Fale com o inventor no mercado.")
   elif action:
    inventory=3
    sprite.flip_h=diff.x<0
    o.hide()
    pickup.position=o.position-Vector2(0,.66*T)
    effect=2.0
    strike=.24
    say("Pérola da Enseada recuperada! Relíquia opcional.")
    save_quest()
 var side:float=-1 if sprite.flip_h else 1
 if follower.visible:
  icon(follower,"rest" if not shield else ("nilo" if sin(elapsed*15)>0 else "nilo2"),.71 if shield else .52)
  follower.flip_h=sprite.flip_h
  var anchor:=player.position+Vector2(-side*.83,(-1.26 if shield else -.81)+.074*sin(elapsed*5))*T
  follower.position=follower.position.lerp(anchor,minf(1,10*dt))
 pickup.visible=effect>0
 tool.visible=effect>1.62
 if effect>1:pickup.position.y-=T*dt
 if tool.visible:
  tool.flip_h=sprite.flip_h
  tool.position=player.position+Vector2(.68*side,-.86)*T
  tool.rotation=side*(.6-(effect-1.62)*3.4)
 return tip

var loot := []
var crabs := []
var safe: Vector2
var flag: Vector2
var goal: Vector2
var coins := 0
var gems := 0
var total := 0
var jewels := 0
var deaths := 0
var won := false
var saved := false
var grace := 0.0
var buffer := 0.0
var elapsed := 0.0
var distance := 0.0
var drop := 0.0
var held := false

func marker(kind: String) -> Vector2:
 return get_tree().get_first_node_in_group("marcador_"+kind).global_position + Vector2(0,T/2)

# Animation keys are exported from the same timeline as the web inspector.
# Only the sprite's local transform changes, never the CharacterBody or camera.
var launch := 0.0
var spin := 0.0
var heavy := false
var dust := 0.0
var spin_dir := 1.0
var kick_at := Vector2.ZERO
var touch_at := Vector2.ZERO
var trail := Node2D.new()

func show_pose():
 var side:float=-1 if sprite.flip_h else 1
 var idle:String=skin.blink if fmod(elapsed,3.17)>3.04 else skin.idle
 var moving:=absf(player.velocity.x)>.001
 var base:String=skin.run[int(distance*skin.framesPerTile)%skin.run.size()] if moving else idle
 var frame:String=base
 var pivot:=Vector2(skin.feet[0],skin.feet[1])
 var lift:=0.0
 var track:=""
 var at:=0.0
 var factors:=Vector2.ONE
 var angle:=0.0
 var shift:=0.0
 if hurt>0:frame=skin.hurt
 elif strike>0:
  track="hit"
  at=.19-strike
 elif not player.is_on_floor():
  frame=skin.fall if player.velocity.y>0 else skin.jump
  if spin>0:
   track="roll"
   at=.34-spin
   pivot=Vector2(.56,.615)
   lift=.69
   side=spin_dir
  elif launch>0:
   track="launch"
   at=.16-launch
 elif land>0:
  track="impact" if heavy else "soft"
  at=(.205 if heavy else .14)-land
 elif not moving:factors.y+=.009*sin(elapsed*3.1)
 if track!="":
  var keys:Array=skin.motion[track]
  var i:=0
  while i<keys.size()-2 and keys[i+1][0]<=at:i+=1
  var a:Array=keys[i]
  var b:Array=keys[i+1]
  var u:=clampf((at-a[0])/(b[0]-a[0]),0,1)
  frame=base if a[1]=="base" else skin[a[1]]
  factors=Vector2(a[2],a[3]).lerp(Vector2(b[2],b[3]),u)
  angle=deg_to_rad(lerpf(a[4],b[4],u))*side
  shift=lerpf(a[5],b[5],u)*side
 sprite.texture=frames[frame]
 var size:=Vector2(skin.width,skin.height)*T*factors
 var center:=((Vector2(.5,.5)-pivot)*size*Vector2(side,1)).rotated(angle)
 var ratio:=size/sprite.texture.get_size()
 if (side<0)!=sprite.flip_h:ratio.x*=-1
 sprite.transform=Transform2D(angle,ratio,0,center+Vector2(shift,-lift)*T)
 trail.queue_redraw()

func render_fx():
 if spin>0:
  var u:=1-spin/.34
  var origin:=kick_at+Vector2.DOWN*T*.18*u
  for i in 2:
   var glow:=Color("4af1e6") if i else Color("f1fffd")
   glow.a=1-u
   var radius:=.28+.63*u-i*.15
   var pts:=PackedVector2Array()
   for j in 33:
    var k:=TAU*j/32.0
    pts.append(origin+Vector2(radius*cos(k),(.06+.115*u)*sin(k)+i*.085)*T)
   trail.draw_polyline(pts,glow,T*(.035 if i else .061)*(1-.7*u),true)
  for i in 8:
   var k:=i*PI/4+.26*u
   var glow:=Color("74fff5") if i%2 else Color("fff9be")
   glow.a=1-u
   trail.draw_circle(origin+Vector2(cos(k)*(.26+.8*u),sin(k)*.35*u-.43*u)*T,T*.041*(1-.65*u),glow)
  if hurt<=0 and strike<=0:
   for i in 2:
    var glow:=Color("fff8c1") if i else Color("85fff2")
    glow.a=.88*sin(PI*u)
    var k:float=TAU*u+i*PI
    if spin_dir<0:k=PI-k+1.36
    trail.draw_arc(player.position+Vector2.UP*.69*T,(.70+i*.045)*T,k-1.36,k,24,glow,T*(.032 if i else .051),true)
 if dust>0:
  var u:=1-dust/.24
  for side in [-1,1]:
   for i in 4:
    var r:float=(.045+.018*i)*(1-.6*u)
    var col:=Color("f6ce8c") if i%2 else Color("fff5cd")
    col.a=(1-u)*.88
    trail.draw_circle(touch_at+Vector2(side*(.2+u*(.32+.168*i)),.02-(.12+.065*i)*sin(PI*u)-r)*T,r*T,col)

# Patrol coordinates are in tiles. Legacy scenes retain their old 0.87 radius.
func register_crab(body:Node2D):
 var data:Dictionary=body.get_meta("patrulha",{})
 if not data.get("enabled",true):
  body.hide()
  return
 var home:=float(data.get("home",body.position.x/T))
 var floor_y:=float(data.get("y",floorf(body.position.y/T)))
 var facing:=float(data.get("dir",1.0))
 body.position=Vector2(home,floor_y+.09)*T
 var cue:=Label.new()
 cue.text="!"
 cue.add_theme_font_size_override("font_size",30)
 cue.add_theme_constant_override("outline_size",8)
 cue.add_theme_color_override("font_outline_color",Color("221726"))
 cue.z_index=6
 cue.hide()
 add_child(cue)
 crabs.append({"node":body,"home":home,"dir":facing,"y":floor_y,"cue":cue,
  "mode":data.get("mode","patrol"),"speed":float(data.get("speed",1.3)),
  "pause":float(data.get("pause",0)),"sense":float(data.get("sense",3)),
  "lo":float(data.get("lo",home-.87)),"hi":float(data.get("hi",home+.87)),
  "wait":0.0,"alert":false,"x":home})

func patrol_step(crab:Dictionary,hero:Vector2,dt:float):
 var body:Node2D=crab.node
 var x:=float(crab.x)
 var speed:=float(crab.speed)
 var lo:=float(crab.lo)
 var hi:=float(crab.hi)
 if crab.mode=="guard":
  var seen:=absf(hero.x-float(crab.home))<=float(crab.sense) and absf(hero.y-float(crab.y))<=1.0
  if seen and not crab.alert:crab.wait=.3
  crab.alert=seen
  if not seen:crab.wait=0.0
  var target:=clampf(hero.x,lo,hi) if seen else float(crab.home)
  if absf(target-x)>.001:crab.dir=signf(target-x)
  if crab.wait>0:crab.wait=maxf(0,crab.wait-dt)
  else:x=move_toward(x,target,speed*dt)
 elif crab.mode=="patrol" and hi>lo:
  if crab.wait>0:crab.wait=maxf(0,crab.wait-dt)
  else:
   x+=float(crab.dir)*speed*dt
   if x>hi or x<lo:
    x=clampf(x,lo,hi)
    crab.dir*=-1
    crab.wait=crab.pause
 crab.x=x
 body.position.x=x*T
 body.scale=Vector2(crab.dir,1+sin(elapsed*11)*.034)
 var cue:Label=crab.cue
 cue.visible=crab.alert
 cue.position=Vector2(x,float(crab.y)-.94)*T-cue.size*.5
 cue.modulate=Color("ffda61") if crab.wait>0 else Color("ff775e")

func _ready():
 trail.z_index=4
 trail.draw.connect(render_fx)
 add_child(trail)
 safe = marker("inicio")
 flag = marker("checkpoint")
 goal = marker("fim")
 player.position = safe
 limits=Vector2($Fase.get_meta("tamanho"))*T
 lighthouse = $Fase.has_node("Objetos") and name=="Farol"
 start_y=safe.y/T
 camera_zones=$Fase.get_meta("camera_zonas",[])
 phase_zoom=clampf(float($Fase.get_meta("camera_zoom",1.0))*10.0,9.0,13.0)
 zoom_level=phase_zoom
 anchor_ratio=$Fase.get_meta("camera_ancora",Vector2(.44,.61 if lighthouse else .67))
 horizon=$Fase.get_meta("camera_vertical","pousos" if lighthouse else "horizonte")=="horizonte"
 if persist:
  var cfg:=ConfigFile.new()
  cfg.load("user://costa.cfg")
  inventory=clampi(cfg.get_value("aventura","etapa",0),0,3)
 var art:Sprite2D=$Fase/Paisagem/Plano_0/Arte
 var sky:=Sprite2D.new()
 sky.centered=false
 sky.texture=art.texture
 sky.region_enabled=true
 sky.region_rect=Rect2(0,0,art.texture.get_width(),1)
 sky.position=Vector2(0,-425)
 sky.scale=Vector2(1,425)
 art.add_sibling(sky)
 follow_camera(0,true)
 for id in ["nilo","nilo2","rest","pick","pearl"]:
  frames[id]=load("res://hero/cv_"+id+".webp")
 for node in [follower,tool,pickup]:
  node.material=sprite.material
  node.z_index=6
  node.hide()
  add_child(node)
 icon(tool,"pick",.96)
 icon(pickup,"pearl",.93)
 skin=JSON.parse_string(FileAccess.get_file_as_string("res://hero/protagonista.json"))
 for n in skin.run+[skin.idle,skin.jump,skin.fall,skin.land,skin.action,skin.hurt,skin.blink]:
  frames[n]=load("res://hero/"+n+".webp")
 sprite.texture=frames[skin.idle]
 var size:=Vector2(float(skin.width),float(skin.height))*T
 sprite.scale=size/sprite.texture.get_size()
 sprite.position=(Vector2(.5,.5)-Vector2(skin.feet[0],skin.feet[1]))*size
 for obj in $Fase/Objetos.get_children():
  match obj.get_meta("arte",""):
   "moeda":
    loot.append(obj)
    total += 1
   "cv_inventor","cv_ore","cv_geode","cv_nilo":
    story.append(obj)
    if (obj.get_meta("arte")=="cv_ore" and inventory>0) or (obj.get_meta("arte")=="cv_geode" and inventory==3):obj.hide()
   "cv_caixa":
    crates.append(obj)
   "cv_cristal":
    loot.append(obj)
    jewels += 1
   "enseada_siri":
    register_crab(obj)
 $HUD/Aviso.text="Setas: mover   •   Espaço 2×: pulo duplo   •   ↓ + espaço: descer   •   E: agir   •   + / −: zoom   •   R: reiniciar"

func back():
 player.position = safe
 player.velocity = Vector2.ZERO
 player.collision_mask = 1
 grace = 0
 buffer = 0
 drop = 0
 deaths += 1
 air=false
 invulnerable=1.4
 follower.position=safe
 follow_camera(0,true)
 land=0
 strike=0
 hurt=.22
 launch=0
 spin=0
 dust=0
 show_pose()
 $HUD/Aviso.text="De volta ao ponto seguro."

func _physics_process(dt):
 if won: return
 var axis := Input.get_axis("ui_left","ui_right")
 if Input.is_key_pressed(KEY_A): axis=-1
 if Input.is_key_pressed(KEY_D): axis=1
 advance(dt,axis,Input.is_key_pressed(KEY_SPACE),Input.is_action_pressed("ui_down") or Input.is_key_pressed(KEY_S),Input.is_key_pressed(KEY_E))

func finish():
 won=true
 diamond=not crates.is_empty() and broken==crates.size()
 var progress:=ConfigFile.new()
 if persist: progress.load("user://costa.cfg")
 var key:=str(name)
 remembered=progress.get_value(key,"crystals",[])
 for id in found:
  if not remembered.has(id): remembered.append(id)
 var has_diamond=diamond or progress.get_value(key,"diamond",false)
 complete=has_diamond and remembered.size()==jewels
 progress.set_value(key,"cleared",true)
 progress.set_value(key,"crystals",remembered)
 progress.set_value(key,"diamond",has_diamond)
 progress.set_value(key,"boxes",maxi(broken,progress.get_value(key,"boxes",0)))
 var status:="Diamante conquistado!" if diamond else ("Diamante já obtido" if has_diamond else "Quebre todas as caixas para ganhar o diamante.")
 if complete: status="100% · "+status
 var exit_hint:="Enter: seguir para 1-2" if not lighthouse else "Enter: voltar à Enseada"
 if not ResourceLoader.exists("res://outra.tscn"):exit_hint="R: reiniciar"
 $HUD/Aviso.text="Fase concluída · "+status+"     •     "+exit_hint
 if persist and progress.save("user://costa.cfg")!=OK: $HUD/Aviso.text+=" (sem salvar)"

func advance(dt,axis,jump,down,action=false):
 if won: return
 strike=maxf(0,strike-dt)
 land=maxf(0,land-dt)
 launch=maxf(0,launch-dt)
 spin=maxf(0,spin-dt)
 dust=maxf(0,dust-dt)
 hurt=maxf(0,hurt-dt)
 var use_now:bool=action and not pressing
 if use_now: strike=.19
 invulnerable=maxf(0,invulnerable-dt)
 effect=maxf(0,effect-dt)
 notice=maxf(0,notice-dt)
 pressing=action
 elapsed += dt
 var prev := player.position
 var grounded := player.is_on_floor() and drop<=0
 grace = 0.105 if grounded else maxf(0,grace-dt)
 buffer = 0.12 if jump and not held else maxf(0,buffer-dt)
 if grounded:air=true
 if buffer>0 and air and not grounded and grace==0 and not down and not held:
  air=false
  spin=.34
  launch=0
  kick_at=player.position
  spin_dir=signf(axis) if axis!=0 else (-1.0 if sprite.flip_h else 1.0)
  player.velocity.y=-8.75*T
  buffer=0
  drop=0
 held = jump
 drop = maxf(0,drop-dt)
 if grounded and down and buffer>0:
  drop=0.24
  player.velocity.y=T*1.5
  buffer=0
  grace=0
 player.collision_mask=0 if drop>0 else 1
 if grace>0 and buffer>0:
  launch=.16
  land=0
  player.velocity.y=-10.5*T
  grace=0
  buffer=0
 if not jump: player.velocity.y=maxf(player.velocity.y,-4*T)
 player.velocity.y=minf(15*T,player.velocity.y+22*T*dt)
 player.velocity.x=move_toward(player.velocity.x,axis*4.5*T,(30 if axis!=0 else 42)*T*dt)
 var arrival_speed:=player.velocity.y/T
 player.move_and_slide()
 player.position.x=clampf(player.position.x,22,limits.x-22)
 var pos:=player.position
 if pos.y>(22.66 if lighthouse else 7.66)*T:
  back()
  return
 if axis!=0: sprite.flip_h=axis<0
 if player.is_on_floor(): distance+=absf(pos.x-prev.x)/T
 if player.is_on_floor():air=true
 if not grounded and player.is_on_floor():
  spin=0
  launch=0
  if elapsed>.15 and arrival_speed>1.5:
   heavy=arrival_speed>=7
   land=.205 if heavy else .14
   if heavy:
    dust=.24
    touch_at=pos
 var tip:=interact(use_now,dt)
 show_pose()
 follow_camera(dt)
 for box in crates:
  if not box.visible: continue
  var delta_pos:Vector2=(box.position-pos)/T
  var dx:=delta_pos.x*(-1.0 if sprite.flip_h else 1.0)
  var punch:=strike>.035 and dx>-.43 and dx<1.24 and delta_pos.y>-.95 and delta_pos.y<.53
  var stomp:bool=player.velocity.y>=0 and absf(dx)<.48 and prev.y<=box.position.y-.63*T and delta_pos.y<=.63
  if punch or stomp:
   broken+=1
   box.hide()
 for crab in crabs:
  var body:Node2D=crab.node
  if not body.visible: continue
  patrol_step(crab,prev/T,dt)
  var floor_y:=float(crab.y)*T
  if absf(body.position.x-pos.x)<.48*T and pos.y>floor_y-.55*T and pos.y<floor_y+.78*T:
   if player.velocity.y>=0 and prev.y<=floor_y-.42*T:
    body.hide()
    crab.cue.hide()
    say("Siri superado!")
    player.velocity.y=-5.5*T
   elif invulnerable<=0:
    if shield:
     shield-=1
     invulnerable=1.5
     hurt=.23
     say("Nilo absorveu o golpe. Resta uma proteção." if shield else "Nilo absorveu o golpe e precisa descansar.")
    else:
     back()
     return
 for o in loot:
  if o.visible and absf(o.position.x-pos.x)<.58*T and absf(o.position.y-pos.y+.35*T)<.8*T:
   o.hide()
   if o.get_meta("arte")=="cv_cristal":
    gems+=1
    found.append(str(o.name))
   else: coins+=1
 if not saved and pos.x>=flag.x-.5*T and pos.x<flag.x+4.5*T and player.is_on_floor() and absf(pos.y-flag.y)<T:
  saved=true
  safe=flag
  say("Ponto de retorno ativado!")
 if absf(pos.x-goal.x)<.85*T and absf(pos.y-goal.y)<T and player.is_on_floor():
  finish()
 elif notice>0:pass
 elif not tip.is_empty():$HUD/Aviso.text=tip
 elif not crates.is_empty() and broken==crates.size():
  $HUD/Aviso.text="Todas as caixas! Chegue à saída para ganhar o diamante."
 elif not lighthouse:
  if pos.x>7*T:$HUD/Aviso.text="E ou salte sobre as caixas com o símbolo do diamante."
 elif pos.x>63*T:
  $HUD/Aviso.text="Alterne os saltos entre as galerias até a luz."
 elif pos.x>25*T and pos.x<29*T and pos.y<16*T:
  $HUD/Aviso.text="↓ + espaço: desça para explorar a gruta."
 elif absf(pos.x-21*T)<1.8*T or absf(pos.x-51*T)<1.8*T:
  $HUD/Aviso.text="Espere a plataforma subir antes de saltar."
 elif absf(pos.x-safe.x)>6*T:
  $HUD/Aviso.text=""
 $HUD/Placar.text="Caixas %d/%d   •   Cristais %d/%d   •   Moedas %d/%d   •   Proteção %d   •   Zoom %d%%   %s" % [broken,crates.size(),gems,jewels,coins,total,shield,roundi(zoom_now*100),["","Minério","Picareta","Pérola"][inventory]]
