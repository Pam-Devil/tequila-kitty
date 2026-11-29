import { add_control } from "../components/control.ts";
import { create_entity_template, entity_template, ENTITY_TYPE } from "../components/entities.ts";
import { add_hitbox, LAYER } from "../components/hitbox.ts";
import { add_directional_movement, add_movement, change_movement, MOVEMENT_TYPE } from "../components/movement.ts";
import { add_sprite, SPRITE_TYPE } from "../components/sprite.ts";
import { add_transform } from "../components/transform.ts";
import { create_sprite } from "../render.ts";
import { World } from "../world.ts";

export const player_data = {
    type: ENTITY_TYPE.PLAYER,
    velocity: 200,
    layer: LAYER.PLAYER,
    mask: LAYER.ENEMY | LAYER.ENEMY_BULLET | LAYER.WALL | LAYER.PICKUP,
    radius: 10,
    canvas_bounded: true,
    check_nearby: true,
    graze_hitbox_id: null,
    x: 0,
    y: 0,
    rotation: -Math.PI / 2,
    turn_speed: 50,
    hitbox_radius: 20,
    sprite_type: SPRITE_TYPE.SPRITE,
    sprite_width: 128 * 0.8,
    sprite_height: 165 * 0.8,
    sprite_path: "./src/assets/char_sprite.png"
}

export function create_player(world:World){
    /**  
     * Player é uma entidade com:
     *      - transform, v
     *      - movement, v
     *      - hitbox v
     *      - e control v 
     *      que vive no collision grid x 
     *      E checa por todos os nearby a ele
    **/

    const entity_pool = world.entities;
    const player_id = entity_pool.create_id();

    const player_template = {
        ...create_entity_template(),
        eid:player_id,
        active:true,
        type:player_data.type
    }
    
    entity_pool.add({
        ...player_template
    });

    add_control(player_id, world);
    add_transform(player_id, world, player_data);

    add_movement(player_id,world, player_data);
    add_directional_movement(player_id, world, player_data);
    change_movement(player_id,world, MOVEMENT_TYPE.DIRECTIONAL);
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
    }
}