extends SceneTree
func _initialize():
 call_deferred("run")
func run():
 var scene=load("res://jogar.tscn")
 var path=[3.6,8.03,11.82,16.5,22.1,26.18,32.6,37.08,42.1,50.48,57.71,62.12,65.54,68.86,73.6,78.1,82.84,89.64]
 var stage=scene.instantiate()
 root.add_child(stage)
 stage.set_physics_process(false)
 var ticks=0
 for i in 1600:
  await physics_frame
  var p=stage.player
  if p.is_on_floor() and path.size() and p.position.x/96>=path[0]:
   path.pop_front()
   ticks=30
   print("salto ",p.position/96)
  stage.advance(1.0/60,1.0,ticks>0,false)
  ticks-=1
  if stage.won or stage.deaths:break
 print("won=",stage.won," diamonds=",stage.gems," deaths=",stage.deaths," checkpoint=",stage.saved," at ",stage.player.position/96)
 quit(0 if stage.won and stage.gems==3 and stage.deaths==0 and stage.saved else 1)
