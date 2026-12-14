extends Node
## Capturas do site (WEB.1.1): imagens e clipes do jogo ATUAL, no workspace isolado (revisoes/ws-32f2/ws), nunca no
## projeto principal nem nos saves reais. Monta uma vila por código (semente 42, sem criaturas sorteadas nem
## tempestades sozinhas, sem névoa de guerra) e enquadra cada cena.
##
## 2026-12-14 (32M.50): workspace revisoes/ws-capturas (ver gravar_clipes.sh).
## Uso (no workspace; o roteiro e a cena são copiados para res://capturas_site/):
##   fotos:  godot --path . res://capturas_site/captura.tscn -- fotos <pasta>
##   menu:   godot --path . res://capturas_site/captura.tscn -- menu <pasta>
##   clipe:  godot --path . --write-movie <pasta>/q.png --fixed-fps 30 res://capturas_site/captura.tscn -- <clipe> <pasta>
## Roda como CENA principal (não --script): assim os autoloads do jogo (ResourceStock etc.) carregam.
## No modo clipe imprime "CLIPE_INICIO <quadro>" e "CLIPE_FIM <quadro>": o resto é preparo, descartado na conversão.
## Ferramenta de captura, não teste.

var mode := ""
var out := ""
var main: Node
var rig: Node3D
var game: Node
var island
var village := Vector3.ZERO
var to_sea := Vector3.FORWARD
var side := Vector3.RIGHT
var coast: Dictionary = {}
var people: Array = []
var buildings: Dictionary = {}
var frame0 := 0

const CLIPS := ["obra", "coleta", "habilidade", "aprender", "nado", "evolucao", "kraken", "barcos", "tempestade"]


func _ready() -> void:
	_start.call_deferred()


func _start() -> void:
	var args := OS.get_cmdline_user_args()
	mode = args[0]
	out = args[1]
	var clip := mode in CLIPS
	DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_BORDERLESS, true)
	DisplayServer.window_set_size(Vector2i(1280, 720) if clip else Vector2i(1920, 1080))
	DisplayServer.window_set_position(Vector2i.ZERO)
	frame0 = Engine.get_process_frames()
	if mode == "menu":
		await capture_menu()
		return
	main = load("res://scenes/main.tscn").instantiate()
	main.get_node("WorldGenerator").campaign_seed = 42
	main.get_node("CreatureSpawner").enabled = false
	main.get_node("StormController").enabled = false
	get_tree().root.add_child(main)
	get_tree().current_scene = main
	main.get_node("CameraRig").edge_scroll_enabled = false
	run()


# --- Utilidades ------------------------------------------------------------------------------------------------------

func frames(n: int) -> void:
	for i in n:
		await get_tree().process_frame


func physics(n: int) -> void:
	for i in n:
		await get_tree().physics_frame


## Giro do rig para a câmera olhar na direção "dir" (a câmera fica no +Z do pivô, olhando para -Z).
func yaw_toward(dir: Vector3) -> float:
	return rad_to_deg(atan2(-dir.x, -dir.z))


func camera(pos: Vector3, distance: float, yaw_degrees: float, pitch: float = 50.0) -> void:
	rig.set_process(false)
	rig.set_physics_process(false)
	rig.position = Vector3(pos.x, rig.position.y, pos.z)
	rig.rotation.y = deg_to_rad(yaw_degrees)
	rig._pitch_degrees = pitch
	rig._distance = distance
	rig._target_distance = distance
	rig._apply_pitch()
	rig._apply_distance()
	for i in 240:
		rig._follow_terrain(1.0 / 60.0)


func shot(name: String, settle: int = 12) -> void:
	await frames(settle)
	await RenderingServer.frame_post_draw
	var image := get_tree().root.get_viewport().get_texture().get_image()
	image.convert(Image.FORMAT_RGB8)
	image.save_png("%s/%s.png" % [out, name])
	print("FOTO ", name)


func hud(visible: bool) -> void:
	main.get_node("HUD").visible = visible


func at_time(seconds: float) -> void:
	game._elapsed = seconds
	await frames(10)


func clip_start() -> void:
	print("CLIPE_INICIO ", Engine.get_process_frames() - frame0)


func clip_end() -> void:
	print("CLIPE_FIM ", Engine.get_process_frames() - frame0)
	get_tree().quit()


func ground(p: Vector3) -> Vector3:
	return Vector3(p.x, island.height_at(p), p.z)


func clear_around(p: Vector3, radius: float) -> void:
	for node in main.get_tree().get_nodes_in_group("resource_nodes"):
		if node is Node3D and Vector2(node.global_position.x - p.x, node.global_position.z - p.z).length() < radius:
			node.remove_from_group("resource_nodes")
			node.queue_free()


