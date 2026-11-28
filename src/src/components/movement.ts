import { World } from "../world.ts";

export enum MOVEMENT_TYPE {
    REGULAR,
    DIRECTIONAL
}
function create_directional_movement_template(){
    return {
        owner_id:null,
        target_id:null,
        velocity:0
    }
}
function create_regular_movement_template(){
    return {
        owner_eid:null,
        vel_x:0,
        vel_y:0,
    }
}

const directional_movement_template_obj = create_directional_movement_template();
const regular_movement_template_obj = create_regular_movement_template();

export const directional_movement_template = {
    id_field: Object.keys(directional_movement_template_obj)[0],
    fields: Object.keys(directional_movement_template_obj)
}

export const regular_movement_template = {
    id_field: Object.keys(regular_movement_template_obj)[0],
    fields: Object.keys(regular_movement_template_obj)
}

export function add_directional_movement(owner_id:number, world:World, entity_data:any){
    world.movement.directional.add({
        ...create_directional_movement_template(),
        owner_id,

        velocity: entity_data.velocity ? entity_data.velocity : 0,
    });
}

export function add_regular_movement(owner_id:number, world:World, entity_data:any){
    world.movement.regular.add({
        ...create_regular_movement_template(),
        owner_id,
        vel_x: entity_data.vel_x ?? 0,
        vel_y: entity_data.vel_y ?? 0,
    });
}