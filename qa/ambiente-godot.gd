# Copie este script para a raiz do ZIP F5 do Circuito Ambiental e execute:
# godot --headless --path . -s ambiente-godot.gd
extends SceneTree
func _initialize():
 call_deferred("test")
func test():
 var scene = load("res://teste/iniciar.tscn").instantiate()
 root.add_child(scene)
 await process_frame
 scene.set_physics_process(false)
 var placas = scene.mecanismos.filter(func(o): return o.get_meta("mecanismo") == "cv_plate")
 var jatos = scene.mecanismos.filter(func(o): return o.get_meta("mecanismo") == "cv_hazard")
 var grades = scene.mecanismos.filter(func(o): return o.get_meta("mecanismo") == "cv_shutter")
 var alvos = scene.mecanismos.filter(func(o): return o.get_meta("mecanismo") == "cv_target")
 assert(placas.size() == 3 and jatos.size() == 3 and grades.size() == 2)
 var siri = scene.siris[0]
 scene.impacto(Vector2(12.15, 6))
 for i in range(110):
  scene.patrulhar(1.0/60, scene.corpo.position / scene.t)
  scene.atualizar_mecanismos(1.0/60)
 assert(scene.avaliar_sinais(grades[1]).sinal)
 siri.no.hide()
 for i in range(320):
  scene.atualizar_mecanismos(1.0/60)
 assert(not scene.avaliar_sinais(grades[1]).sinal)
 scene.ativar_interruptor(alvos[0])
 scene.atualizar_mecanismos(0.016)
 assert(jatos[1].get_meta("estado_jato") == "disabled")
 for i in range(490):
  scene.atualizar_mecanismos(1.0/60)
 assert(jatos[1].get_meta("estado_jato") == "safe")
 jatos[0].set_meta("relogio", 3.0)
 scene.atualizar_mecanismos(0.1)
 assert(jatos[0].get_meta("estado_jato") == "warning")
 scene.corpo.position = jatos[0].position
 jatos[0].set_meta("relogio", 4.0)
 scene.atualizar_mecanismos(0.1)
 assert(scene.toque_jato())
 print("Godot: placas, siri, retenção, grade, interruptor, jato, aviso, bloqueio e contato")
 quit()
