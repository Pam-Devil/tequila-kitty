import { create_pool_template } from "../pool_factory";

export enum ENTITY_TYPE {
    PLAYER =  1,
    ENEMY = 2,
    BULLET = 4,
    PICKUP =  8,
    WALL =  32,
    PARTICLE = 64,
    VISUAL_ENTITY = 128
}

export type Entity = {
    eid: number | null,
    active:boolean,
    type: ENTITY_TYPE | null
}

export function create_entity_template():Entity{
    return {
        eid:null,
        active:true,
        type:null
    }
}

const entity_template_obj:Entity = create_entity_template();

export const entity_template = create_pool_template(entity_template_obj, "eid");


