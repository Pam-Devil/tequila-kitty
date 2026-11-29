// src/src/render.ts
var canvas;
var ctx;
var game_area = document.querySelector("game-area");
var rect = game_area?.getBoundingClientRect();
var GAME_WIDTH = rect?.width;
var GAME_HEIGHT = rect?.height;
function draw_rect(vec, width, height, color) {
  if (ctx == null)
    throw new Error("[render:draw_rect]:Error: ctx is null");
  ctx.fillStyle = color;
  ctx.fillRect(vec.x, vec.y, width, height);
}
function draw_circle(vec, radius, color) {
  if (ctx == null)
    throw new Error("[render:draw_circle]:Error: ctx is null");
  ctx.beginPath();
  ctx.arc(vec.x, vec.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
function create_sprite(sprite_path) {
  const sprite = new Image;
  sprite.src = sprite_path;
  return sprite;
}
function draw_sprite(vec, rotation, width, height, sprite) {
  if (ctx == null)
    throw new Error("[render:draw_sprite]:Error: ctx is null");
  ctx.save();
  ctx.translate(vec.x, vec.y);
  ctx.rotate(rotation);
  ctx.drawImage(sprite, -width / 2, -height / 2, width, height);
  ctx.restore();
}
function init_canvas() {
  if (GAME_HEIGHT == undefined || GAME_WIDTH === undefined) {
    throw new Error("[render:init_canvas]:Error in drawing the canvas. Invalid drawing rect");
  }
  canvas = document.createElement("canvas");
  canvas.width = GAME_WIDTH;
  canvas.height = GAME_HEIGHT;
  ctx = canvas.getContext("2d");
  if (ctx == null)
    throw new Error("[render:init_canvas]:Error: ctx is null");
  ctx.imageSmoothingEnabled = false;
  const base = {
    x: 0,
    y: 0
  };
  draw_rect(base, canvas.width, canvas.height, "purple");
  const game_area = document.querySelector("game-area");
  if (!game_area)
    throw new Error("[render:init_canvas]:Error game_area is null");
  game_area.appendChild(canvas);
}
function clear_screen() {
  if (ctx == null)
    throw new Error("[render:clear_screen]:Error: ctx is null");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// src/src/camera.ts
var camera = {
  pos: {
    x: 0,
    y: 0
  },
  zoom: 1
};
function world_to_viewport(world) {
  if (GAME_HEIGHT == undefined || GAME_WIDTH === undefined) {
    throw new Error("[camera:get_viewport_pos]:Error Invalid drawing rect");
  }
  const Vx = (world.x - camera.pos.x) * camera.zoom + GAME_WIDTH / 2;
  const Vy = (world.y - camera.pos.y) * camera.zoom + GAME_HEIGHT / 2;
  return {
    x: Vx,
    y: Vy
  };
}
function viewport_to_world(world) {
  if (GAME_HEIGHT == undefined || GAME_WIDTH === undefined) {
    throw new Error("[camera:get_viewport_pos]:Error Invalid drawing rect");
  }
  const Wx = (world.x - GAME_WIDTH / 2) / camera.zoom + camera.pos.x;
  const Wy = (world.y - GAME_HEIGHT / 2) / camera.zoom + camera.pos.y;
  return {
    x: Wx,
    y: Wy
  };
}

// src/src/pool_factory.ts
function create_pool_template(template, id_field) {
  const fields = Object.keys(template);
  return {
    fields,
    id_field
  };
}
function create_pool(fields, idField) {
  if (!fields.includes(idField)) {
    throw new Error(`[pool_factory:create_pool]:Missing ID field: ${String(idField)}`);
  }
  const data = Object.fromEntries(fields.map((field) => [field, []]));
  const indexByID = new Map;
  return {
    data,
    indexByID,
    next_id: 0,
    add(obj) {
      const id = obj[idField];
      if (indexByID.has(id)) {
        throw new Error(`[pool_factory:add]:Duplicate ID: ${id}`);
      }
      const index = data[idField].length;
      for (const field of fields) {
        if (!(field in obj)) {
          throw new Error(`[pool_factory:add]:Missing field: ${String(field)}`);
        }
        data[field][index] = obj[field];
      }
      indexByID.set(id, index);
      return index;
    },
    remove(eid) {
      const index = indexByID.get(eid);
      if (index === undefined)
        return false;
      const last = data[idField].length - 1;
      const lastId = data[idField][last];
      for (const field of fields) {
        data[field][index] = data[field][last];
        data[field].pop();
      }
      indexByID.delete(eid);
      if (index !== last) {
        indexByID.set(lastId, index);
      }
      return true;
    },
    has(eid) {
      return indexByID.has(eid);
    },
    indexOf(eid) {
      return indexByID.get(eid) ?? -1;
    },
    clear() {
      for (const field of fields) {
        data[field].length = 0;
      }
      indexByID.clear();
    },
    get(eid) {
      const index = indexByID.get(eid);
      if (index === undefined)
        return null;
      const obj = {};
      for (const field of fields) {
        obj[field] = data[field][index];
      }
      return obj;
    },
    create_id() {
      return this.next_id++;
    },
    get size() {
      return data[idField].length;
    }
  };
}

// src/src/components/entities.ts
function create_entity_template() {
  return {
    eid: null,
    active: true,
    type: null
  };
}
var entity_template_obj = create_entity_template();
var entity_template = create_pool_template(entity_template_obj, "eid");

// src/src/components/pin.ts
function create_pin_template() {
  return {
    owner_id: null,
    attached_id: null
  };
}
var transform_template_obj = create_pin_template();
var pin_template = create_pool_template(transform_template_obj, "owner_id");
function add_pin(owner_id, world, entity_data) {
  world.pin.add({
    ...create_pin_template(),
    owner_id
  });
}
function pin_attach_to(attach_to_id, pin_id, world) {
  const i = world.pin.indexOf(pin_id);
  if (i == -1)
    return;
  const attached_t_index = world.transform.indexOf(attach_to_id);
  if (attached_t_index == -1)
    return;
  world.pin.data.attached_id[i] = attach_to_id;
}

// src/src/components/sprite.ts
function create_sprite_template() {
  return {
    owner_id: null,
    active: true,
    type: null,
    x: 0,
    y: 0,
    radius: 0,
    width: 0,
    height: 0,
    path: null,
    color: null,
    sprite: null
  };
}
var sprite_template_obj = create_sprite_template();
var sprite_template = create_pool_template(sprite_template_obj, "owner_id");
function add_sprite(owner_id, world, entity_data) {
  world.sprites.add({
    ...create_sprite_template(),
    owner_id,
    type: entity_data.sprite_type ?? 2 /* CIRCLE */,
    radius: entity_data.sprite_radius ?? 5,
    width: entity_data.sprite_width ?? 0,
    height: entity_data.sprite_height ?? 0,
    x: entity_data.x ?? 0,
    y: entity_data.y ?? 0,
    path: entity_data.sprite_path ?? null,
    color: entity_data.sprite_color ?? null
  });
}

// src/src/components/transform.ts
function create_transform_template() {
  return {
    owner_id: null,
    x: 0,
    y: 0,
    rotation: 0
  };
}
var transform_template_obj2 = create_transform_template();
var transform_template = create_pool_template(transform_template_obj2, "owner_id");
function add_transform(owner_id, world, entity_data) {
  world.transform.add({
    ...create_transform_template(),
    owner_id,
    x: entity_data.x ?? 0,
    y: entity_data.y ?? 0,
    rotation: entity_data.rotation ?? 0
  });
}

// src/src/entities/attack_range.ts
var Attack_Move_Indicator_data = {
  type: 128 /* VISUAL_ENTITY */,
  radius: 80,
  x: 0,
  y: 0,
  sprite_type: 2 /* CIRCLE */,
  sprite_color: "rgba(64, 188, 140, 0.61)",
  sprite_radius: 80
};
function spawn_attack_indicator(Attack_Move_Indicator_data, world) {
  const entity_pool = world.entities;
  const entity_id = entity_pool.create_id();
  const entity_template = {
    ...create_entity_template(),
    eid: entity_id,
    active: true,
    type: Attack_Move_Indicator_data.type
  };
  entity_pool.add({
    ...entity_template
  });
  add_transform(entity_id, world, Attack_Move_Indicator_data);
  add_pin(entity_id, world, Attack_Move_Indicator_data);
  pin_attach_to(world.player.eid, entity_id, world);
  add_sprite(entity_id, world, Attack_Move_Indicator_data);
  return entity_id;
}

// src/src/components/lifetime.ts
function create_lifetime_template() {
  return {
    owner_id: null,
    remaining: 1
  };
}
var transform_template_obj3 = create_lifetime_template();
var lifetime_template = create_pool_template(transform_template_obj3, "owner_id");
function add_lifetime(owner_id, world, entity_data) {
  world.lifetime.add({
    ...create_lifetime_template(),
    owner_id,
    remaining: entity_data.lifetime ?? 0
  });
}

// src/src/entities/click_pointer.ts
var attack_click_pointer = {
  type: 128 /* VISUAL_ENTITY */,
  radius: 10,
  x: 0,
  y: 0,
  sprite_type: 2 /* CIRCLE */,
  sprite_color: "red",
  lifetime: 0.2
};
var move_click_pointer = {
  type: 128 /* VISUAL_ENTITY */,
  radius: 10,
  x: 0,
  y: 0,
  sprite_type: 2 /* CIRCLE */,
  sprite_color: "blue",
  lifetime: 0.2
};
function spawn_click_pointer(click_pointer_data, world) {
  const entity_pool = world.entities;
  const entity_id = entity_pool.create_id();
  const entity_template = {
    ...create_entity_template(),
    eid: entity_id,
    active: true,
    type: click_pointer_data.type
  };
  entity_pool.add({
    ...entity_template
  });
  add_transform(entity_id, world, click_pointer_data);
  add_sprite(entity_id, world, click_pointer_data);
  add_lifetime(entity_id, world, click_pointer_data);
  return entity_id;
}

// src/src/input.ts
function init_input(app) {
  const input = {
    mouse: {
      x: 0,
      y: 0
    }
  };
  window.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });
  window.addEventListener("pointermove", (e) => {
    input.mouse.x = e.clientX;
    input.mouse.y = e.clientY;
  });
  let toggle_attack_move = false;
  let attack_move_indicator_id = null;
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyA") {
      console.log("AttackMove");
      toggle_attack_move = !toggle_attack_move;
      if (app.world) {
        if (toggle_attack_move == true) {
          attack_move_indicator_id = spawn_attack_indicator(Attack_Move_Indicator_data, app.world);
        } else {
          console.log("Closing attack move");
          if (attack_move_indicator_id == null)
            return;
          const i = app.world.entities.indexOf(attack_move_indicator_id);
          if (i == -1)
            return;
          app.world.entities.data.active[i] = false;
        }
      }
    }
  });
  window.addEventListener("pointerdown", (e) => {
    console.log(`X:${e.clientX}, Y:${e.clientY}`);
    const rect = canvas.getBoundingClientRect();
    const viewport_pos = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    const world_pos = viewport_to_world(viewport_pos);
    if (e.button === 0) {
      console.log("Left click");
      if (app.world) {
        console.log("Attack move!");
        spawn_click_pointer({
          ...attack_click_pointer,
          ...world_pos
        }, app.world);
      }
    }
    if (e.button === 2) {
      console.log("Right click");
      if (app.world) {
        console.log("Move click!");
        const world_pos = viewport_to_world(viewport_pos);
        const click_id = spawn_click_pointer({
          ...move_click_pointer,
          ...world_pos
        }, app.world);
        const player_id = app.world.player.eid;
        const p_movement_index = app.world.movement.directional.indexOf(player_id);
        if (p_movement_index == -1)
          return;
        app.world.movement.directional.data.target_x[p_movement_index] = world_pos.x;
        app.world.movement.directional.data.target_y[p_movement_index] = world_pos.y;
      }
    }
  });
  return input;
}

