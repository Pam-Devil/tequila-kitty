import { world_to_viewport } from "../camera.ts";
import { create_pool_template } from "../pool_factory.ts";
import { create_sprite, GAME_WIDTH, Viewport_VEC2D } from "../render.ts";
import { World } from "../world.ts";
import { hitbox_template } from "./hitbox.ts";

export enum SPRITE_TYPE {
    SPRITE,
    SQUARE,
    CIRCLE,
    TRIANGLE,
    PILL
}

export type Sprite = {
        owner_id:number | null,
        active:boolean,
        type:SPRITE_TYPE | null,
        x:number,
        y:number,
        radius:number,
        width:number,
        height:number,
        path: string | null,
        color: string | null,
        sprite: HTMLImageElement | null
}

export function create_sprite_template():Sprite{
    return {
        owner_id:null,
        active:true,
        type:null,
        x:0,
        y:0,
        radius:0,
        width:0,
        height:0,
        path:null,
        color: null,
        sprite: null,
    }
}

const sprite_template_obj:Sprite = create_sprite_template();

export const sprite_template = create_pool_template(sprite_template_obj, "owner_id"); 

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
        path: entity_data.sprite_path ?? null,
        color: entity_data.sprite_color ?? null
    });
}
