import { world_to_viewport } from "../camera.ts";
import { GAME_WIDTH, Viewport_VEC2D } from "../render.ts";
import { World } from "../world.ts";
import { hitbox_template } from "./hitbox.ts";

export enum SPRITE_TYPE {
    SPRITE,
    SQUARE,
    CIRCLE,
    TRIANGLE,
    PILL
}

export function create_sprite_template(){
    return {
        owner_id:null,
        active:true,
        type:null,
        x:0,
        y:0,
        radius:0,
        width:0,
        height:0
    }
}

const sprite_template_obj = create_sprite_template();

export const sprite_template = {
    id_field: Object.keys(sprite_template_obj)[0],
    fields: Object.keys(sprite_template_obj)
}

export function add_sprite(owner_id:number, world:World, entity_data:any){
    world.sprites.add({
        ...create_sprite_template(),
        owner_id,
        type: entity_data.sprite_type ?? SPRITE_TYPE.CIRCLE,
        radius: entity_data.sprite_radius ?? 5,
        width: entity_data.sprite_width ?? 0,
        height: entity_data.sprite_height ?? 0,
        x: entity_data.x ?? 0,
        y: entity_data.y ?? 0,
    });
}