// src/src/main_menu.ts
function init_main_menu(app) {
  const play_button = document.getElementById("play-button");
  console.log(play_button);
  play_button?.addEventListener("click", () => {
    change_state(1 /* LOADING */, app);
  });
}

// src/src/renderSystem.ts
function render_game(dt, world) {
  clear_screen();
  draw_rect({ x: 0, y: 0 }, canvas.width, canvas.height, "black");
  render_sprites(world);
}
function render_sprites(world) {
  for (let i = 0;i < world.sprites.size; i++) {
    const sprite_type = world.sprites.data.type[i];
    if (sprite_type == null)
      continue;
    const entity_id = world.sprites.data.owner_id[i];
    if (entity_id == null)
      continue;
    const t_index = world.transform.indexOf(entity_id);
    if (t_index == -1)
      continue;
    const position = world_to_viewport({
      x: world.transform.data.x[t_index],
      y: world.transform.data.y[t_index]
    });
    const rotation = world.transform.data.rotation[t_index];
    switch (sprite_type) {
      case 0 /* SPRITE */: {
        const path = world.sprites.data.path[i];
        const sprite = world.sprites.data.sprite[i];
        const SPRITE_ROTATION_OFFSET = Math.PI / 2;
        if (path == null)
          break;
        draw_sprite(position, rotation + SPRITE_ROTATION_OFFSET, world.sprites.data.width[i] * camera.zoom, world.sprites.data.height[i] * camera.zoom, sprite ?? create_sprite(path));
        break;
      }
      case 2 /* CIRCLE */: {
        const radius = world.sprites.data.radius[i];
        const color = world.sprites.data.color[i] ?? "white";
        if (radius == null || radius <= 0)
          break;
        draw_circle(position, radius, color);
        break;
      }
    }
  }
}

