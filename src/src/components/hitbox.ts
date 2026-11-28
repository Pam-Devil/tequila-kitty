import { create_pool_template } from "../pool_factory.ts";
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

export type Hitbox = {
        hitbox_id:number | null,
        owner_id: number | null,
        owner_type: ENTITY_TYPE |null,
        layer:LAYER | null,
        mask:LAYER | null,
        active:boolean,
        radius:number,
        x:number,
        y:number,
        canvas_bounded: boolean,
        check_nearby: boolean
}

function create_hitbox_template():Hitbox{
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

let hitbox_index_by_owner:number[] = [];

const indexByOwner = new Map();

export function hitboxIndexByOwner(eid:number):number {
    return indexByOwner.get(eid) ?? -1;
}

const hitbox_template_obj:Hitbox = create_hitbox_template();

export const hitbox_template = create_pool_template(hitbox_template_obj, "hitbox_id"); 

export function add_hitbox(owner_id:number, world:World, entity_data:any){
    const hitbox_id = world.hitbox.create_id()
    world.hitbox.add({
        ...create_hitbox_template(),
        hitbox_id:hitbox_id,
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

    const hitbox_index = world.hitbox.indexOf(hitbox_id);

    indexByOwner.set(owner_id, hitbox_index);
}

export function remove_hitbox(hitbox_id: number, world: World) {

    const hitbox = world.hitbox;
    const index = hitbox.indexOf(hitbox_id);

    if (index === -1) return;

    const owner_id = hitbox.data.owner_id[index];

    if(owner_id == null) return;

    indexByOwner.delete(owner_id);

    const last_index = hitbox.size - 1;
    const moved_owner_id = hitbox.data.owner_id[last_index];

    hitbox.remove(index);

    if (index !== last_index && moved_owner_id != null) {
        indexByOwner.set(moved_owner_id, index)
    }
}

/** 
 * Se cada entidade só pode possuir um hitbox, esse índice é perfeito.

Se futuramente uma entidade puder possuir múltiplos hitboxes
(por exemplo, um boss com hitboxes independentes para cabeça, 
corpo e braços), precisarei trocar:
Record<number, number> por algo como
Record<number, number[]>
 * **/


// collision grid

export function create_collision_grid(){
    return {};
}