## Construção pronta no ponto (frente para o mar). Recusa ponto fora da ilha ou em declive forte.
func put(path: String, forward: float, sideways: float, parent := "Buildings") -> Node3D:
	var p := village + to_sea * forward + side * sideways
	if not island.contains(p, 3.0):
		return null
	var profile = island.footprint_profile(p, Vector3(5.0, 0.0, 5.0), 0.0)
	if profile.high - profile.low > 1.6:
		return null
	clear_around(p, 4.8)
	var node: Node3D = (load(path) as PackedScene).instantiate()
	node.position = ground(p)
	node.rotation.y = atan2(to_sea.x, to_sea.z)
	main.get_node(parent).add_child(node)
	return node


func person(forward: float, sideways: float) -> Node3D:
	var u: Node3D = (load("res://scenes/unit.tscn") as PackedScene).instantiate()
	u.position = ground(village + to_sea * forward + side * sideways)
	main.get_node("People").add_child(u)
	people.append(u)
	return u


func console(command: String) -> String:
	var c = main.get_tree().get_first_node_in_group("test_console")
	return c.run(command) if c != null else ""


func storm(on: bool) -> void:
	var s = main.get_tree().get_first_node_in_group("storm")
	if on:
		s.start_storm(600.0, 2)  # nível 2: tempestade forte, sem o ciclone (que arranca a vila)
		s._intensity = 1.0
	else:
		s.end_storm()
		s._intensity = 0.0


# --- Mundo e vila ---------------------------------------------------------------------------------------------------

func setup_world() -> void:
	await frames(2)
	while main.get_node("WorldPreparation").is_preparing():
		await get_tree().process_frame
	game = main.get_tree().get_first_node_in_group("game")
	rig = main.get_node("CameraRig")
	island = WorldMap.of(get_tree()).island_by_id(&"inicial")
	var first: Node3D = main.get_node("Unit")
	village = Vector3(first.global_position.x, 0.0, first.global_position.z)
	# A costa mais perto da vila: dá a direção do mar (cais, barcos, Kraken).
	var best := INF
	for i in 24:
		var dir := Vector3(cos(i * TAU / 24.0), 0.0, sin(i * TAU / 24.0))
		var c: Dictionary = island.coast_point_toward(village + dir * 200.0, 0.0)
		var d := Vector2(c.position.x - village.x, c.position.z - village.z).length()
		if d < best:
			best = d
			coast = c
	to_sea = (Vector3(coast.position.x, 0, coast.position.z) - village).normalized()
	side = Vector3(-to_sea.z, 0, to_sea.x)
	main.get_node("FogOfWar").set_enabled(false)
	var stock: Node = get_tree().root.get_node_or_null("ResourceStock")
	for pair in [["wood", 2000], ["stone", 2000], ["iron", 800], ["food", 800]]:
		if stock != null:
			stock.add(StringName(pair[0]), int(pair[1]))


func build_village(full: bool) -> void:
	buildings.hq = put("res://scenes/headquarters.tscn", -7.0, 0.0)
	buildings.house = put("res://scenes/house.tscn", -1.0, 9.0)
	# 32M.51: pontos alternativos (o primeiro às vezes cai em declive e o armazém não era posto).
	for spot in [Vector2(-1, -9), Vector2(-3, -11), Vector2(1, -12), Vector2(-6, -8), Vector2(2, -7)]:
		buildings.warehouse = put("res://scenes/warehouse.tscn", spot.x, spot.y)
		if buildings.warehouse != null:
			break
	if full:
		buildings.house2 = put("res://scenes/house.tscn", -10.0, 12.0)
		buildings.house3 = put("res://scenes/house.tscn", -4.0, 17.0)
		buildings.forge = put("res://scenes/forge.tscn", -11.0, -13.0)
		for spot in [Vector2(-18, 3), Vector2(-16, -3), Vector2(-21, 8), Vector2(-14, 5), Vector2(-24, -1), Vector2(-12, -6)]:
			buildings.library = put("res://scenes/library.tscn", spot.x, spot.y)
			if buildings.library != null:
				break
		buildings.farm = put("res://scenes/farm.tscn", -18.0, -8.0)
		buildings.tower = put("res://scenes/tower.tscn", maxf(4.0, Vector2(coast.position.x - village.x, coast.position.z - village.z).length() - 8.0), 12.0)
		for pair in [["house2", 2], ["house3", 3]]:
			if buildings.get(pair[0]) != null:
				buildings[pair[0]].set_level(pair[1])
	var normal: Vector3 = coast.normal
	var dock: Node3D = (load("res://scenes/dock.tscn") as PackedScene).instantiate()
	dock.position = Vector3(coast.position.x, island.height_at(coast.position), coast.position.z)
	dock.rotation.y = atan2(normal.x, normal.z)
	clear_around(dock.position, 5.0)
	main.get_node("Buildings").add_child(dock)
	buildings.dock = dock
	if full:
		dock.set_level(3)


