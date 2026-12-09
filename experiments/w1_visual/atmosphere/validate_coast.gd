extends SceneTree
# Integration test of actual editor-generated level, assets, TileSet and background script.
func _initialize() -> void:
	call_deferred("run")

func fail(msg: String) -> void:
	push_error(msg)
	quit(1)

func run() -> void:
	var scene := load("res://m1_costa/fase_costa.tscn") as PackedScene
	if scene == null:
		fail("Level failed to load")
		return
	var level := scene.instantiate()
	root.add_child(level)
	await process_frame
	var water := level.get_node_or_null("agua") as TileMapLayer
	var overlay := level.get_node_or_null("agua_visual") as TileMapLayer
	if water == null or overlay == null:
		fail("Water or overlay missing")
		return
	if overlay.collision_enabled or overlay.get_used_cells().size() != water.get_used_cells().size():
		fail("Overlay must match water cells visually, without collision")
		return
	var source := water.tile_set.get_source(0) as TileSetAtlasSource
	for row in range(6, 10):
		var coord := water.get_cell_atlas_coords(Vector2i(4,row))
		if source.get_tile_animation_frames_count(coord) != 4 or source.get_tile_animation_columns(coord) != 4:
			fail("Water animation frames not exported")
			return
		if overlay.get_cell_atlas_coords(Vector2i(4,row)) != coord:
			fail("Overlay atlas coordinates differ")
			return
	var layers := 0
	var props := 0
	for n in level.get_children():
		if n is ParallaxBackground:
			for child in n.get_children():
				if child is ParallaxLayer:
					layers += 1
					if child.get_child_count() != 1 or not child.get_child(0).texture:
						fail("Missing parallax texture")
						return
		elif n is AnimatedSprite2D:
			props += 1
	if layers != 6 or props != 48:
		fail("Unexpected layer or sprite count: %s / %s" % [layers, props])
		return
	print("PASS Godot coastal level: ",layers," parallax layers, ",props," objects, ",water.get_used_cells().size()," water cells; 4 animation frames per band; visual overlay collision disabled")
	quit(0)