// src/src/components/hitbox.ts
function create_hitbox_template() {
  return {
    hitbox_id: null,
    owner_id: null,
    owner_type: null,
    layer: null,
    mask: null,
    active: false,
    radius: 0,
    x: 0,
    y: 0,
    canvas_bounded: true,
    check_nearby: false
  };
}
var indexByOwner = new Map;
function hitboxIndexByOwner(eid) {
  return indexByOwner.get(eid) ?? -1;
}
var hitbox_template_obj = create_hitbox_template();
var hitbox_template = create_pool_template(hitbox_template_obj, "hitbox_id");
function add_hitbox(owner_id, world, entity_data) {
  const hitbox_id = world.hitbox.create_id();
  world.hitbox.add({
    ...create_hitbox_template(),
    hitbox_id,
    owner_id,
    owner_type: entity_data.owner_type ?? null,
    layer: entity_data.layer ?? 32 /* WALL */,
    mask: entity_data.mask ?? 1 /* PLAYER */ | 2 /* ENEMY */,
    active: true,
    x: entity_data.x ?? 0,
    y: entity_data.y ?? 0,
    radius: entity_data.radius ?? 0,
    canvas_bounded: entity_data.canvas_bounded ?? true,
    check_nearby: entity_data.check_nearby ?? false
  });
  const hitbox_index = world.hitbox.indexOf(hitbox_id);
  indexByOwner.set(owner_id, hitbox_index);
}
function remove_hitbox(hitbox_id, world) {
  const hitbox = world.hitbox;
  const index = hitbox.indexOf(hitbox_id);
  if (index === -1)
    return;
  const owner_id = hitbox.data.owner_id[index];
  if (owner_id == null)
    return;
  indexByOwner.delete(owner_id);
  const last_index = hitbox.size - 1;
  const moved_owner_id = hitbox.data.owner_id[last_index];
  hitbox.remove(index);
  if (index !== last_index && moved_owner_id != null) {
    indexByOwner.set(moved_owner_id, index);
  }
}
function create_collision_grid() {
  return {};
}

