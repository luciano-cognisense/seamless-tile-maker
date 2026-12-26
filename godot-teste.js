// Standalone playtest project. The level kit is still usable without teste/.
(function(root){
'use strict';
const project=`config_version=5

[application]
config/name="Caveaust | Teste de fases"
run/main_scene="res://teste/iniciar.tscn"
config/features=PackedStringArray("4.3", "GL Compatibility")

[display]
window/size/viewport_width=1280
window/size/viewport_height=720
window/stretch/mode="viewport"
window/stretch/aspect="keep"

[rendering]
renderer/rendering_method="gl_compatibility"
textures/default_filters/use_nearest_mipmap_filter=false
environment/defaults/default_clear_color=Color(0.08, 0.15, 0.23, 1)`;

// Same framing rules as stepCamera in playtest.js. Positions below are in tiles.
const camera=`extends Camera2D

var anterior := false
var canto := Vector2.ZERO
var fator := 1.0

func atualizar(fase: Node2D, jogador: CharacterBody2D, inicio_y: float, t: float, dt: float) -> void:
 var p := jogador.position / t
 var tam := Vector2(fase.get_meta("tamanho"))
 var costa := bool(fase.get_meta("costa", false))
 var ancora: Vector2 = fase.get_meta("camera_ancora", Vector2(0.44, 0.61))
 var alvo := float(fase.get_meta("camera_zoom", 1.0))
 var horizonte: bool = fase.get_meta("camera_vertical", "pousos") == "horizonte"
 var zona: Dictionary = {}
 for z in fase.get_meta("camera_zonas", []):
  if Rect2(z.x, z.y, z.w, z.h).has_point(p):
   zona = z
 if not zona.is_empty():
  var perfil: Dictionary = zona.camera
  alvo = perfil.zoom
  ancora = Vector2(perfil.x, perfil.y)
  horizonte = perfil.vertical == "horizonte"
 var centro := canto + Vector2(8, 4.5) / fator
 var suave := anterior and dt > 0.0
 fator = lerpf(alvo, fator, exp(-7.0 * dt)) if suave else alvo
 if absf(alvo - fator) < 0.0005:
  fator = alvo
 var w := 16.0 / fator
 var h := 9.0 / fator
 var corte := float(fase.get_meta("limite_gruta", tam.x))
 var esquerda := corte if p.x >= corte else 0.0
 var direita := maxf(esquerda, (tam.x if p.x >= corte else corte) - w)
 var topo := -4.25 if costa else 0.0
 var fundo := maxf(0.0, tam.y - h)
 var x := clampf(p.x - w * ancora.x, esquerda, direita)
 var y := (inicio_y if horizonte else p.y) - h * ancora.y
 if costa:
  if suave and not jogador.is_on_floor() and not horizonte:
   y = canto.y
  var margem := clampf(-jogador.velocity.y / t * 0.16, 0.0, 1.18)
  y = maxf(p.y - h + 1.6, minf(y, p.y - margem - 2.26))
 else:
  y = clampf(y, p.y - h + 0.8, p.y - 1.6)
 y = clampf(y, topo, fundo)
 if zona.get("fixa", false):
  x = clampf(clampf(zona.cx - w / 2, p.x - w + 0.65, p.x - 0.65), esquerda, direita)
  y = clampf(clampf(zona.cy - h / 2, p.y - h + 0.55, p.y - 1.7), topo, fundo)
 if suave and absf(p.x - centro.x) < w * 0.8:
  var origem := centro - Vector2(w, h) / 2
  x = lerpf(origem.x, x, 1.0 - exp(-8.0 * dt))
  y = lerpf(origem.y, y, 1.0 - exp(-(13.0 if y < origem.y else 7.0) * dt))
  x = clampf(clampf(x, p.x - w + 0.55, p.x - 0.55), esquerda, direita)
  y = clampf(clampf(y, p.y - h + 0.55, p.y - 1.6), topo, fundo)
 canto = Vector2(x, y)
 anterior = true
 zoom = Vector2.ONE * get_viewport_rect().size.x / (w * t)
 position = (canto + Vector2(w, h) / 2) * t
 # O Studio ancora o parallax no canto. Godot aplica o zoom pelo centro.
 var paisagem := fase.get_node_or_null("Paisagem")
 if paisagem:
  var ajuste := (get_viewport_rect().size - Vector2(w, h) * t) * 0.5
  for plano in paisagem.get_children():
   if plano is Parallax2D:
    plano.scroll_offset = ajuste * (Vector2.ONE - plano.scroll_scale)
 force_update_scroll()`;

const controller=`extends Node2D
## Cena de ensaio. Modifique as cenas em fases/ e rode com F5.
@export var fases: Array[String] = []
@export var inicial := 0
@export var pulo_duplo := true
@export var picareta_de_teste := true
@onready var corpo: CharacterBody2D = $Jogador
@onready var arte: Sprite2D = $Jogador/Arte
@onready var visor: Label = $Painel/Texto
var fase: Node2D
var indice: int
var t: float
var tamanho: Vector2
var inicio: Vector2
var retorno: Vector2
var limite: float
var impulso := 0.0
var tolerancia := 0.0
var segundo := false
var passo := 0.0
var segurando := false
var fim := false
var tempo_aviso := 0.0
var aviso := ""
var pontos: Array[Node2D] = []
var elevadores: Array[AnimatableBody2D] = []
var siris: Array[Dictionary] = []
var costa := false
var ativos: Array[Node2D] = []
var mecanismos: Array[Node2D] = []
var disparos: Array[Dictionary] = []
var impactos: Array[Dictionary] = []
var pedras := false
var intervalo := 0.0
var mira := 1.0
var f_seg := false

func _ready() -> void:
 $Sinais.draw.connect(desenhar)
 abrir(inicial)

func abrir(i: int) -> void:
 if fase:
  remove_child(fase)
  fase.queue_free()
 pontos.clear()
 elevadores.clear()
 siris.clear()
 ativos.clear()
 mecanismos.clear()
 disparos.clear()
 impactos.clear()
 pedras = false
 intervalo = 0.0
 mira = 1.0
 fim = false
 indice = posmod(i, fases.size())
 var pacote := load(fases[indice]) as PackedScene
 fase = pacote.instantiate() as Node2D
 add_child(fase)
 move_child(fase, 0)
 t = float(fase.get_node("frente").tile_set.tile_size.x)
 tamanho = Vector2(fase.get_meta("tamanho"))
 costa = fase.get_meta("costa", false)
 for objeto in fase.get_node("Objetos").get_children():
  if objeto.has_meta("mecanismo"):
   mecanismos.append(objeto)
  if objeto is AnimatableBody2D and (objeto.has_method("ativar") or objeto.has_method("definir_sinal")):
   elevadores.append(objeto)
  if objeto.get_meta("arte", "") == "enseada_siri" and objeto.has_meta("patrulha"):
   var rota: Dictionary = objeto.get_meta("patrulha").duplicate()
   objeto.visible = rota.enabled
   if objeto.visible:
    rota.x = float(rota.home)
    rota.espera = 0.0
    rota.alerta = false
    rota.ruido_tempo = 0.0
    rota.ruido_x = rota.home
    rota.no = objeto
    siris.append(rota)
 limite = float(fase.get_meta("limite_gruta", tamanho.x))
 var forma := RectangleShape2D.new()
 forma.size = Vector2(0.46, 0.78) * t
 $Jogador/Colisao.shape = forma
 $Jogador/Colisao.position.y = -0.39 * t
 corpo.floor_snap_length = t * 0.045
 corpo.platform_on_leave = CharacterBody2D.PLATFORM_ON_LEAVE_DO_NOTHING
 corpo.safe_margin = t * 0.0008
 var partida: Node2D
 for m in fase.get_node("Marcadores").get_children():
  if m.is_in_group("marcador_inicio") and not partida:
   partida = m
  if m.is_in_group("marcador_checkpoint") or m.is_in_group("marcador_fim"):
   pontos.append(m)
 if not partida:
  push_error("Insira um marcador de início na fase.")
  visor.text = "Falta o marcador de início."
  set_physics_process(false)
  return
 set_physics_process(true)
 inicio = pes(partida)
 retorno = inicio
 reposicionar(inicio)
 avisar(str(fase.get_meta("nome")))

func pes(m: Node2D) -> Vector2:
 return m.global_position / t + Vector2.DOWN * 0.5

func reposicionar(p: Vector2) -> void:
 disparos.clear()
 impactos.clear()
 f_seg = Input.is_key_pressed(KEY_F)
 corpo.position = p * t
 corpo.velocity = Vector2.ZERO
 impulso = 0.0
 tolerancia = 0.0
 segundo = false
 segurando = Input.is_key_pressed(KEY_SPACE)
 $Camera.atualizar(fase, corpo, inicio.y, t, 0.0)
 animar(0.0)
 $Sinais.queue_redraw()

func avisar(s: String) -> void:
 aviso = s
 tempo_aviso = 2.0

func _unhandled_key_input(e: InputEvent) -> void:
 if not e is InputEventKey or not e.pressed or e.echo:
  return
 match e.keycode:
  KEY_PAGEUP: abrir(indice - 1)
  KEY_PAGEDOWN: abrir(indice + 1)
  KEY_R: reposicionar(retorno)
  KEY_HOME: abrir(indice)
  KEY_H: $Painel.visible = not $Painel.visible
  KEY_E: interagir()

func perto(m: Node2D) -> bool:
 var d := (corpo.position - m.global_position) / t
 return absf(d.x) < 1.39 and absf(d.y) < 0.6

func interagir() -> void:
 var gruta := fase.get_node_or_null("Gruta")
 if gruta and corpo.is_on_floor():
  var dentro := corpo.position.x >= limite * t
  if dentro and (perto(gruta.get_node("saida")) or perto(gruta.get_node("destino"))):
   reposicionar(gruta.get_node("retorno").global_position / t)
   avisar("De volta à fase")
   return
  if not dentro and perto(gruta.get_node("entrada")):
   if gruta.get_meta("exige_picareta") and not picareta_de_teste:
    avisar("Esta passagem exige picareta")
    return
   reposicionar(gruta.get_node("destino").global_position / t)
   avisar("Gruta das Marés")
   return
 for elevador in fase.get_node("Objetos").get_children():
  if not elevador.has_method("ativar") or elevador.ativo:
   continue
  var comporta := elevador.get_node_or_null(elevador.comporta) as Node2D
  if comporta and comporta.global_position.distance_to(corpo.position) < 3.0 * t:
   elevador.ativar()
   avisar("Elevador ativado")

func passarela() -> bool:
 for i in corpo.get_slide_collision_count():
  var contato := corpo.get_slide_collision(i)
  if contato.get_normal().y > -0.7:
   continue
  var piso: Object = contato.get_collider()
  if piso is TileMapLayer:
   var local: Vector2 = piso.to_local(contato.get_position() + Vector2.DOWN * 0.02 * t)
   var dados: TileData = piso.get_cell_tile_data(piso.local_to_map(local))
   if dados and dados.get_custom_data("tipo") == "oneway":
    return true
  elif piso is PhysicsBody2D:
   var forma := piso.get_node_or_null("Colisao") as CollisionShape2D
   if forma and forma.one_way_collision:
    return true
 return false

## Reproduz a patrulha e o impulso do pisão sem simular dano.
func patrulhar(dt: float, anterior: Vector2) -> void:
 var p := corpo.position / t
 for s in siris:
  var ator: Node2D = s.no
  if not ator.visible or (s.home < limite) != (p.x < limite):
   continue
  var passo_siri := float(s.speed) * dt
  if s.ruido_tempo > 0:
   s.ruido_tempo = maxf(0, s.ruido_tempo - dt)
   s.alerta = false
   s.espera = 0.0
   if absf(s.ruido_x - s.x) > 0.001:
    s.dir = signf(s.ruido_x - s.x)
   s.x = move_toward(s.x, s.ruido_x, passo_siri)
  elif s.mode == "guard":
   var viu: bool = absf(anterior.x - s.home) <= s.sense and absf(anterior.y - s.y) <= 1
   if viu and not s.alerta:
    s.espera = 0.3
   s.alerta = viu
   if not viu:
    s.espera = 0.0
   var alvo := clampf(anterior.x, s.lo, s.hi) if viu else float(s.home)
   if absf(alvo - s.x) > 0.001:
    s.dir = signf(alvo - s.x)
   if s.espera <= 0:
    s.x = move_toward(s.x, alvo, passo_siri)
   else:
    s.espera = maxf(0, s.espera - dt)
  elif s.mode == "patrol" and s.hi > s.lo:
   if s.espera > 0:
    s.espera = maxf(0, s.espera - dt)
   else:
    s.x += s.dir * passo_siri
    if s.x < s.lo or s.x > s.hi:
     s.x = clampf(s.x, s.lo, s.hi)
     s.dir *= -1
     s.espera = s.pause
  ator.position.x = s.x * t
  ator.scale = Vector2(s.dir, 1.0)
  if absf(p.x - s.x) < 0.48 and p.y > s.y - 0.55 and p.y < s.y + 0.78 and anterior.y <= s.y - 0.42 and corpo.velocity.y >= 0:
   ator.hide()
   corpo.velocity.y = -5.5 * t

## No Studio, o apoio é calculado depois do deslocamento horizontal.
## Na quina de uma passarela, o movimento diagonal pode passar por baixo.
func preparar_pouso(dt: float) -> void:
 var dx := Vector2(corpo.velocity.x * dt, 0.0)
 var dy := corpo.velocity.y * dt
 if corpo.test_move(corpo.global_transform, dx):
  return
 var destino := corpo.global_transform
 destino.origin += dx
 # Limite a penetração vertical na borda de uma plataforma de sentido único.
 var frente: TileMapLayer = fase.get_node("frente")
 var pe := frente.to_local(destino.origin)
 var linha := ceilf(pe.y / t) * t
 if linha <= pe.y + dy:
  for lado in [-0.20, 0.20]:
   var celula := frente.local_to_map(Vector2(pe.x + lado * t, linha))
   var piso := frente.get_cell_tile_data(celula)
   if piso and piso.get_custom_data("tipo") == "oneway":
    dy = linha - pe.y + 0.003 * t
    corpo.velocity.y = dy / dt
    break
 for elevador in elevadores:
  var d := (elevador.global_position - destino.origin) / t
  # O corpo sincronizado do elevador pode estar um passo de física atrás.
  if absf(d.x) < 1.03 and d.y >= -0.11 and d.y <= dy / t + 0.015:
   var ajuste := minf(0.0, d.y - 0.003) * t
   if ajuste < 0 and not corpo.test_move(destino, Vector2.UP * -ajuste):
    corpo.position.y += ajuste
    destino.origin.y += ajuste
   dy = maxf(dy, d.y * t - ajuste + 0.003 * t)
   corpo.velocity.y = dy / dt
   break
 if dx.x != 0:
  corpo.position.x += dx.x
  corpo.velocity.x = 0.0

func mover(dt: float, direcao: float, salto: bool, baixo: bool) -> void:
 var v := corpo.velocity / t
 var chao := corpo.is_on_floor()
 var pressionou := salto and not segurando
 segurando = salto
 v.x = move_toward(v.x, direcao * 4.5, (30.0 if direcao != 0 else 42.0) * dt)
 tolerancia = 0.105 if chao else maxf(0, tolerancia - dt)
 impulso = 0.12 if pressionou else maxf(0, impulso - dt)
 if chao:
  segundo = pulo_duplo
 if pressionou and baixo and chao and passarela():
  corpo.position.y += 0.08 * t
  v.y = 1.5
  tolerancia = 0.0
  impulso = 0.0
 elif impulso > 0 and tolerancia > 0:
  v.y = -10.5
  tolerancia = 0.0
  impulso = 0.0
 elif pressionou and segundo and not baixo:
  segundo = false
  v.y = -8.75
  impulso = 0.0
 if not salto:
  v.y = maxf(v.y, -4.0)
 v.y = minf(15, v.y + 22 * dt)
 var dentro := corpo.position.x >= limite * t
 corpo.velocity = v * t
 if not chao and v.y > 0:
  preparar_pouso(dt)
 corpo.move_and_slide()
 if not chao and v.y > 0 and not corpo.is_on_wall():
  corpo.velocity.x = v.x * t
 var a := limite if dentro else 0.0
 var b := tamanho.x if dentro else limite
 corpo.position.x = clampf(corpo.position.x, (a + 0.23) * t, (b - 0.23) * t)

func animar(dt: float) -> void:
 var v := corpo.velocity / t
 var quadro := 0
 if absf(v.x) > 0.01:
  arte.flip_h = v.x < 0
  passo += absf(v.x) * dt * RITMO
  quadro = 1 + int(passo) % 4
 if not corpo.is_on_floor() and dt > 0:
  quadro = 5 if v.y < 0 else 6
 arte.texture = POSES[quadro]
 arte.scale = TAMANHO * t / arte.texture.get_size()
 arte.offset = -PE * arte.texture.get_size()

func impacto(pos: Vector2) -> void:
 impactos.append({"p": pos, "idade": 0.0})
 for siri in siris:
  if siri.no.visible and siri.mode != "still" and (siri.home < limite) == (pos.x < limite) and pos.distance_to(Vector2(siri.x, siri.y)) <= float(siri.get("hearing", 3.5)) and float(siri.get("hearing", 3.5)) > 0:
   siri.ruido_x = clampf(pos.x, siri.lo, siri.hi)
   siri.ruido_tempo = 2.4
   siri.alerta = false
   siri.espera = 0.0
   avisar("O siri está investigando o impacto!")

func avaliar_sinais(receptor: Node2D) -> Dictionary:
 var canais: Array = receptor.get_meta("canais", [receptor.get_meta("canal", "A")])
 var regra: String = receptor.get_meta("regra", "any")
 var necessarios := canais.size() if regra == "all" else (clampi(int(receptor.get_meta("quantidade", 2)), 1, canais.size()) if regra == "count" else 1)
 var valores: Array[float] = []
 var ativos_n := 0
 for canal in canais:
  var tempo := 0.0
  for alvo in mecanismos:
   if alvo.get_meta("mecanismo") not in ["cv_target", "cv_plate"] or alvo.get_meta("canal") != canal or (alvo.position.x / t < limite) != (receptor.position.x / t < limite) or not bool(alvo.get_meta("ativado", false)):
    continue
   tempo = maxf(tempo, float(alvo.get_meta("restante", 0.0))) if alvo.get_meta("modo", "permanent") == "timed" or (alvo.get_meta("mecanismo") == "cv_plate" and not bool(alvo.get_meta("pressionado", false))) else INF
  valores.append(tempo)
  if tempo > 0:
   ativos_n += 1
 valores.sort()
 valores.reverse()
 var sinal := ativos_n >= necessarios
 var tempo_restante := valores[necessarios - 1] if sinal else 0.0
 return {"sinal": sinal, "ativos": ativos_n, "necessarios": necessarios, "tempo": tempo_restante, "canais": canais, "regra": regra}

func combinacao_do(alvo: Node2D) -> Node2D:
 for receptor in mecanismos:
  if receptor.get_meta("mecanismo") not in ["cv_shutter", "cv_moving"]:
   continue
  if receptor.get_meta("mecanismo") == "cv_moving" and receptor.automatico:
   continue
  var canais: Array = receptor.get_meta("canais", [receptor.get_meta("canal", "A")])
  if canais.size() > 1 and canais.has(alvo.get_meta("canal")) and (alvo.position.x / t < limite) == (receptor.position.x / t < limite):
   return receptor
 return null

func sincronizar_grades() -> void:
 var p := corpo.position / t
 for porta in mecanismos:
  if porta.get_meta("mecanismo") not in ["cv_shutter", "cv_moving"]:
   continue
  var r := avaliar_sinais(porta)
  var sinal: bool = r.sinal
  var centro := porta.position / t
  porta.set_meta("estado_sinais", r)
  if porta.get_meta("mecanismo") == "cv_moving":
   porta.definir_sinal(sinal)
   continue
  porta.set_meta("tempo_grade", r.tempo if is_finite(r.tempo) else 0.0)
  var ocupada := absf(p.x - centro.x) < 0.58 and p.y > centro.y - 2.53 and p.y - 0.78 < centro.y + 0.03
  if sinal:
   porta.set_meta("aguarde", false)
   if porta.visible:
    porta.hide()
    porta.set_deferred("collision_layer", 0)
  elif not porta.visible and ocupada:
   porta.set_meta("aguarde", true)
  else:
   porta.set_meta("aguarde", false)
   if not porta.visible:
    porta.show()
    porta.set_deferred("collision_layer", 1)

func ativar_interruptor(alvo: Node2D) -> void:
 var modo: String = alvo.get_meta("modo", "permanent")
 var ligado := bool(alvo.get_meta("ativado", false))
 var canal: String = alvo.get_meta("canal")
 if modo == "toggle" and ligado:
  alvo.set_meta("ativado", false)
  alvo.modulate = Color.WHITE
  avisar("Interruptor " + canal + " desligado.")
 else:
  alvo.set_meta("ativado", true)
  alvo.modulate = Color("#70ffc5")
  if modo == "timed":
   var duracao := float(alvo.get_meta("duracao", 4.0))
   alvo.set_meta("restante", duracao)
   avisar("Passagem aberta por " + str(duracao) + " s!")
  else:
   avisar("Interruptor " + canal + " ativado!")
 sincronizar_grades()
 var receptor := combinacao_do(alvo)
 if receptor:
  var r := avaliar_sinais(receptor)
  avisar("Canal " + canal + (" · Mecanismo liberado!" if r.sinal else " · %d/%d sinais necessários." % [r.ativos, r.necessarios]))

func atualizar_mecanismos(dt: float) -> void:
 var p := corpo.position / t
 for alvo in mecanismos:
  if alvo.get_meta("mecanismo") != "cv_plate":
   continue
  var centro := alvo.position / t
  var ator: String = alvo.get_meta("ator", "both")
  var pressionado := ator != "enemy" and corpo.is_on_floor() and absf(p.x - centro.x) < 0.55 and absf(p.y - centro.y) < 0.16
  if ator != "player":
   for siri in siris:
    if siri.no.visible and absf(float(siri.x) - centro.x) < 0.55 and absf(float(siri.y) - centro.y) < 0.16:
     pressionado = true
  var anterior := bool(alvo.get_meta("pressionado", false))
  alvo.set_meta("pressionado", pressionado)
  if pressionado:
   alvo.set_meta("ativado", true)
   alvo.set_meta("restante", 0.0)
  else:
   var restante := float(alvo.get_meta("retencao", 0.0)) if anterior else maxf(0, float(alvo.get_meta("restante", 0.0)) - dt)
   alvo.set_meta("restante", restante)
   alvo.set_meta("ativado", restante > 0.000001)
  alvo.modulate = Color("#70ffc5") if bool(alvo.get_meta("ativado", false)) else Color.WHITE
 for alvo in mecanismos:
  if alvo.get_meta("mecanismo") != "cv_target" or alvo.get_meta("modo", "permanent") != "timed" or not bool(alvo.get_meta("ativado", false)):
   continue
  var tempo := maxf(0, float(alvo.get_meta("restante", 0.0)) - dt)
  if tempo <= 0.000001:
   tempo = 0.0
   alvo.set_meta("ativado", false)
   alvo.modulate = Color.WHITE
  alvo.set_meta("restante", tempo)
 sincronizar_grades()
 for jato in mecanismos:
  if jato.get_meta("mecanismo") != "cv_hazard":
   continue
  var c: Dictionary = jato.get_meta("jato")
  var bloqueado: bool = c.hazardTrigger == "channel" and avaliar_sinais(jato).sinal
  var tempo := 0.0 if bloqueado else fposmod(float(jato.get_meta("relogio", 0.0)) + dt, float(c.hazardSafe + c.hazardWarn + c.hazardActive))
  jato.set_meta("relogio", tempo)
  var estado := "disabled" if bloqueado else ("safe" if tempo < float(c.hazardSafe) else ("warning" if tempo < float(c.hazardSafe + c.hazardWarn) else "active"))
  jato.set_meta("estado_jato", estado)

func toque_jato() -> bool:
 var p := corpo.position / t
 for o in mecanismos:
  if o.get_meta("mecanismo") != "cv_hazard" or o.get_meta("estado_jato", "safe") != "active":
   continue
  var c: Dictionary = o.get_meta("jato")
  var centro := o.position / t
  if (p.x < limite) == (centro.x < limite) and absf(p.x - centro.x) < float(c.hazardWidth) / 2 + 0.23 and p.y > centro.y - float(c.hazardHeight) and p.y - 0.78 < centro.y:
   return true
 return false

func atualizar_pedras(dt: float, direcao: float, pressionado: bool, alto: bool, baixo: bool) -> void:
 atualizar_mecanismos(dt)
 for i in range(impactos.size() - 1, -1, -1):
  impactos[i].idade += dt
  if impactos[i].idade > 0.48:
   impactos.remove_at(i)
 var p := corpo.position / t
 if direcao != 0:
  mira = signf(direcao)
 for o in mecanismos:
  if o.visible and o.get_meta("mecanismo") == "cv_stone":
   var d := o.position / t - (p - Vector2(0, 0.35))
   if absf(d.x) < 0.6 and absf(d.y) < 0.7:
    pedras = true
    o.hide()
    avisar("Pedras encontradas! F para arremessar; ↑/↓ para mirar.")
 intervalo = maxf(0, intervalo - dt)
 if pedras and pressionado and not f_seg and intervalo <= 0:
  intervalo = 0.38
  disparos.append({"p": p - Vector2(0, 0.55), "v": Vector2(mira * 9, -6.0 if alto else (1.0 if baixo else -2.5)), "idade": 0.0})
 f_seg = pressionado
 var frente: TileMapLayer = fase.get_node("frente")
 for i in range(disparos.size() - 1, -1, -1):
  var d: Dictionary = disparos[i]
  d.idade += dt
  var morto: bool = d.idade > 1.6
  var n := maxi(1, ceili(Vector2(d.v).length() * dt / 0.045))
  for j in range(n):
   if morto:
    break
   var h := dt / n
   var anterior_y: float = d.p.y
   d.v.y += 10 * h
   d.p += d.v * h
   var pos: Vector2 = d.p
   var dados := frente.get_cell_tile_data(frente.local_to_map(frente.to_local(pos * t)))
   if pos.x < 0 or pos.x >= tamanho.x or (pos.x < limite) != (p.x < limite):
    morto = true
    break
   if dados and (dados.get_custom_data("tipo") == "solid" or (dados.get_custom_data("tipo") == "oneway" and pos.y > anterior_y and floorf(pos.y) > floorf(anterior_y))):
    impacto(pos)
    morto = true
    break
   for o in mecanismos:
    if not o.visible:
     continue
    var centro := o.position / t
    var tipo: String = o.get_meta("mecanismo")
    if tipo == "cv_moving" and absf(pos.x - centro.x) <= 0.8 and anterior_y <= centro.y and pos.y >= centro.y:
     impacto(pos)
     morto = true
     break
    if tipo == "cv_shutter" and absf(pos.x - centro.x) <= 0.32 and pos.y >= centro.y - 2.5 and pos.y <= centro.y:
     impacto(pos)
     morto = true
     break
    if tipo == "cv_fragile" and absf(pos.x - centro.x) <= 0.325 and pos.y >= centro.y - 1.25 and pos.y <= centro.y:
     var acertos := int(o.get_meta("acertos", 0)) + 1
     o.set_meta("acertos", acertos)
     impacto(pos)
     if acertos >= int(o.get_meta("resistencia", 2)):
      o.hide()
      o.set_deferred("collision_layer", 0)
      avisar("Barreira frágil destruída!")
     else:
      o.modulate = Color("#e4c3a0")
      avisar("Barreira rachada")
     morto = true
     break
    if tipo == "cv_target" and (o.get_meta("modo", "permanent") != "permanent" or not bool(o.get_meta("ativado", false))) and pos.distance_to(centro) < 0.32:
     impacto(pos)
     ativar_interruptor(o)
     morto = true
     break
    if tipo == "cv_caixa" and absf(pos.x - centro.x) < 0.38 and absf(pos.y - centro.y + 0.35) < 0.4:
     o.hide()
     if o is PhysicsBody2D:
      o.set_deferred("collision_layer", 0)
     impacto(pos)
     avisar("Caixa quebrada!")
     morto = true
     break
   if not morto:
    for siri in siris:
     if siri.no.visible and absf(pos.x - siri.x) < 0.42 and absf(pos.y - siri.y + 0.24) < 0.36:
      siri.no.hide()
      morto = true
      impacto(pos)
      avisar("Siri superado com pedra!")
      break
  if morto:
   disparos.remove_at(i)
 $Sinais.queue_redraw()

func _physics_process(dt: float) -> void:
 var anterior := corpo.position / t
 var direita := Input.is_action_pressed("ui_right") or Input.is_key_pressed(KEY_D)
 var esquerda := Input.is_action_pressed("ui_left") or Input.is_key_pressed(KEY_A)
 mover(dt, float(direita) - float(esquerda), Input.is_key_pressed(KEY_SPACE), Input.is_action_pressed("ui_down") or Input.is_key_pressed(KEY_S))
 var p := corpo.position / t
 var agua: TileMapLayer = fase.get_node("agua")
 var celula := agua.local_to_map(agua.to_local(corpo.global_position + Vector2.DOWN * 0.05 * t))
 var liquido := agua.get_cell_tile_data(celula)
 var submerso: bool = liquido != null and liquido.get_custom_data("tipo") == "liquid" and p.y > float(fase.get_meta("linha_agua", 10.15))
 if submerso or p.y > tamanho.y + 1.0:
  reposicionar(retorno)
  return
 patrulhar(dt, anterior)
 if pedras or not mecanismos.is_empty():
  atualizar_pedras(dt, float(direita) - float(esquerda), Input.is_key_pressed(KEY_F), Input.is_action_pressed("ui_up") or Input.is_key_pressed(KEY_W), Input.is_action_pressed("ui_down") or Input.is_key_pressed(KEY_S))
 if toque_jato():
  reposicionar(retorno)
  avisar("Aguarde o jato terminar ou desative o mecanismo.")
  return
 if corpo.is_on_floor():
  for m in pontos:
   if ativos.has(m):
    continue
   var d := pes(m) - p
   var alcance := absf(d.x) < 0.85
   if costa and m.is_in_group("marcador_checkpoint"):
    alcance = d.x <= 0.5 and d.x >= -4.5
   if alcance and absf(d.y) < 1.0:
    ativos.append(m)
    if m.is_in_group("marcador_checkpoint"):
     retorno = pes(m)
     avisar("Checkpoint ativado")
    else:
     fim = true
     avisar("Chegada!")
    $Sinais.queue_redraw()
 animar(dt)
 $Camera.atualizar(fase, corpo, inicio.y, t, dt)
 tempo_aviso -= dt
 var info := "%d/%d   %s   ·   %.0f%%" % [indice + 1, fases.size(), fase.get_meta("nome"), $Camera.fator * 100.0]
 var ajuda := "A/D  mover     Espaço  pular     ↓ + Espaço  descer     E  interagir     R  voltar     Home  reiniciar     H  ocultar"
 if pedras:
  ajuda += "     F arremessar · ↑/↓ mirar"
 if fases.size() > 1:
  ajuda += "     PgUp/PgDn  fases"
 visor.text = (aviso if tempo_aviso > 0 else info) + ("    ✓" if fim else "") + "\\n" + ajuda

func etiqueta(pos: Vector2, texto: String, cor: Color) -> void:
 var fonte := ThemeDB.fallback_font
 var tamanho_fonte := maxi(11, int(t * 0.18))
 var largura := fonte.get_string_size(texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho_fonte).x + t * 0.18
 $Sinais.draw_rect(Rect2(pos - Vector2(largura / 2, t * 0.15), Vector2(largura, t * 0.30)), Color("#14262e"))
 $Sinais.draw_string(fonte, pos + Vector2(-largura / 2 + t * 0.09, t * 0.065), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tamanho_fonte, cor)

func desenhar() -> void:
 for o in mecanismos:
  var tipo: String = o.get_meta("mecanismo")
  var centro := o.position
  if tipo == "cv_target":
   var modo: String = o.get_meta("modo", "permanent")
   var ligado := bool(o.get_meta("ativado", false))
   if modo == "timed":
    var total := float(o.get_meta("duracao", 4.0))
    var tempo := float(o.get_meta("restante", 0.0)) if ligado else total
    var cor := Color("#ff977a") if ligado and tempo <= 1 else Color("#ffd176")
    $Sinais.draw_arc(centro, t * 0.38, -PI / 2, -PI / 2 + TAU * tempo / total, 32, cor, t * 0.045, true)
    etiqueta(centro - Vector2(0, t * 0.57), (str(ceili(tempo)) if ligado else str(total)) + " s", cor)
   elif modo == "toggle":
    etiqueta(centro - Vector2(0, t * 0.57), "LIG." if ligado else "DESL.", Color("#71e4e4"))
   if combinacao_do(o):
    etiqueta(centro - Vector2(0, t * (0.57 if modo == "permanent" else 0.92)), str(o.get_meta("canal")), Color("#6df3bc") if ligado else Color("#a9e0e8"))
  elif tipo == "cv_plate":
   var ligado := bool(o.get_meta("ativado", false))
   etiqueta(centro - Vector2(0, t * 0.28), str(o.get_meta("canal")), Color("#6df3bc") if ligado else Color("#ffd176"))
  elif tipo == "cv_hazard":
   var c: Dictionary = o.get_meta("jato")
   var estado: String = o.get_meta("estado_jato", "safe")
   var tamanho_jato := Vector2(float(c.hazardWidth), float(c.hazardHeight)) * t
   var area := Rect2(centro - Vector2(tamanho_jato.x / 2, tamanho_jato.y), tamanho_jato)
   if estado == "active":
    $Sinais.draw_rect(area, Color(0.26, 0.83, 0.95, 0.65))
    for i in range(1, 6):
     var x := area.position.x + tamanho_jato.x * i / 6
     $Sinais.draw_line(Vector2(x, centro.y), Vector2(x, area.position.y), Color("#c6f9ff"), t * 0.035)
   elif estado == "warning":
    $Sinais.draw_rect(area, Color("#ffd176"), false, t * 0.035)
   etiqueta(centro - Vector2(0, tamanho_jato.y + t * 0.15), "BLOQUEADO" if estado == "disabled" else ("ATENÇÃO" if estado == "warning" else ("JATO" if estado == "active" else str(ceili(float(c.hazardSafe) - float(o.get_meta("relogio", 0.0)))) + " s")), Color("#6df3bc") if estado == "disabled" else Color("#ffd176"))
  elif tipo in ["cv_shutter", "cv_moving"]:
   var r: Dictionary = o.get_meta("estado_sinais", {})
   var combinada: bool = not r.is_empty() and r.canais.size() > 1 and (tipo == "cv_shutter" or not o.automatico)
   var tempo := float(o.get_meta("tempo_grade", 0.0))
   if bool(o.get_meta("aguarde", false)):
    etiqueta(centro - Vector2(0, t * 2.66), "AGUARDE", Color("#ffd176"))
   elif combinada:
    var texto := ("E" if r.regra == "all" else ("%d de %d" % [r.necessarios, r.canais.size()] if r.regra == "count" else "OU")) + " · %d/%d" % [mini(r.ativos, r.necessarios), r.necessarios]
    if r.sinal and is_finite(r.tempo):
     texto += " · %d s" % ceili(r.tempo)
    var altura := -2.66 if tipo == "cv_shutter" else 0.65
    etiqueta(centro + Vector2(0, t * altura), texto, Color("#6df3bc") if r.sinal else Color("#ffd176"))
   elif tipo == "cv_shutter" and tempo > 0:
    etiqueta(centro - Vector2(0, t * 2.66), str(ceili(tempo)) + " s", Color("#ff977a") if tempo <= 1 else Color("#ffd176"))
 for i in impactos:
  $Sinais.draw_arc(Vector2(i.p) * t, (0.12 + i.idade * 1.5) * t, 0, TAU, 24, Color(1, 0.89, 0.6, maxf(0, 1 - i.idade / 0.48)), 0.035 * t, true)
 for siri in siris:
  if siri.no.visible and siri.ruido_tempo > 0:
   var pos := Vector2(siri.x, siri.y - 0.9) * t
   $Sinais.draw_circle(pos, 0.15 * t, Color("#63e0e0"))
   $Sinais.draw_string(ThemeDB.fallback_font, pos + Vector2(-0.08, 0.09) * t, "?", HORIZONTAL_ALIGNMENT_CENTER, 0.16 * t, int(0.24 * t), Color("#12343b"))
 for d in disparos:
  $Sinais.draw_circle(Vector2(d.p) * t, 0.115 * t, Color("#d8c39c"))
 for m in pontos:
  var pos := pes(m) * t
  var cor := Color("#ff795c") if m.is_in_group("marcador_fim") else Color("#4abafa")
  if ativos.has(m):
   cor = Color("#4dffb1")
  $Sinais.draw_line(pos, pos - Vector2(0, t), Color.WHITE, 0.04 * t)
  $Sinais.draw_colored_polygon(PackedVector2Array([pos - Vector2(0, t), pos + Vector2(0.46, -0.85) * t, pos - Vector2(0, 0.7) * t]), cor)
 if fase and fase.has_node("Gruta"):
  for nome in ["entrada", "destino", "saida"]:
   var centro: Vector2 = fase.get_node("Gruta/" + nome).global_position - Vector2(0, t * 0.65)
   $Sinais.draw_arc(centro, t * 0.28, 0, TAU, 32, Color("#8cffe8"), t * 0.045, true)
   $Sinais.draw_string(ThemeDB.fallback_font, centro + Vector2(-0.17, 0.16) * t, "E", HORIZONTAL_ALIGNMENT_CENTER, t * 0.34, int(t * 0.44))`;

function start(scenes,index){
 return `[gd_scene format=3]
[ext_resource type="Script" path="res://teste/controle.gd" id="1"]
[ext_resource type="Script" path="res://teste/camera.gd" id="2"]
[ext_resource type="Shader" path="res://teste/contorno.gdshader" id="3"]
[sub_resource type="ShaderMaterial" id="realce"]
shader = ExtResource("3")
[sub_resource type="StyleBoxFlat" id="placa"]
bg_color = Color(0.025, 0.06, 0.12, 0.82)
content_margin_left = 16.0
content_margin_right = 16.0
content_margin_top = 9.0
content_margin_bottom = 9.0
corner_radius_top_left = 8
corner_radius_top_right = 8
corner_radius_bottom_left = 8
corner_radius_bottom_right = 8

[node name="Teste" type="Node2D"]
script = ExtResource("1")
fases = Array[String](${JSON.stringify(scenes)})
inicial = ${index}
[node name="Sinais" type="Node2D" parent="."]
z_index = 5
[node name="Jogador" type="CharacterBody2D" parent="." groups=["jogador"]]
z_index = 6
[node name="Colisao" type="CollisionShape2D" parent="Jogador"]
[node name="Arte" type="Sprite2D" parent="Jogador"]
material = SubResource("realce")
centered = false
[node name="Camera" type="Camera2D" parent="."]
script = ExtResource("2")
[node name="Painel" type="CanvasLayer" parent="."]
[node name="Texto" type="Label" parent="Painel"]
offset_left = 15.0
offset_top = 14.0
theme_override_styles/normal = SubResource("placa")
theme_override_font_sizes/font_size = 16`;
}

function validate(levels,encode,gruta){
 for(const lv of levels){
  const starts=lv.mk.filter(m=>m.t==='inicio');
  if(starts.length!==1)throw Error(lv.nome+' · coloque exatamente um marcador Início para testar com F5.');
  const m=starts[0];
  if(!Number.isInteger(m.c)||!Number.isInteger(m.r)||m.c<0||m.c>=lv.cols||m.r<0||m.r>=lv.rows)
   throw Error(lv.nome+' · mova o Início para dentro da fase.');
  if(lv.gruta){
   const problem=gruta.error(encode(lv),lv.gruta);
   if(problem)throw Error(lv.nome+' · '+problem);
  }
 }
}
async function sprite(id){
 const response=await fetch('playassets/'+id+'.webp');
 if(!response.ok)throw Error(id);
 return new Uint8Array(await response.arrayBuffer());
}
const outline=`shader_type canvas_item;
void fragment() {
 vec4 original = texture(TEXTURE, UV);
 float inner = 0.0;
 float outer = 0.0;
 for(int i = 0; i < 8; i++) {
  float angle = float(i) * 0.78539816;
  vec2 d = vec2(cos(angle),sin(angle)) * TEXTURE_PIXEL_SIZE;
  inner = max(inner,texture(TEXTURE,UV+d*2.65).a);
  outer = max(outer,texture(TEXTURE,UV+d*5.2).a);
 }
 vec3 edge = mix(vec3(0.05,0.12,0.21),vec3(1.0,0.97,0.76),inner);
 COLOR = vec4(mix(edge,original.rgb*1.04,original.a),max(original.a,max(inner,outer)));
}`;
async function files({prefix,kit,index,skin,read=sprite}){
 const text=root.CaveGodot.text;
 const scenes=kit.filter(f=>f.name.startsWith(prefix+'/fases/')&&f.name.endsWith('.tscn')).map(f=>'res://'+f.name);
 if(!scenes[index])throw Error('Fase inicial ausente no pacote.');
 const poses=[skin.idle,...skin.run,skin.jump,skin.fall];
 const headers=[
  'const POSES = ['+poses.map(id=>'preload("res://teste/arte/'+id+'.webp")').join(', ')+']',
  'const RITMO = '+skin.framesPerTile,
  'const TAMANHO = Vector2('+skin.width+', '+skin.height+')',
  'const PE = Vector2('+skin.feet.join(', ')+')'
 ];
 const images=await Promise.all(poses.map(async id=>{
  try{
   const data=await read(id);
   if(data.length<12||String.fromCharCode(...data.slice(8,12))!=='WEBP')throw Error(id);
   return {name:'teste/arte/'+id+'.webp',data};
  }catch{throw Error('Falha ao carregar '+id+'.webp. Abra o Studio pelo site ou por um servidor local e tente novamente.')}
 }));
 return [
  text('project.godot',project),text('teste/iniciar.tscn',start(scenes,index)),
  text('teste/controle.gd',controller.replace('extends Node2D','extends Node2D\n'+headers.join('\n'))),
  text('teste/camera.gd',camera),text('teste/contorno.gdshader',outline),...images,
  text('LEIA-ME.txt',`Caveaust Studio • Projeto de teste para Godot 4.3+
Extraia em uma pasta vazia. Importe project.godot e aguarde a importação das imagens.
F5 executa teste/iniciar.tscn e abre a fase selecionada no Studio.
Edite as cenas em ${prefix}/fases/, salve e pressione F5 para testar as mudanças.
O marcador Início fica no centro da célula. Os pés nascem meia célula abaixo.
A/D ou setas movem. Espaço pula. Pressione outra vez no ar para o segundo salto.
↓ + Espaço desce por passarelas. E usa passagens e ativa elevadores vinculados próximos à comporta.
R volta ao último checkpoint. Home reinicia a fase. PgUp/PgDn trocam de fase. H oculta o painel.
As bandeiras ficam verdes ao alcançar um checkpoint ou a chegada.
O ensaio testa geometria, deslocamento e enquadramento, incluindo o impulso do pisão nos siris.
Dano, inventário, missões e coleta ficam fora do ensaio.
A picareta de teste está habilitada. Para testar a entrada trancada, desmarque Picareta de Teste no nó Teste.
Nesse mesmo nó você pode desativar o pulo duplo e mudar o índice inicial, contado a partir de zero.
Para integrar ao seu jogo, copie apenas ${prefix}/ para res://. Não substitua seu project.godot.
As alterações feitas no Godot não voltam automaticamente para o Studio. Guarde ${prefix}/projeto.json.`)
 ];
}
root.CaveGodotTest={validate,files};
})(typeof window==='undefined'?globalThis:window);