func sea_point(distance: float, sideways: float = 0.0, clearance: float = 3.0) -> Vector3:
	var normal: Vector3 = coast.normal
	var s := Vector3(-normal.z, 0, normal.x)
	var p: Vector3 = coast.position + normal * distance + s * sideways
	return SeaNavigation.sea_goal(get_tree(), Vector3(p.x, 0, p.z), clearance, WorldMap.sea_limit_in(get_tree()))


func boat(path: String, at: Vector3) -> Node3D:
	var b: Node3D = (load(path) as PackedScene).instantiate()
	b.position = Vector3(at.x, WorldMap.SEA_LEVEL, at.z)
	main.get_node("Boats").add_child(b)
	return b


func sources_near(p: Vector3, count: int, type := &"wood") -> Array:
	var list: Array = main.get_tree().get_nodes_in_group("resource_nodes").filter(func(t): return t.get("resource_type") == type)
	list.sort_custom(func(a, b): return a.global_position.distance_to(p) < b.global_position.distance_to(p))
	return list.slice(0, count)


func spawn_kraken_on(target: Node3D) -> Node3D:
	var spawner = main.get_node("CreatureSpawner")
	return spawner.spawn_kraken_at_sea(&"storm", target, true)


# --- Cenas ----------------------------------------------------------------------------------------------------------

func run() -> void:
	await setup_world()
	match mode:
		"fotos": await fotos()
		"obra": await clip_obra()
		"coleta": await clip_coleta(false)
		"habilidade": await clip_coleta(true)
		"aprender": await clip_aprender()
		"nado": await clip_nado()
		"evolucao": await clip_evolucao()
		"kraken": await clip_kraken()
		"barcos": await clip_barcos()
		"tempestade": await clip_tempestade()
	get_tree().quit()


func capture_menu() -> void:
	var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
	get_tree().root.add_child(menu)
	get_tree().current_scene = menu
	await frames(360)
	await shot("menu", 1)
	get_tree().quit()


func fotos() -> void:
	await build_village(true)
	for i in 10:
		person(randf_range(-6, 3), randf_range(-7, 7))
	await physics(60)
	var wood := sources_near(village, 4)
	var stone := sources_near(village, 2, &"stone")
	for i in 6:
		var src = wood[i % maxi(1, wood.size())] if i < 4 or stone.is_empty() else stone[i % stone.size()]
		people[i].gather_from(src)
	var b1 := boat("res://scenes/boat.tscn", sea_point(12.0, -8.0))
	var g1 := boat("res://scenes/galley.tscn", sea_point(24.0, 10.0, 4.0))
	var s1 := boat("res://scenes/ship.tscn", sea_point(40.0, -6.0, 6.0))
	await physics(420)
	var look_sea := yaw_toward(to_sea)
	var look_land := yaw_toward(-to_sea)
	var center := village + to_sea * 2.0
	await at_time(300.0)
	hud(true)
	camera(center, 46.0, look_sea, 48.0)
	await shot("vila_hud", 40)
	hud(false)
	await shot("vila")
	camera(village - to_sea * 4.0, 34.0, look_land + 20.0, 40.0)
	await shot("vila_construcoes")
	camera(village + to_sea * 6.0, 24.0, look_sea - 25.0, 36.0)
	await shot("vila_perto")
	for key in ["library", "forge", "hq", "warehouse", "tower"]:
		var b: Node3D = buildings.get(key)
		if b != null:
			camera(b.global_position, 17.0, look_land + 25.0, 34.0)
			await shot("construcao_" + key)
	camera(buildings.dock.global_position + coast.normal * 8.0, 30.0, look_sea, 44.0)
	await shot("cais_barcos")
	camera(s1.global_position, 24.0, look_sea + 140.0, 30.0)
	await shot("nau")
	camera(g1.global_position, 18.0, look_sea - 120.0, 32.0)
	await shot("gale")
	await at_time(575.0)
	camera(center, 40.0, look_sea + 15.0, 44.0)
	await shot("entardecer", 30)
	await at_time(900.0)
	camera(center, 34.0, look_sea - 10.0, 42.0)
	await shot("noite", 30)
	await at_time(300.0)
	storm(true)
	await physics(120)
	camera(center, 38.0, look_sea + 10.0, 42.0)
	await shot("tempestade", 30)
	# Kraken atacando um barco no mar (como o jogo invoca: CreatureSpawner.spawn_kraken_at_sea).
	var bait := boat("res://scenes/galley.tscn", sea_point(28.0, 18.0, 4.0))
	await physics(30)
	var kraken := spawn_kraken_on(bait)
	var focus: Vector3 = bait.global_position
	for t in [240, 120, 120, 120]:
		await physics(t)
		if is_instance_valid(bait):
			focus = bait.global_position
		elif is_instance_valid(kraken):
			focus = kraken.global_position
		camera(focus, 34.0, look_land + 160.0, 36.0)
		await shot("kraken_%d" % Engine.get_physics_frames(), 4)
	camera(focus.lerp(village, 0.35), 62.0, look_sea, 50.0)
	await shot("kraken_rts", 6)
	if is_instance_valid(kraken) and kraken.get("_body") != null:
		var body: Node3D = kraken._body
		camera(body.global_position, 70.0, look_land, 30.0)
		await shot("kraken_corpo", 6)
	hud(true)
	camera(focus.lerp(village, 0.35), 62.0, look_sea, 50.0)
	await shot("kraken_hud", 6)
	storm(false)
	await physics(60)
	var ctrl = main.get_node("SelectionController")
	ctrl._select(people[0])
	camera(people[0].global_position, 24.0, look_sea, 46.0)
	await shot("hud_pessoa", 20)
	ctrl._select_house(buildings.house3 if buildings.get("house3") != null else buildings.house)
	await shot("hud_casa", 20)
	ctrl._select(null)