// src/src/systems/cleanupSystem.ts
function remove_entity(entity_id, world) {
  const hitbox_index = hitboxIndexByOwner(entity_id);
  const hitbox_id = world.hitbox.data.hitbox_id[hitbox_index];
  if (hitbox_id != null) {
    remove_hitbox(hitbox_id, world);
  }
  world.transform.remove(entity_id);
  world.movement.nature.remove(entity_id);
  world.movement.directional.remove(entity_id);
  world.movement.regular.remove(entity_id);
  world.lifetime.remove(entity_id);
  world.control.remove(entity_id);
  world.sprites.remove(entity_id);
  world.pin.remove(entity_id);
  world.entities.remove(entity_id);
}
function update_cleanup(world) {
  const entities = world.entities;
  for (let i = entities.size - 1;i >= 0; i--) {
    if (entities.data.active[i])
      continue;
    const entity_id = entities.data.eid[i];
    if (entity_id == null)
      continue;
    remove_entity(entity_id, world);
  }
}

// src/src/systems/debugSystem.ts
var timer = 0;
var frame_times = [];
var current_dt = 0;
var current_fps = 0;
var average_dt = 0;
var average_fps = 0;
var one_percent_low_fps = 0;
function get_stats() {
  return {
    current_dt,
    current_fps,
    average_dt,
    average_fps,
    one_percent_low_fps
  };
}
var MAX_SAMPLES = 1000;
function update_debug(dt) {
  timer += dt;
  current_dt = dt;
  current_fps = Math.round(1 / dt);
  frame_times.push(dt);
  if (frame_times.length > MAX_SAMPLES) {
    frame_times.shift();
  }
  if (timer >= 5) {
    calculate_stats();
    timer = 0;
  }
}
function update_render_debugger(dt) {
  let fps = document.getElementById("i_debug");
  let average = document.getElementById("i_debug_average");
  let one_percent = document.getElementById("i_debug_percent_low");
  const debug_stats = get_stats();
  if (!fps || !average || !one_percent)
    return;
  fps.textContent = String(debug_stats.current_fps);
  average.textContent = String(debug_stats.average_fps);
  one_percent.textContent = String(debug_stats.one_percent_low_fps);
}
function calculate_stats() {
  average_fps = calculate_average();
  one_percent_low_fps = calculate_1_percent_low();
}
function calculate_average() {
  let sum = 0;
  for (const dt of frame_times) {
    sum += dt;
  }
  let average_dt = sum / frame_times.length;
  let average_fps = Math.round(1 / average_dt);
  return average_fps;
}
function calculate_1_percent_low() {
  const sorted = [...frame_times].sort((a, b) => b - a);
  const count = Math.max(1, Math.floor(sorted.length * 0.01));
  let sum = 0;
  for (let i = 0;i < count; i++) {
    sum += sorted[i];
  }
  const average_worst_dt = sum / count;
  return Math.round(1 / average_worst_dt);
}

