import { World } from "../world.ts";

function create_transform_template(){
    return {
        owner_id:null,
        x:0,
        y:0,
    }
}

const transform_template_obj = create_transform_template();

export const transform_template = {
    id_field: Object.keys(transform_template_obj)[0],
    fields: Object.keys(transform_template_obj)
}

export function add_transform(owner_id:number, world:World, entity_data:any){
    world.transform.add({
        ...create_transform_template(),
        owner_id,
        x: entity_data.x ?? 0,
        y: entity_data.y ?? 0
    });
}