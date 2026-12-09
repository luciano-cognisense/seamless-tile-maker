extends SceneTree
# Run in generated test project with the exported TileSet and runs.json.
func _initialize() -> void:
	call_deferred("run")

func fail(msg: String) -> void:
	push_error(msg)
	quit(1)

func run() -> void:
	var tileset := load("res://m1_costa/tileset.tres") as TileSet
	if tileset == null:
		fail("TileSet failed to load")
		return
	var runs = JSON.parse_string(FileAccess.get_file_as_string("res://runs.json"))
	var source := tileset.get_source(0) as TileSetAtlasSource
	for run_data in runs:
		var count: int = run_data.n
		var map := TileMapLayer.new()
		map.tile_set = tileset
		for i in range(count):
			var coord := Vector2i(int(run_data.cells[i][0]), int(run_data.cells[i][1]))
			var tile := source.get_tile_data(coord, 0)
			if tile == null or not tile.is_collision_polygon_one_way(0, 0):
				fail("Missing one-way collision")
				return
			map.set_cell(Vector2i(i, 0), 0, coord)
		root.add_child(map)
		var body := CharacterBody2D.new()
		var shape := CollisionShape2D.new()
		var rect := RectangleShape2D.new()
		rect.size = Vector2(18, 32)
		shape.shape = rect
		body.add_child(shape)
		root.add_child(body)
		body.position = Vector2(48, -80)
		await physics_frame
		await physics_frame
		# Drop from above.
		for i in range(90):
			await physics_frame
			body.velocity.y += 900.0 / 60.0
			body.move_and_slide()
			if body.is_on_floor():
				break
		if not body.is_on_floor():
			fail("Body did not land")
			return
		# Cross every internal seam; stop before the far end.
		while body.position.x < count * 96.0 - 48.0:
			await physics_frame
			body.velocity = Vector2(720, 40)
			body.move_and_slide()
			if not body.is_on_floor() or abs(body.position.y + 16.0) > 2.0:
				fail("Floor discontinuity at x=%s" % body.position.x)
				return
		# One-way means a jump from below can pass through the tile.
		body.position = Vector2(48, 65)
		for i in range(25):
			await physics_frame
			body.velocity = Vector2(0, -360)
			body.move_and_slide()
		if body.position.y > -30:
			fail("One-way passage from below blocked")
			return
		print("PASS Godot: ", count, " tiles, walked all seams and jumped through from below")
		body.queue_free()
		map.queue_free()
		await process_frame
		await physics_frame
	quit(0)
