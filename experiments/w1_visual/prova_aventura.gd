extends SceneTree

func _initialize():
 call_deferred("run")

func reset_at(scene,x,y):
 scene.player.position=Vector2(x,y)*96
 scene.player.velocity=Vector2.ZERO
 scene.follow_camera(0,true)
 for i in 4:
  await physics_frame
  scene.advance(1.0/60,0,false,false)

func run():
 var stage=load("res://outra.tscn").instantiate()
 root.add_child(stage)
 stage.set_physics_process(false)
 if not stage.lighthouse or stage.inventory!=0:
  quit(1);return
 await reset_at(stage,41.38,14)
 var ok=true
 await reset_at(stage,65,4)
 var fixed=stage.view_origin
 await reset_at(stage,68,4)
 ok=ok and fixed.is_equal_approx(stage.view_origin) and abs(stage.zoom_now-1.08)<.001
 print("Fixed room: ",ok)
 await reset_at(stage,41.38,14)
 var saw_roll:=false
 for cycle in 3:
  var top=14.0
  stage.manual_zoom=true
  stage.zoom_level=[9,13,10][cycle]
  for i in 115:
   await physics_frame
   var jump=i<28 or (cycle>=1 and i>28 and (i<51 or (cycle==2 and i>51)))
   stage.advance(1.0/60,0,jump,false)
   if stage.spin>0 and absf(stage.sprite.rotation)>1.5:saw_roll=true
   top=minf(top,stage.player.position.y/96)
   var feet=stage.player.position.y/96-stage.view_origin.y
   ok=ok and feet>1.46 and feet<9/stage.zoom_now
  print("test ",cycle," height=",14-top," inventory=",stage.inventory)
  ok=ok and stage.inventory==mini(cycle,1) and absf((14-top)-(2.42 if cycle==0 else 4.08))<.06
 print("Double jump rotation: ",saw_roll)
 ok=ok and saw_roll
 stage.queue_free()
 await process_frame
 stage=load("res://jogar.tscn").instantiate()
 root.add_child(stage)
 stage.set_physics_process(false)
 ok=ok and stage.inventory==1 and not stage.lighthouse
 await reset_at(stage,2.45,6)
 ok=ok and stage.shield==1
 await reset_at(stage,46.96,6)
 ok=ok and abs(stage.zoom_now-1.12)<.001
 stage.advance(1.0/60,0,false,false,true)
 ok=ok and stage.inventory==2
 await reset_at(stage,74.1,6)
 stage.advance(1.0/60,0,false,false,true)
 ok=ok and stage.inventory==3
 print("Combined game: saved ore, shield, craft and pearl: ",ok)
 quit(0 if ok else 1)