func clip_obra() -> void:
	await build_village(false)
	var site: Node3D = put("res://scenes/house.tscn", 5.0, 1.0)
	if site == null:
		site = put("res://scenes/house.tscn", -2.0, 2.0)
	site.begin_construction()
	for i in 3:
		person(randf_range(-2, 2), randf_range(-6, 6))
	await physics(30)
	for u in people:
		u.build(site)
	await at_time(300.0)
	camera(site.global_position, 15.0, yaw_toward(-to_sea) + 30.0, 38.0)
	hud(false)
	Engine.time_scale = 1.3
	await physics(45)
	clip_start()
	await frames(300)
	clip_end()


func clip_coleta(level_up: bool) -> void:
	await build_village(false)
	var target: Node3D = buildings.warehouse
	for i in 5:
		person(randf_range(-2, 2), -9.0 + randf_range(-3, 3))
	await physics(30)
	var wood := sources_near(target.global_position, 3)
	var stone := sources_near(target.global_position, 2, &"stone")
	for i in people.size():
		var src = wood[i % maxi(1, wood.size())] if i < 3 or stone.is_empty() else stone[i % stone.size()]
		people[i].gather_from(src)
		if level_up:
			# Logo abaixo do próximo nível: durante o clipe, cada um sobe e aparece o "▲ Coleta 2".
			var per: float = people[i].practice_seconds_per_level
			people[i].add_practice(&"gathering", per - 3.0 - i * 1.2)
	await at_time(320.0)
	var focus: Vector3 = target.global_position.lerp(wood[0].global_position if not wood.is_empty() else target.global_position, 0.5)
	camera(focus, 22.0 if level_up else 26.0, yaw_toward(-to_sea) + 20.0, 42.0)
	hud(level_up)
	if level_up:
		main.get_node("SelectionController")._select(people[0])
	Engine.time_scale = 1.0 if level_up else 2.0
	await physics(60)
	clip_start()
	await frames(300)
	clip_end()


func clip_aprender() -> void:
	await build_village(false)
	var student := person(-1.0, -5.0)
	student.add_practice(&"building", student.practice_seconds_per_level * 1.05)
	main.get_tree().get_first_node_in_group("manuscript_archive").add_book(&"shipbuilding")
	await physics(30)
	main.get_node("SelectionController")._select(student)
	student.study(&"shipbuilding", buildings.warehouse)
	await at_time(330.0)
	camera(buildings.warehouse.global_position, 20.0, yaw_toward(-to_sea) + 15.0, 42.0)
	hud(true)
	await physics(20)
	clip_start()
	for i in 300:
		if student.is_studying():
			break
		await get_tree().physics_frame
	# Encurta o estudo para caber no clipe (o resto é o fluxo normal do jogo).
	student._study_left = minf(student._study_left, 2.5)
	await frames(210)
	clip_end()


