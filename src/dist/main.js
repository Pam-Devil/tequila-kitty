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
function draw_sprite(vec, width, height, sprite) {
  if (ctx == null)
    throw new Error("[render:draw_sprite]:Error: ctx is null");
  ctx.drawImage(sprite, vec.x, vec.y, width, height);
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

// src/src/components/lifetime.ts
function create_lifetime_template() {
  return {
    owner_id: null,
    remaining: 1
  };
}
var transform_template_obj = create_lifetime_template();
var lifetime_template = create_pool_template(transform_template_obj, "owner_id");
function add_lifetime(owner_id, world, entity_data) {
  world.lifetime.add({
    ...create_lifetime_template(),
    owner_id,
    remaining: entity_data.lifetime ?? 0
  });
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

// src/src/click_pointer.ts
var attack_click_pointer = {
  type: 128 /* VISUAL_ENTITY */,
  radius: 10,
  x: 0,
  y: 0,
  sprite_type: 2 /* CIRCLE */,
  sprite_color: "red",
  lifetime: 2
};
var move_click_pointer = {
  type: 128 /* VISUAL_ENTITY */,
  radius: 10,
  x: 0,
  y: 0,
  sprite_type: 2 /* CIRCLE */,
  sprite_color: "blue",
  lifetime: 2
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
        console.log("Spawning click!");
        spawn_click_pointer({
          ...attack_click_pointer,
          ...world_pos
        }, app.world);
      }
    }
    if (e.button === 2) {
      console.log("Right click");
      if (app.world) {
        console.log("Spawning click!");
        const world_pos = viewport_to_world(viewport_pos);
        spawn_click_pointer({
          ...move_click_pointer,
          ...world_pos
        }, app.world);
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
    switch (sprite_type) {
      case 0 /* SPRITE */: {
        const path = world.sprites.data.path[i];
        const sprite = world.sprites.data.sprite[i];
        if (path == null)
          break;
        draw_sprite(position, world.sprites.data.width[i] * camera.zoom, world.sprites.data.height[i] * camera.zoom, sprite ?? create_sprite(path));
        break;
      }
      case 2 /* CIRCLE */: {
        const radius = world.sprites.data.radius[i];
        const color = world.sprites.data.color[i] ?? "white";
        if (radius == null || radius <= 0)
          break;
        console.log("Rendering circle");
        console.log("Circle:", {
          radius,
          color,
          ...position
        });
        draw_circle(position, radius, color);
        break;
      }
    }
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
function create_collision_grid() {
  return {};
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
function add_directional_movement(owner_id, world, entity_data) {
  world.movement.directional.add({
    ...create_directional_movement_template(),
    owner_id,
    velocity: entity_data.velocity ?? 0,
    turn_speed: entity_data.turn_speed ?? 10
  });
}

// src/src/player.ts
var player_data = {
  type: 1 /* PLAYER */,
  velocity: 20,
  layer: 1 /* PLAYER */,
  mask: 2 /* ENEMY */ | 8 /* ENEMY_BULLET */ | 64 /* WALL */ | 16 /* PICKUP */,
  radius: 10,
  canvas_bounded: true,
  check_nearby: true,
  graze_hitbox_id: null,
  x: 0,
  y: 0,
  rotation: 0,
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
  add_directional_movement(player_id, world, player_data);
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
