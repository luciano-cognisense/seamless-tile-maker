extends SceneTree
# Run: godot --headless --script experiments/w1_visual/validate_godot.gd -- experiments/w1_visual/output/pacote_w1_poc.json
func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() != 1:
		push_error("Pass the JSON pack path after --")
		quit(1)
		return
	var data = JSON.parse_string(FileAccess.get_file_as_string(args[0]))
	if not data is Dictionary or data.get("tipo") != "stm-pack":
		push_error("Invalid pack")
		quit(1)
		return
	var count := 0
	for item in data["itens"]:
		var img := Image.new()
		var bytes := Marshalls.base64_to_raw(item["img"].split(",", false, 1)[1])
		var err := img.load_webp_from_buffer(bytes)
		if err != OK or img.get_width() != int(item["fw"]) * int(item["frames"]) or img.get_height() != int(item["fh"]):
			push_error("Image invalid: " + item["id"])
			quit(1)
			return
		var sprite := Sprite2D.new()
		sprite.texture = ImageTexture.create_from_image(img)
		sprite.centered = false
		sprite.offset = -Vector2(item["anc"][0], item["anc"][1])
		root.add_child(sprite)
		count += 1
		print("PASS ", item["id"], " ", img.get_size(), " pivot ", -sprite.offset)
		sprite.queue_free()
	print("PASS Godot: ", count, " WebP textures decoded and Sprite2D instantiated.")
	quit(0)
