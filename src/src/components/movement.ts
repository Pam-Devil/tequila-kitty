import { create_pool_template } from "../pool_factory.ts";
import { World } from "../world.ts";

export enum MOVEMENT_TYPE {
    REGULAR,
    DIRECTIONAL,
    DASH,
    BLINK
}

export type Movement = {
    owner_id:number | null,
    active_type: MOVEMENT_TYPE,
    can_move: boolean,
}

export type Directional_Movement = {
        owner_id:number | null,
        target_id:number | null,
        target_x:number,
        target_y:number,
        velocity: number,
        turn_speed:number
}

export type Regular_Movement = {
        owner_id:number | null,
        vel_x:number,
        vel_y:number,
}

function create_movement_template():Movement{
    return {
       owner_id:null,
       active_type: MOVEMENT_TYPE.REGULAR,
       can_move: true
    }
}

function create_directional_movement_template():Directional_Movement{
    return {
        owner_id:null,
        target_id:null,
        target_x:0,
        target_y:0,
        velocity:0,
        turn_speed:10,
    }
}
function create_regular_movement_template():Regular_Movement{
    return {
        owner_id:null,
        vel_x:0,
        vel_y:0,
    }
}
const movement_template_obj:Movement = create_movement_template();
const directional_movement_template_obj:Directional_Movement = create_directional_movement_template();
const regular_movement_template_obj:Regular_Movement = create_regular_movement_template();

export const movement_template = create_pool_template(movement_template_obj, "owner_id");

export const directional_movement_template = create_pool_template(directional_movement_template_obj, "owner_id");

export const regular_movement_template = create_pool_template(regular_movement_template_obj, "owner_id");

export function add_movement(owner_id:number, world:World, entity_data:any){
    world.movement.nature.add({
        ...create_movement_template(),
        owner_id,
    })
}

export function change_movement(owner_id:number, world:World, movement:MOVEMENT_TYPE){
    const movement_id =  world.movement.nature.indexOf(owner_id);
    if(movement_id == -1) return;

    if(world.movement.nature.data.active_type[movement_id] == movement) return;

    world.movement.nature.data.active_type[movement_id] = movement;
}

export function add_directional_movement(owner_id:number, world:World, entity_data:any){
    world.movement.directional.add({
        ...create_directional_movement_template(),
        owner_id,
        velocity: entity_data.velocity ?? 0,
        turn_speed: entity_data.turn_speed ?? 10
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