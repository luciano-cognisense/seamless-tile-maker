extends Node2D
# The export remains an editable scene. Gameplay is confined to this wrapper.
const T := 96.0
@onready var player: CharacterBody2D = $Jogador
@onready var sprite: Sprite2D = $Jogador/Arte
var frames := {}
var skin:Dictionary
var limits:Vector2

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
 $Camera.position=camera_target()
 skin=JSON.parse_string(FileAccess.get_file_as_string("res://hero/protagonista.json"))
 for n in skin.run+[skin.idle,skin.jump,skin.fall]:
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
   "diamante":
    loot.append(obj)
    jewels += 1
   "enseada_siri":
    crabs.append({"node":obj,"home":obj.position.x,"dir":1})
 $HUD/Aviso.text="Setas ou A/D: mover     •     Espaço: pular     •     ↓ + espaço: descer     •     R: reiniciar"

func back():
 player.position = safe
 player.velocity = Vector2.ZERO
 player.collision_mask = 1
 grace = 0
 buffer = 0
 drop = 0
 deaths += 1
 $Camera.position=camera_target()
 $HUD/Aviso.text="De volta à ponte." if saved else "De volta à vila."

func _physics_process(dt):
 if Input.is_key_pressed(KEY_R):
  get_tree().reload_current_scene()
  return
 if won: return
 var axis := Input.get_axis("ui_left","ui_right")
 if Input.is_key_pressed(KEY_A): axis=-1
 if Input.is_key_pressed(KEY_D): axis=1
 advance(dt,axis,Input.is_action_pressed("ui_accept"),Input.is_action_pressed("ui_down") or Input.is_key_pressed(KEY_S))

func advance(dt,axis,jump,down):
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
 if pos.y>22.66*T:
  back()
  return
 if axis!=0: sprite.flip_h=axis<0
 if player.is_on_floor(): distance+=absf(pos.x-prev.x)/T
 var frame:String=skin.run[int(distance*skin.framesPerTile)%skin.run.size()] if axis!=0 else skin.idle
 if not player.is_on_floor():frame=skin.fall if player.velocity.y>0 else skin.jump
 sprite.texture=frames[frame]
 var follow:=camera_target()
 if not player.is_on_floor() and pos.y-$Camera.position.y>-1.85*T and pos.y-$Camera.position.y<2*T:
  follow.y=$Camera.position.y
 $Camera.position=$Camera.position.lerp(follow,minf(1,7*dt))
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
   if o.get_meta("arte")=="diamante": gems+=1
   else: coins+=1
 if not saved and pos.x>=flag.x-.5*T and pos.x<flag.x+4.5*T and player.is_on_floor() and absf(pos.y-flag.y)<T:
  saved=true
  safe=flag
  $HUD/Aviso.text="Ponto de retorno ativado!"
 if absf(pos.x-goal.x)<.85*T and absf(pos.y-goal.y)<T and player.is_on_floor():
  won=true
  $HUD/Aviso.text="Você alcançou a lanterna do farol!     •     R para jogar de novo"
 elif pos.x>63*T:
  $HUD/Aviso.text="Alterne os saltos entre as galerias até a luz."
 elif pos.x>25*T and pos.x<29*T and pos.y<16*T:
  $HUD/Aviso.text="↓ + espaço: desça para explorar a gruta."
 elif absf(pos.x-21*T)<1.8*T or absf(pos.x-51*T)<1.8*T:
  $HUD/Aviso.text="Espere a plataforma subir antes de saltar."
 elif absf(pos.x-safe.x)>6*T:
  $HUD/Aviso.text=""
 $HUD/Placar.text="Moedas %d/%d     •     Diamantes %d/%d     •     Retornos %d" % [coins,total,gems,jewels,deaths]