// src/src/systems/lifetimeSystem.ts
function update_lifetime(dt, world) {
  const lifetime = world.lifetime;
  for (let i = 0;i < lifetime.size; i++) {
    const entity_id = lifetime.data.owner_id[i];
    if (entity_id === null)
      continue;
    const entity_index = world.entities.indexOf(entity_id);
    if (entity_index == -1)
      continue;
    if (!world.entities.data.active[entity_index])
      continue;
    lifetime.data.remaining[i] -= dt;
    if (lifetime.data.remaining[i] <= 0) {
      world.entities.data.active[entity_index] = false;
    }
  }
}

// src/src/components/movement.ts
function create_movement_template() {
  return {
    owner_id: null,
    active_type: 0 /* REGULAR */,
    can_move: true
  };
}
function create_directional_movement_template() {
  return {
    owner_id: null,
    target_id: null,
    target_x: 0,
    target_y: 0,
    velocity: 0,
    turn_speed: 10
  };
}
function create_regular_movement_template() {
  return {
    owner_id: null,
    vel_x: 0,
    vel_y: 0
  };
}
var movement_template_obj = create_movement_template();
var directional_movement_template_obj = create_directional_movement_template();
var regular_movement_template_obj = create_regular_movement_template();
var movement_template = create_pool_template(movement_template_obj, "owner_id");
var directional_movement_template = create_pool_template(directional_movement_template_obj, "owner_id");
var regular_movement_template = create_pool_template(regular_movement_template_obj, "owner_id");
function add_movement(owner_id, world, entity_data) {
  world.movement.nature.add({
    ...create_movement_template(),
    owner_id
  });
}
function change_movement(owner_id, world, movement) {
  const movement_id = world.movement.nature.indexOf(owner_id);
  if (movement_id == -1)
    return;
  if (world.movement.nature.data.active_type[movement_id] == movement)
    return;
  world.movement.nature.data.active_type[movement_id] = movement;
}
function add_directional_movement(owner_id, world, entity_data) {
  world.movement.directional.add({
    ...create_directional_movement_template(),
    owner_id,
    velocity: entity_data.velocity ?? 0,
    turn_speed: entity_data.turn_speed ?? 10
  });
}

