extends SceneTree
func _initialize():
 call_deferred("run")

func run():
 var scene=load("res://jogar.tscn")
 var routes=JSON.parse_string(FileAccess.get_file_as_string("res://routes.json"))
 var ok=true
 for route in routes:
  var stage=scene.instantiate()
  stage.persist=false
  root.add_child(stage)
  stage.set_physics_process(false)
  var i=0
  var jump=0
  var trigger=false
  var ticks=0
  var lifts=[]
  for node in stage.get_node("Fase/Objetos").get_children():
   if node is AnimatableBody2D:lifts.append(node)
  lifts.sort_custom(func(a,b):return a.position.x<b.position.x)
  for tick in 3200:
   await physics_frame
   var p=stage.player
   var target=route[i]
   var x=target[0]
   var y=target[1]
   var kind=int(target[2]) if target.size()>=3 else 0
   var e=lifts[0] if x<40 else lifts[1]
   if not trigger and p.is_on_floor():
    if kind in [0,1,4] or (kind==2 and e.position.y/96>target[3]) or (kind==3 and e.position.y/96<target[3]):
     trigger=true
     jump=24 if kind else 0
   var dx=x-(p.position.x+p.velocity.x*.053)/96
   stage.advance(1.0/60,signf(dx) if trigger and absf(dx)>.07 else 0.0,jump>0,kind==4 and jump>0,tick%13==0)
   jump-=1
   if trigger and p.is_on_floor() and absf(x-p.position.x/96)<.15 and (kind==2 or absf(p.position.y/96-y)<.08):
    i+=1
    trigger=false
    jump=0
   ticks=tick
   if stage.won or stage.deaths or i==route.size():break
  print("tick=",ticks," step=",i," won=",stage.won," crystals=",stage.gems," deaths=",stage.deaths," checkpoint=",stage.saved," at ",stage.player.position/96)
  print("crates=",stage.broken," diamond=",stage.diamond," complete=",stage.complete)
  var all_goals=route==routes[1]
  ok=ok and stage.crates.size()==8 and stage.diamond==all_goals and stage.complete==all_goals
  ok=ok and stage.won and stage.gems==(2 if route==routes[0] else 3) and not stage.deaths and stage.saved
  stage.back()
  ok=ok and stage.player.position==Vector2(37.5,14)*96
  stage.queue_free()
  await process_frame
 quit(0 if ok else 1)