func clip_nado() -> void:
	await build_village(false)
	# Na beira da praia: entram logo na água.
	var edge: Vector3 = coast.position - coast.normal * 1.5
	var s := Vector3(-coast.normal.z, 0, coast.normal.x)
	for i in 3:
		var u: Node3D = (load("res://scenes/unit.tscn") as PackedScene).instantiate()
		u.position = ground(edge + s * (-3.0 + 3.0 * i))
		main.get_node("People").add_child(u)
		people.append(u)
	await physics(30)
	for i in people.size():
		for dist in [12.0, 16.0, 20.0, 26.0]:
			if people[i].swim_out_to(sea_point(dist + 1.5 * i, -4.0 + 4.0 * i, 0.5)):
				print("NADO ordem aceita a ", dist, " m")
				break
			print("NADO recusada a ", dist, " m: ", people[i].swim_order_problem)
	await at_time(310.0)
	Engine.time_scale = 2.0
	var swimmer: Node3D = null
	for i in 2400:
		for u in people:
			if u.is_swimming():
				swimmer = u
				break
		if swimmer != null:
			break
		await get_tree().physics_frame
	if swimmer == null:
		swimmer = people[0]
	print("NADO nadando: ", swimmer.is_swimming())
	Engine.time_scale = 1.0
	await physics(90)
	hud(false)
	# 32M.51: mais longe e mais alto (a 7 m a pessoa saía do quadro e só se via o cais).
	camera(swimmer.global_position, 13.0, yaw_toward(to_sea) + 35.0, 55.0)
	clip_start()
	# Câmera acompanhando quem nada (suave).
	for i in 240:
		var p: Vector3 = swimmer.global_position
		rig.position = rig.position.lerp(Vector3(p.x, rig.position.y, p.z), 0.2)
		if i % 60 == 0:
			print("NADO quadro ", i, " nadando=", swimmer.is_swimming(), " pos=", p)
		await get_tree().process_frame
	clip_end()


func clip_evolucao() -> void:
	await build_village(false)
	var house: Node3D = buildings.house
	for i in 4:
		person(randf_range(-2, 2), randf_range(4, 8))
	await physics(30)
	house.start_level_upgrade()
	for u in people:
		u.build(house)
	await at_time(300.0)
	camera(house.global_position, 15.0, yaw_toward(-to_sea) - 25.0, 36.0)
	hud(false)
	Engine.time_scale = 2.5
	await physics(45)
	clip_start()
	await frames(300)
	clip_end()


func clip_kraken() -> void:
	await build_village(true)
	await at_time(300.0)
	storm(true)
	var bait := boat("res://scenes/galley.tscn", sea_point(40.0, 0.0, 6.0))
	await physics(30)
	var kraken := spawn_kraken_on(bait)
	await physics(300)
	# 32M.51: a câmera acompanha o ataque (o barco, ou o Kraken depois que o barco some); antes ficava parada no ponto do
	# barco já arremessado e só se viam anéis na água.
	var focus: Vector3 = bait.global_position if is_instance_valid(bait) else kraken.global_position
	camera(focus, 42.0, yaw_toward(-to_sea) + 160.0, 42.0)
	hud(false)
	clip_start()
	for i in 330:
		if is_instance_valid(bait):
			focus = bait.global_position
		elif is_instance_valid(kraken):
			focus = kraken.global_position
		rig.position = rig.position.lerp(Vector3(focus.x, rig.position.y, focus.z), 0.05)
		await get_tree().process_frame
	clip_end()


func clip_barcos() -> void:
	await build_village(false)
	var b1 := boat("res://scenes/boat.tscn", sea_point(12.0, -14.0))
	var g1 := boat("res://scenes/galley.tscn", sea_point(20.0, 12.0, 4.0))
	await physics(120)
	b1.sail_to(sea_point(13.0, 24.0))
	g1.sail_to(sea_point(22.0, -26.0, 4.0))
	await at_time(330.0)
	await physics(60)
	camera(coast.position + coast.normal * 15.0, 27.0, yaw_toward(to_sea) + 90.0, 38.0)
	hud(false)
	clip_start()
	await frames(270)
	clip_end()


func clip_tempestade() -> void:
	await build_village(true)
	for i in 5:
		person(randf_range(-5, 3), randf_range(-6, 6))
	await at_time(860.0)
	storm(true)
	await physics(120)
	camera(village + to_sea * 2.0, 34.0, yaw_toward(to_sea) + 12.0, 42.0)
	hud(false)
	clip_start()
	await frames(240)
	clip_end()
