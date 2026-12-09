extends SceneTree
func _initialize() -> void:
	call_deferred("run")
func fail(msg: String) -> void:
	push_error(msg)
	quit(1)
func run() -> void:
	var scene := load("res://m1_costa/fase_mercado.tscn") as PackedScene
	if scene == null:
		fail("Cannot open market scene")
		return
	var level := scene.instantiate()
	root.add_child(level)
	await process_frame
	var deck := level.get_node("frente") as TileMapLayer
	if deck.get_used_cells().size() != 63:
		fail("Expected 63 platform cells")
		return
	var source := deck.tile_set.get_source(0) as TileSetAtlasSource
	for c in deck.get_used_cells():
		var tile := source.get_tile_data(deck.get_cell_atlas_coords(c), 0)
		if tile.get_collision_polygons_count(0) != 1 or not tile.is_collision_polygon_one_way(0, 0):
			fail("Platform collision changed")
			return
	var count := 0
	var fore := 0
	var last_y := -INF
	for n in level.get_children():
		if n is AnimatedSprite2D:
			count += 1
			if not n.sprite_frames.get_frame_texture("default", 0):
				fail("Missing texture")
				return
			if n.position.y < last_y:
				fail("Sprite depth order incorrect")
				return
			last_y = n.position.y
			if n.z_index == 2:
				fore += 1
	if count != 83 or fore != 46:
		fail("Unexpected object counts: %s / %s" % [count, fore])
		return
	var water := level.get_node("agua") as TileMapLayer
	var overlay := level.get_node("agua_visual") as TileMapLayer
	if overlay.collision_enabled or water.get_used_cells().size() != overlay.get_used_cells().size():
		fail("Water overlay altered physics")
		return
	print("PASS Godot market: ",count," sprites, ",fore," front-placement sprites, 63 one-way tiles and matched water overlay")
	quit(0)