// src/src/systems/movementSystem.ts
function process_directional_movement(owner_id, world, dt) {
  const directional = world.movement.directional;
  const transform = world.transform;
  if (owner_id == null)
    return;
  const i = directional.indexOf(owner_id);
  if (owner_id == -1)
    return;
  const owner_t_id = transform.indexOf(owner_id);
  if (owner_t_id === -1)
    return;
  const owner_x = transform.data.x[owner_t_id];
  const owner_y = transform.data.y[owner_t_id];
  const owner_rot = transform.data.rotation[owner_t_id];
  const owner_vel = directional.data.velocity[i];
  const owner_turn_speed = directional.data.turn_speed[i];
  const target_x = directional.data.target_x[i];
  const target_y = directional.data.target_y[i];
  const dx = target_x - owner_x;
  const dy = target_y - owner_y;
  if (dx === 0 && dy === 0)
    return;
  const distance_sq = dx * dx + dy * dy;
  const arrival_distance = 5;
  if (distance_sq <= arrival_distance * arrival_distance) {
    return;
  }
  const dir_x = Math.cos(owner_rot);
  const dir_y = Math.sin(owner_rot);
  const cross = dir_x * dy - dir_y * dx;
  const dot = dir_x * dx + dir_y * dy;
  const angle_diff = Math.atan2(cross, dot);
  const max_rot = owner_turn_speed * dt;
  const rotation = Math.max(-max_rot, Math.min(angle_diff, max_rot));
  const new_rotation = owner_rot + rotation;
  transform.data.rotation[owner_t_id] = new_rotation;
  const distance = Math.sqrt(distance_sq);
  if (Math.abs(angle_diff) <= max_rot) {
    const move_x = Math.cos(new_rotation);
    const move_y = Math.sin(new_rotation);
    const step = Math.min(owner_vel * dt, distance);
    transform.data.x[owner_t_id] += move_x * step;
    transform.data.y[owner_t_id] += move_y * step;
  }
}
function update_movement(dt, world) {
  const movement = world.movement.nature;
  for (let i = 0;i < movement.size; i++) {
    if (!movement.data.can_move[i]) {
      console.error("cant move");
      continue;
    }
    const owner_id = movement.data.owner_id[i];
    if (owner_id == null) {
      console.error("Owner not found");
      continue;
    }
    const active_type = movement.data.active_type[i];
    switch (active_type) {
      case 1 /* DIRECTIONAL */: {
        console.log("Trying to move towards target");
        process_directional_movement(owner_id, world, dt);
        break;
      }
      case 0 /* REGULAR */: {
        console.log("Trying to move in a direction");
        break;
      }
      case 2 /* DASH */: {
        break;
      }
      case 3 /* BLINK */: {
        break;
      }
    }
  }
}

// src/src/systems/pinSystem.ts
function update_pin(dt, world) {
  const pin = world.pin;
  const transform = world.transform;
  for (let i = 0;i < pin.size; i++) {
    const pin_id = pin.data.owner_id[i];
    if (pin_id == null)
      continue;
    const attached_id = pin.data.attached_id[i];
    if (attached_id == null)
      continue;
    const attached_t_index = transform.indexOf(attached_id);
    if (attached_t_index == -1)
      return;
    const pin_t_index = transform.indexOf(pin_id);
    if (pin_t_index == -1)
      return;
    transform.data.x[pin_t_index] = transform.data.x[attached_t_index];
    transform.data.y[pin_t_index] = transform.data.y[attached_t_index];
    transform.data.rotation[pin_t_index] = transform.data.rotation[attached_t_index];
  }
}

// src/src/components/control.ts
function create_control_template() {
  return {
    owner_id: null,
    up: false,
    down: false,
    left: false,
    right: false
  };
}
var control_template_obj = create_control_template();
var control_template = create_pool_template(control_template_obj, "owner_id");
function add_control(owner_id, world) {
  world.control.add({
    ...create_control_template(),
    owner_id
  });
}

// src/src/entities/player.ts
var player_data = {
  type: 1 /* PLAYER */,
  velocity: 200,
  layer: 1 /* PLAYER */,
  mask: 2 /* ENEMY */ | 8 /* ENEMY_BULLET */ | 64 /* WALL */ | 16 /* PICKUP */,
  radius: 10,
  canvas_bounded: true,
  check_nearby: true,
  graze_hitbox_id: null,
  x: 0,
  y: 0,
  rotation: -Math.PI / 2,
  turn_speed: 50,
  hitbox_radius: 20,
  sprite_type: 0 /* SPRITE */,
  sprite_width: 128 * 0.8,
  sprite_height: 165 * 0.8,
  sprite_path: "./src/assets/char_sprite.png"
};
function create_player(world) {
  const entity_pool = world.entities;
  const player_id = entity_pool.create_id();
  const player_template = {
    ...create_entity_template(),
    eid: player_id,
    active: true,
    type: player_data.type
  };
  entity_pool.add({
    ...player_template
  });
  add_control(player_id, world);
  add_transform(player_id, world, player_data);
  add_movement(player_id, world, player_data);
  add_directional_movement(player_id, world, player_data);
  change_movement(player_id, world, 1 /* DIRECTIONAL */);
  add_hitbox(player_id, world, {
    ...player_data,
    x: player_data.x - player_data.sprite_width / 2,
    y: player_data.y - player_data.sprite_height / 2
  });
  add_sprite(player_id, world, player_data);
  return {
    ...player_template,
    ...player_data,
    sprite: create_sprite(player_data.sprite_path)
  };
}

