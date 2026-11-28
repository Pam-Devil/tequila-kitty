export enum ENTITY_TYPE {
    PLAYER =  1,
    ENEMY = 2,
    BULLET = 4,
    PICKUP =  8,
    WALL =  32,
    PARTICLE = 64
}

export function create_entity_template(){
    return {
        eid:null,
        active:true,
        type:null
    }
}

const entity_template_obj = create_entity_template();

export const entity_template = {
    id_field: Object.keys(entity_template_obj)[0],
    fields: Object.keys(entity_template_obj)
}


