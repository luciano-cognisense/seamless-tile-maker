// Native Godot 4.3+ level files. No _ready builder: painting and moving instances is non-destructive.
(function(root){
'use strict';
const q=JSON.stringify, num=x=>Math.round(x*10000)/10000,vec=(x,y)=>'Vector2('+num(x)+', '+num(y)+')';
const text=(name,s)=>({name,data:new TextEncoder().encode(s+'\n')});
function packed(tiles){
 const values=[0,0];
 for(const [c,r,x,y] of tiles)for(const n of [c,r,0,x,y,0])values.push(n&255,(n>>8)&255);
 return 'PackedByteArray('+values.join(', ')+')';
}
function prefab(prefix,it){
 const id=it.id,lines=['[gd_scene format=3]','[ext_resource type="Texture2D" path="res://'+prefix+'/objetos/'+id+'.png" id="img"]'];
 const anim=it.frames>1;
 if(anim){
  const frames=[];
  for(let i=0;i<it.frames;i++){
   lines.push('[sub_resource type="AtlasTexture" id="fr'+i+'"]','atlas = ExtResource("img")','region = Rect2('+[i*it.fw,0,it.fw,it.fh].join(', ')+')');
   frames.push('{"duration": 1.0, "texture": SubResource("fr'+i+'")}');
  }
  lines.push('[sub_resource type="SpriteFrames" id="anim"]','animations = [{"frames": ['+frames.join(', ')+'], "loop": true, "name": &"default", "speed": '+Number(it.fps||6)+'}]');
 }
 lines.push('[node name="'+id+'" type="Node2D" groups=['+q('obj_'+(it.grupo||it.cat))+']]','metadata/arte = '+q(id),'[node name="Arte" type="'+(anim?'AnimatedSprite2D':'Sprite2D')+'" parent="."]','centered = false','offset = '+vec(-it.anc[0],-it.anc[1]));
 lines.push(anim?'sprite_frames = SubResource("anim")\nautoplay = "default"':'texture = ExtResource("img")');
 return text(prefix+'/objetos/'+id+'.tscn',lines.join('\n'));
}
const liftScript=`extends AnimatableBody2D
## Ligue o sinal de abertura da comporta a ativar(). Sem vínculo, inicia automaticamente.
@export var percurso: float = 288.0
@export var periodo: float = 8.0
@export var ativo: bool = true
@export var comporta: NodePath
var tempo := 0.0
@onready var origem := position
func ativar() -> void:
 ativo = true
func _physics_process(delta: float) -> void:
 if ativo:
  tempo += delta
  position = origem + Vector2.UP * percurso * (0.5 - 0.5 * cos(TAU * tempo / maxf(periodo, 0.1)))`;
const movingScript=`extends AnimatableBody2D
## O percurso é um deslocamento em pixels. O período inclui ida e volta.
@export var deslocamento := Vector2(384, 0)
@export var periodo := 8.0
@export var automatico := true
var sinal := false
var tempo := 0.0
@onready var origem := position
func definir_sinal(valor: bool) -> void:
 sinal = valor
func _physics_process(delta: float) -> void:
 if automatico or sinal:
  tempo = fposmod(tempo + delta, maxf(periodo, 0.1))
  position = origem + deslocamento * (0.5 - 0.5 * cos(TAU * tempo / maxf(periodo, 0.1)))
 queue_redraw()
func _draw() -> void:
 var u := float(get_node("../../frente").tile_set.tile_size.x)
 var a := origem - position + Vector2(0, u * 0.16)
 draw_line(a, a + deslocamento, Color("#263a46"), u * 0.065, true)
 draw_line(a, a + deslocamento, Color("#d5b07e"), u * 0.022, true)
`;
function scene({patrols,tide,farol,lv,prefix,key,T,layers,map,order,water,par,lights,horizon,caveImage}){
 const res=[],subs=[],nodes=[],seen=new Map();
 function ref(type,file){
  if(!seen.has(file)){const id='r'+seen.size;seen.set(file,id);res.push('[ext_resource type="'+type+'" path="res://'+prefix+'/'+file+'" id="'+id+'"]')}
  return 'ExtResource("'+seen.get(file)+'")';
 }
 const tileset=ref('TileSet','tileset.tres');
 nodes.push('[node name="'+key+'" type="Node2D"]','metadata/nome = '+q(lv.nome),'metadata/tamanho = Vector2i('+lv.cols+', '+lv.rows+')');
 if(lv.zonasCamera?.length)nodes.push('metadata/camera_zonas = '+JSON.stringify(lv.zonasCamera));
 if(lv.camera)nodes.push('metadata/camera_zoom = '+num(lv.camera.zoom),'metadata/camera_ancora = '+vec(lv.camera.x,lv.camera.y),'metadata/camera_vertical = '+q(lv.camera.vertical));
 if(tide)nodes.push('script = '+ref('Script','mare.gd'),'metadata/costa = true','metadata/linha_agua = '+(farol?22.66:7.66));
 if(lv.gruta){
  const g=lv.gruta;
  nodes.push('metadata/limite_gruta = '+num(g.seam),'[node name="Gruta" type="Node2D" parent="."]','metadata/exige_picareta = '+g.requires.tools.includes('pickaxe'));
  if(caveImage)nodes.push('[node name="Fundo" type="Sprite2D" parent="Gruta"]','z_index = -6','centered = false',
   'texture = '+ref('Texture2D',caveImage.path),'position = '+vec(g.seam*T,0),'scale = '+vec(caveImage.scale,caveImage.scale));
  subs.push('[sub_resource type="Gradient" id="penumbra"]','offsets = PackedFloat32Array(0, 0.50, 1)',
   'colors = PackedColorArray(0.027, 0.075, 0.122, 0.82, 0.047, 0.137, 0.192, 0.23, 0.02, 0.075, 0.118, 0.55)',
   '[sub_resource type="GradientTexture2D" id="sombra"]','gradient = SubResource("penumbra")','fill_to = Vector2(0, 1)','width = 4','height = 256');
  nodes.push('[node name="Sombra" type="Sprite2D" parent="Gruta"]','z_index = 3','centered = false','texture = SubResource("sombra")',
   'position = '+vec(g.seam*T,0),'scale = '+vec((lv.cols-g.seam)*T/4,lv.rows*T/256));
  for(const k of ['entrada','destino','saida','retorno']){
   nodes.push('[node name="'+k+'" type="Marker2D" parent="Gruta" groups=["gruta_'+k+'"]]','position = '+vec(g[k].x*T,g[k].y*T));
  }
 }
 if(par){
  const folder=lv.marAberto?'mar':'fundo',h=horizon*T,scale=par.layers[0]?.sp.sy?1:Math.max(1,Math.min(3.2,h*.85/(640*T/96)));
  nodes.push('[node name="Paisagem" type="Node2D" parent="."]','z_index = -100');
  subs.push('[sub_resource type="Gradient" id="sky"]','colors = PackedColorArray('+par.bg.map(hex=>[1,3,5].map(i=>num(parseInt(hex.slice(i,i+2),16)/255)).join(', ')+', 1').join(', ')+')','[sub_resource type="GradientTexture2D" id="skyTex"]','gradient = SubResource("sky")','fill_to = Vector2(0, 1)','width = 4','height = 256');
  nodes.push('[node name="Ceu" type="Sprite2D" parent="Paisagem"]','centered = false','texture = SubResource("skyTex")','scale = '+vec(lv.cols*T/4,lv.rows*T/256));
  par.layers.forEach(({canvas,sp},i)=>{
   const n='Plano_'+i,tex=ref('Texture2D',folder+'/camada_'+String(i).padStart(2,'0')+'.png'),height=canvas.height*scale;
   nodes.push('[node name="'+n+'" type="Parallax2D" parent="Paisagem"]','scroll_scale = '+vec(sp.sp,sp.sy??1),'repeat_size = '+vec(canvas.width*scale,0),'repeat_times = 3','[node name="Arte" type="Sprite2D" parent="Paisagem/'+n+'"]','centered = false','texture = '+tex,'scale = '+vec(scale,scale),'position = '+vec(0,sp.top?0:h+height*(1-(sp.base||.8))*.35-height));
   // Continue the upper row of the painted sky when the camera rises above the map.
   if(tide&&sp.top)nodes.push('[node name="CeuAlto" type="Sprite2D" parent="Paisagem/'+n+'"]','centered = false',
    'texture = '+tex,'region_enabled = true','region_filter_clip_enabled = true','region_rect = Rect2(0, 0, '+canvas.width+', 1)',
    'position = '+vec(0,-5*T),'scale = '+vec(scale,5*T));
  });
 }
 function layer(name,tiles,z,visual=false){
  nodes.push('[node name="'+name+'" type="TileMapLayer" parent="."]','z_index = '+z,'tile_set = '+tileset,'tile_map_data = '+packed(tiles));
  if(visual)nodes.push('collision_enabled = false','modulate = Color(1, 1, 1, 0.32)');
 }
 layer('agua',layers.agua,-4);layer('fundo',layers.fundo,-2);layer('frente',layers.frente,1);
 if(water)layer('agua_visual',layers.agua,3,true);
 nodes.push('[node name="Objetos" type="Node2D" parent="."]');
 const names=order.map((o,i)=>o.id+'_'+(i+1));
 order.forEach((o,i)=>{
  const it=map.get(o.id),name=names[i],pickup=lv.gruta&&o.x>=lv.gruta.seam&&['cv_cristal','moeda','diamante'].includes(o.id);
  const z=pickup?4:({atras:-5,meio:0,frente:2})[o.z||it.z]??0;
  const floating=tide&&['enseada_barco','enseada_coral'].includes(o.id);
  const art=ref('PackedScene','objetos/'+o.id+'.tscn'),lift=o.id==='cv_elevador',moving=o.id==='cv_moving',body=lift||moving||o.hit,route=moving?root.CaveTools.movingRoute(o,lv.cols,lv.rows,lv.gruta?.seam??lv.cols):null;
  const group=o.g?' groups=['+q('montagem_'+o.g)+']':'';
  nodes.push('[node name="'+name+'" '+(body?'type="'+(lift||moving||floating?'AnimatableBody2D':'StaticBody2D')+'"':'instance='+art)+' parent="Objetos"'+group+']','position = '+vec((route?.x0??o.x)*T,(route?.y0??o.y)*T),'z_index = '+z);
  if(patrols?.has(o))nodes.push('metadata/patrulha = '+q(patrols.get(o)));
  if(['cv_stone','cv_target','cv_shutter','cv_caixa','cv_fragile','cv_moving','cv_plate','cv_hazard'].includes(o.id))nodes.push('metadata/mecanismo = '+q(o.id),'metadata/canal = '+q(root.CaveTools.channel(o)));
  if(['cv_shutter','cv_moving','cv_hazard'].includes(o.id)){const c=root.CaveTools.receiverConfig(o);nodes.push('metadata/canais = '+q(c.signalChannels),'metadata/regra = '+q(c.signalMode),'metadata/quantidade = '+c.signalCount);}
  if(o.id==='cv_target')nodes.push('metadata/modo = '+q(root.CaveTools.mode(o)),'metadata/duracao = '+num(root.CaveTools.duration(o)));
  if(o.id==='cv_plate'){const c=root.CaveTools.plateConfig(o);nodes.push('metadata/ator = '+q(c.plateActor),'metadata/retencao = '+num(c.plateHold));}
  if(o.id==='cv_hazard'){const c=root.CaveTools.hazardConfig(o);nodes.push('metadata/jato = '+q(c));}
  if(o.id==='cv_fragile')nodes.push('metadata/resistencia = '+root.CaveTools.strength(o));
  if(patrols?.get(o)?.kind&&!body)nodes.push("script = "+ref('Script','objetos/fauna.gd'),"tile = "+num(T));
  if(o.f&&!moving)nodes.push('scale = Vector2(-1, 1)');
  if(body){
   if(lift){
    const gate=order.findIndex(a=>a.id==='comporta'&&a.uid&&a.uid===o.link);
    nodes.push('script = '+ref('Script','objetos/elevador.gd'),'percurso = '+num((o.travel||3)*T),'periodo = '+(o.period||8),'ativo = '+(gate<0));
    if(gate>=0)nodes.push('comporta = NodePath("../'+names[gate]+'")');
   }
   if(moving)nodes.push('script = '+ref('Script','objetos/plataforma_movel.gd'),'deslocamento = '+vec(route.dx*T,route.dy*T),'periodo = '+num(route.movePeriod),'automatico = '+(route.moveTrigger==='always'));
   const b=lift||moving?{w:1.6,h:.15,x:0,y:.075,kind:'oneway'}:o.hit;
   subs.push('[sub_resource type="RectangleShape2D" id="rect'+i+'"]','size = '+vec(b.w*T,b.h*T));
   nodes.push('[node name="Visual" parent="Objetos/'+name+'" instance='+art+']','[node name="Colisao" type="CollisionShape2D" parent="Objetos/'+name+'"]','position = '+vec(b.x*T,b.y*T),'shape = SubResource("rect'+i+'")','one_way_collision = '+(b.kind==='oneway'));
  }
 });
 nodes.push('[node name="Marcadores" type="Node2D" parent="."]');
 lv.mk.forEach((m,i)=>nodes.push('[node name="'+m.t+'_'+i+'" type="Marker2D" parent="Marcadores" groups=['+q('marcador_'+m.t)+']]','position = '+vec((m.c+.5)*T,(m.r+.5)*T)));
 if(lights.length)nodes.push('[node name="Iluminacao" type="Node2D" parent="."]','z_index = 4');
 lights.forEach((f,i)=>{const [,x,y]=f.name.match(/_(\d+)_(\d+)\.png$/);nodes.push('[node name="Luz_'+i+'" type="Sprite2D" parent="Iluminacao"]','texture = '+ref('Texture2D',f.name.slice(prefix.length+1)),'centered = false','position = '+vec(x*2,y*2),'scale = Vector2(2, 2)')});
 return text(prefix+'/fases/'+key+'.tscn',['[gd_scene format=3]',...res,...subs,...nodes].join('\n'));
}
const hoistScript=liftScript+`
  queue_redraw()
func _draw():
 var u:=float(get_node("../../frente").tile_set.tile_size.x)
 for dx in [-.68,.68]:
  var a:=Vector2(float(dx)*u,origem.y-position.y-percurso-1.7*u)
  var b:=Vector2(a.x,-.13*u)
  draw_line(a,b,Color("#452039"),.062*u,true)
  draw_line(a,b,Color("#ffbf69"),.025*u,true)`;
const faunaScript=`extends Node2D
## Alvo com origem nos pés, atribuído pelo jogo ou pelo grupo "jogador".
## O receptor decide como tratar dano, proteção e pisão.
signal contato(alvo: Node2D, pisao: bool)
@export var jogador: Node2D
@export var tile: float = 96.0
var fase := "patrol"
var tempo := 0.0
var relogio := 0.0
var sentido := 1
var inicio := 0.0
var atingiu := false
var anterior := INF
var cfg: Dictionary
var peixe := false
var arte: AnimatedSprite2D

func _ready() -> void:
 cfg = get_meta("patrulha", {})
 if cfg.is_empty() or not cfg.enabled:
  visible = false
  set_physics_process(false)
  return
 arte = get_node("Arte") as AnimatedSprite2D
 peixe = cfg.kind == "fish"
 sentido = int(cfg.dir)
 if peixe:
  arte.pause()
  arte.frame = 0

func _physics_process(delta: float) -> void:
 if not is_instance_valid(jogador):
  jogador = get_tree().get_first_node_in_group("jogador") as Node2D
 var alvo := Vector2(INF, INF)
 if is_instance_valid(jogador):
  alvo = get_parent().to_local(jogador.global_position) / tile
 var pos := position / tile
 var dt := minf(delta, 0.05)
 relogio += dt
 var base := float(cfg.baseY)
 match fase:
  "patrol":
   pos.x += sentido * float(cfg.speed) * dt
   if pos.x >= cfg.hi or pos.x <= cfg.lo:
    pos.x = clampf(pos.x, cfg.lo, cfg.hi)
    sentido *= -1
   pos.y = base + (0.06 * sin(relogio*4.0) if peixe else 0.10 * sin(relogio*5.0))
   if absf(alvo.x-pos.x) <= cfg.sense and absf(alvo.y-base) <= cfg.vertical:
    fase = "warning"
    tempo = cfg.warning
    sentido = -1 if alvo.x < pos.x else 1
    pos.y = base
  "warning":
   tempo -= dt
   if tempo <= 0:
    fase = "attack"
    tempo = 0
    inicio = pos.x
    atingiu = false
  "attack":
   tempo += dt
   var u := minf(tempo / 0.9, 1.0)
   pos.x = clampf(inicio + sentido * float(cfg.speed) * u, cfg.lo, cfg.hi)
   pos.y = base + (-1 if peixe else 1) * float(cfg.reach) * sin(PI * u)
   if u >= 1.0:
    fase = "recover"
    tempo = cfg.cooldown
    pos.y = base
  "recover":
   tempo -= dt
   if tempo <= 0:
    fase = "patrol"
 position = pos * tile
 arte.flip_h = sentido != int(cfg.dir)
 if peixe:
  arte.frame = 2 if fase == "attack" else (1 if fase == "warning" else 0)
 arte.rotation = (sentido * int(cfg.dir) * (-0.92 if peixe else 0.5) * cos(PI * tempo / 0.9)) if fase == "attack" else 0.0
 arte.modulate.a = 0.65 if fase == "recover" else 1.0
 queue_redraw()
 if fase == "attack" and not atingiu and absf(alvo.x-pos.x)<0.51 and alvo.y>pos.y-0.25 and alvo.y-0.78<pos.y+0.25:
  atingiu = true
  contato.emit(jogador, alvo.y>anterior and anterior<=pos.y-0.15)
 anterior = alvo.y

func _draw() -> void:
 if fase == "warning":
  var centro := Vector2.UP * tile * 0.82
  draw_circle(centro, tile * 0.17, Color("#221937"))
  draw_arc(centro, tile * 0.17, -PI/2, PI*(1.5 - 2*tempo/float(cfg.warning)), 24, Color("#ffe475"), 3.0, true)
  draw_line(centro + Vector2.UP*tile*0.10, centro, Color.WHITE, tile*0.045)
  draw_circle(centro + Vector2.DOWN*tile*0.07, tile*0.024, Color.WHITE)
`;
root.CaveGodot={faunaScript,prefab,scene,text,liftScript,hoistScript,movingScript};
})(typeof window==='undefined'?globalThis:window);
