extends SceneTree
func _initialize():
 call_deferred("run")

func run():
 var scene=load("res://jogar.tscn")
 var high=[3.6,8.03,11.82,16.5,22.1,26.18,32.6,37.08,42.1,50.48,57.71,62.12,65.54,68.86,73.6,78.1,82.84,89.64]
 var low=[3.6,8.03,11.82,[16.2,3],[19.5,9],[23.3,5],[27.4,4],32.4,37.09,42.1,50.48,57.71,62.12,[65.54,4],69,73.6,78.1,82.84,89.64]
 var ok=true
 for route in [high,low]:
  var stage=scene.instantiate()
  stage.persist=false
  root.add_child(stage)
  stage.set_physics_process(false)
  var path=route.duplicate()
  var ticks=0
  for i in 1600:
   await physics_frame
   var p=stage.player
   if p.is_on_floor() and path.size():
    var item=path[0]
    var target=item[0] if item is Array else item
    if p.position.x/96>=target:
     path.pop_front()
     ticks=item[1] if item is Array else 30
   stage.advance(1.0/60,1.0,ticks>0,false,i%13==0)
   ticks-=1
   if stage.won or stage.deaths:break
  print("won=",stage.won," crystals=",stage.gems," deaths=",stage.deaths," checkpoint=",stage.saved," at ",stage.player.position/96," remaining ",path)
  print("crates=",stage.broken," diamond=",stage.diamond," complete=",stage.complete)
  var all_goals=route==high
  ok=ok and stage.crates.size()==8 and stage.diamond==all_goals and stage.complete==all_goals
  ok=ok and stage.won and stage.gems==(3 if route==high else 1) and stage.deaths==0 and stage.saved
  stage.queue_free()
  await process_frame
 var stage=scene.instantiate()
 stage.persist=false
 root.add_child(stage)
 stage.set_physics_process(false)
 var total=0
 for boat in stage.get_node("Fase/Objetos").get_children():
  if not boat is AnimatableBody2D:continue
  total+=1
  stage.player.position=boat.position+Vector2.UP*145
  stage.player.velocity=Vector2.ZERO
  var worst:=0.0
  var lo:=1000.0
  var hi:=0.0
  for i in 480:
   await physics_frame
   stage.advance(1.0/60,0.0,false,false)
   if i<40:continue
   var y=stage.player.position.y
   hi=maxf(y,hi)
   lo=minf(y,lo)
   worst=maxf(worst,absf(y-boat.position.y+96*.775))
  print("deck ",boat.position.x/96," travel ",hi-lo," drift ",worst)
  ok=ok and hi-lo>10 and worst<1.2
 quit(0 if ok and total==5 else 1)
