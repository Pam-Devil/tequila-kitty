import { World } from "../world.ts";
import { ENTITY_TYPE } from "./entities";

export enum LAYER{
    PLAYER = 1,
    ENEMY = 2,
    PLAYER_BULLET = 4,
    ENEMY_BULLET = 8,
    PICKUP = 16,
    GRAZE = 32,
    WALL = 64
}

function create_hitbox_template(){
    return {
        hitbox_id:null,
        owner_id:null,
        owner_type:null,
        layer:null,
        mask:null,
        active: false,
        radius:0,
        x:0,
        y:0,
        canvas_bounded: true,
        check_nearby: false
    }
}

const hitbox_template_obj = create_hitbox_template();

export const hitbox_template = {
    id_field: Object.keys(hitbox_template_obj)[0],
    fields: Object.keys(hitbox_template_obj)
}

export function add_hitbox(owner_id:number, world:World, entity_data:any){
    world.hitbox.add({
        ...create_hitbox_template(),
        hitbox:world.hitbox.create_id(),
        owner_id,
        owner_type: entity_data.owner_type ?? null,
        layer: entity_data.layer ?? ENTITY_TYPE.WALL,
        mask: entity_data.mask ?? (ENTITY_TYPE.PLAYER | ENTITY_TYPE.ENEMY),
        active: true,
        x: entity_data.x ?? 0,
        y: entity_data.y ?? 0,
        radius: entity_data.radius ?? 0,
        canvas_bounded: entity_data.canvas_bounded ?? true,
        check_nearby: entity_data.check_nearby ?? false,
    });
}

// collision grid

export function create_collision_grid(){
    return {};
}