// src/src/world.ts
function init_world(config) {
  const world = {
    entities: create_pool(entity_template.fields, entity_template.id_field),
    transform: create_pool(transform_template.fields, transform_template.id_field),
    movement: {
      nature: create_pool(movement_template.fields, movement_template.id_field),
      directional: create_pool(directional_movement_template.fields, directional_movement_template.id_field),
      regular: create_pool(regular_movement_template.fields, regular_movement_template.id_field)
    },
    lifetime: create_pool(lifetime_template.fields, lifetime_template.id_field),
    control: create_pool(control_template.fields, control_template.id_field),
    sprites: create_pool(sprite_template.fields, sprite_template.id_field),
    hitbox: create_pool(hitbox_template.fields, hitbox_template.id_field),
    pin: create_pool(pin_template.fields, pin_template.id_field),
    collision_grid: create_collision_grid(),
    player: null
  };
  world.player = create_player(world);
  return world;
}

// src/src/main.ts
var APP_STATES;
((APP_STATES) => {
  APP_STATES[APP_STATES["MAIN_MENU"] = 0] = "MAIN_MENU";
  APP_STATES[APP_STATES["LOADING"] = 1] = "LOADING";
  APP_STATES[APP_STATES["IN_GAME"] = 2] = "IN_GAME";
  APP_STATES[APP_STATES["EXIT"] = 3] = "EXIT";
})(APP_STATES ||= {});
var app_states = {
  [0 /* MAIN_MENU */]: {
    on_enter(app) {
      return;
    },
    on_leave(app) {
      return;
    },
    update(app, dt) {
      return;
    }
  },
  [1 /* LOADING */]: {
    on_enter(app) {
      if (app.world == null) {
        const config = {};
        app.world = init_world({});
      }
      console.log("Game has loaded");
      change_state(2 /* IN_GAME */, app);
      return;
    },
    on_leave(app) {
      console.log("Done loading, trasitioning to game");
      return;
    },
    update(app, dt) {
      return;
    }
  },
  [2 /* IN_GAME */]: {
    on_enter(app) {
      console.log("Finally Entered on the Game");
      setTimeout(() => {
        console.log("returning to main menu");
        change_state(0 /* MAIN_MENU */, app);
      }, 5000);
      return;
    },
    on_leave(app) {
      console.log("Leaving game");
      return;
    },
    update(app, dt) {
      if (app.world == null)
        throw new Error("[main:update]: World is null");
      update_lifetime(dt, app.world);
      update_movement(dt, app.world);
      update_pin(dt, app.world);
      update_cleanup(app.world);
      update_debug(dt);
      update_render_debugger(dt);
      render_game(dt, app.world);
      return;
    }
  },
  [3 /* EXIT */]: {}
};
function init_app(default_config) {
  const app = {
    running: true,
    state: 0 /* MAIN_MENU */,
    next_state: null,
    input: null,
    world: null
  };
  app.input = init_input(app), init_canvas();
  init_main_menu(app);
  return app;
}
function change_state(new_state, app) {
  if (app.state === new_state)
    return;
  app.next_state = new_state;
}
function process_state_transition(app) {
  if (app.next_state === null)
    return;
  if (app.state === app.next_state) {
    app.next_state = null;
    return;
  }
  app_states[app.state]?.on_leave?.(app);
  app.state = app.next_state;
  app.next_state = null;
  app_states[app.state]?.on_enter?.(app);
}
function main() {
  console.log("hello world!");
  try {
    let app_loop = function(timestamp) {
      if (!app.running)
        return;
      let dt = previous_timestamp === 0 ? 0 : (timestamp - previous_timestamp) / 1000;
      previous_timestamp = timestamp;
      dt = Math.min(dt, 0.033);
      process_state_transition(app);
      document.body.setAttribute("app-state", APP_STATES[app.state]);
      app_states[app.state]?.update?.(app, dt);
      requestAnimationFrame(app_loop);
    };
    const app = init_app({});
    let previous_timestamp = 0;
    app.running = true;
    requestAnimationFrame(app_loop);
  } catch (e) {
    console.log(e);
  }
}
main();
export {
  APP_STATES,
  change_state
};
