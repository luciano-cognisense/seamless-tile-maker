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

func camera_target()->Vector2:
 return (player.position+Vector2(T,-T)).clamp(Vector2(768,432),limits-Vector2(768,432))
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

func _ready():
 safe = marker("inicio")
 flag = marker("checkpoint")
 goal = marker("fim")
 player.position = safe
 limits=Vector2($Fase.get_meta("tamanho"))*T
 lighthouse = $Fase.has_node("Objetos") and name=="Farol"
 if not lighthouse:
  # Continue the upper edge of the sky for jumps above the high piers.
  var art:Sprite2D=$Fase/Paisagem/Plano_0/Arte
  var sky:=Sprite2D.new()
  sky.centered=false
  sky.texture=art.texture
  sky.region_enabled=true
  sky.region_rect=Rect2(0,0,art.texture.get_width(),1)
  sky.position=Vector2(0,-220)
  sky.scale=Vector2(1,220)
  art.add_sibling(sky)
 $Camera.position=camera_target() if lighthouse else Vector2(768,432)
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
   "cv_caixa":
    crates.append(obj)
   "cv_cristal":
    loot.append(obj)
    jewels += 1
   "enseada_siri":
    crabs.append({"node":obj,"home":obj.position.x,"dir":1})
 $HUD/Aviso.text="Setas / A e D: mover   •   Espaço: pular   •   ↓ + espaço: descer   •   E: quebrar caixa   •   R: reiniciar"

func back():
 player.position = safe
 player.velocity = Vector2.ZERO
 player.collision_mask = 1
 grace = 0
 buffer = 0
 drop = 0
 deaths += 1
 $Camera.position=camera_target() if lighthouse else Vector2(camera_target().x,432)
 land=0
 strike=0
 hurt=.22
 $HUD/Aviso.text="De volta ao ponto seguro."

func _physics_process(dt):
 if Input.is_key_pressed(KEY_R):
  get_tree().reload_current_scene()
  return
 if won: return
 var axis := Input.get_axis("ui_left","ui_right")
 if Input.is_key_pressed(KEY_A): axis=-1
 if Input.is_key_pressed(KEY_D): axis=1
 advance(dt,axis,Input.is_action_pressed("ui_accept"),Input.is_action_pressed("ui_down") or Input.is_key_pressed(KEY_S),Input.is_key_pressed(KEY_E))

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
 $HUD/Aviso.text="Fase concluída · "+status+"     •     R: reiniciar"
 if persist and progress.save("user://costa.cfg")!=OK: $HUD/Aviso.text+=" (sem salvar)"

func advance(dt,axis,jump,down,action=false):
 if won: return
 strike=maxf(0,strike-dt)
 land=maxf(0,land-dt)
 hurt=maxf(0,hurt-dt)
 if action and not pressing: strike=.19
 pressing=action
 elapsed += dt
 var prev := player.position
 var grounded := player.is_on_floor() and drop<=0
 grace = 0.105 if grounded else maxf(0,grace-dt)
 buffer = 0.12 if jump and not held else maxf(0,buffer-dt)
 held = jump
 drop = maxf(0,drop-dt)
 if grounded and down and buffer>0:
  drop=0.24
  player.velocity.y=T*1.5
  buffer=0
  grace=0
 player.collision_mask=0 if drop>0 else 1
 if grace>0 and buffer>0:
  player.velocity.y=-10.5*T
  grace=0
  buffer=0
 if not jump: player.velocity.y=maxf(player.velocity.y,-4*T)
 player.velocity.y=minf(15*T,player.velocity.y+22*T*dt)
 player.velocity.x=move_toward(player.velocity.x,axis*4.5*T,(30 if axis!=0 else 42)*T*dt)
 player.move_and_slide()
 player.position.x=clampf(player.position.x,22,limits.x-22)
 var pos:=player.position
 if pos.y>(22.66 if lighthouse else 7.66)*T:
  back()
  return
 if axis!=0: sprite.flip_h=axis<0
 if player.is_on_floor(): distance+=absf(pos.x-prev.x)/T
 if not grounded and player.is_on_floor() and elapsed>.15: land=.082
 var frame:String=skin.run[int(distance*skin.framesPerTile)%skin.run.size()] if axis!=0 else (skin.blink if fmod(elapsed,3.17)>3.04 else skin.idle)
 if land>0: frame=skin.land
 if not player.is_on_floor():frame=skin.fall if player.velocity.y>0 else skin.jump
 if strike>0:frame=skin.action
 if hurt>0:frame=skin.hurt
 sprite.texture=frames[frame]
 var follow:=camera_target()
 if not player.is_on_floor() and pos.y-$Camera.position.y>-1.85*T and pos.y-$Camera.position.y<2*T:
  follow.y=$Camera.position.y
 if lighthouse:
  $Camera.position=$Camera.position.lerp(follow,minf(1,7*dt))
 else:
  var lead:=clampf(-player.velocity.y*.19,0,1.35*T)
  var target:=432+clampf(pos.y-lead-2.6*T,-2.15*T,0)
  $Camera.position.x=lerpf($Camera.position.x,follow.x,minf(1,8*dt))
  $Camera.position.y=lerpf($Camera.position.y,target,minf(1,(14 if target<$Camera.position.y else 4)*dt))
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
  var travel:float=float(crab.dir)*1.3*T*dt
  var delta_x:=clampf(body.position.x+travel-crab.home,-.87*T,.87*T)
  if absf(delta_x)>=.87*T: crab.dir*=-1
  body.position.x=crab.home+delta_x
  body.scale=Vector2(crab.dir,1+sin(elapsed*11)*.034)
  var floor_y:=floorf(body.position.y/T)*T
  if absf(body.position.x-pos.x)<.48*T and pos.y>floor_y-.55*T and pos.y<floor_y+.78*T:
   if player.velocity.y>=0 and prev.y<=floor_y-.42*T:
    body.hide()
    player.velocity.y=-5.5*T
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
  $HUD/Aviso.text="Ponto de retorno ativado!"
 if absf(pos.x-goal.x)<.85*T and absf(pos.y-goal.y)<T and player.is_on_floor():
  finish()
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
 $HUD/Placar.text="Caixas %d/%d     •     Cristais %d/%d     •     Moedas %d/%d" % [broken,crates.size(),gems,jewels,coins,total]
