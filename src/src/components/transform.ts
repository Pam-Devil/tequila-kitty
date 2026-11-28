import { create_pool_template } from "../pool_factory.ts";
import { World } from "../world.ts";

export type Transform = {
    owner_id: number | null,
    x: number,
    y: number,
    rotation:number
}

function create_transform_template():Transform{
    return {
        owner_id:null,
        x:0,
        y:0,
        rotation:0
    }
}

const transform_template_obj:Transform = create_transform_template();

export const transform_template = create_pool_template(transform_template_obj, "owner_id"); 

export function add_transform(owner_id:number, world:World, entity_data:any){
    world.transform.add({
        ...create_transform_template(),
        owner_id,
        x: entity_data.x ?? 0,
        y: entity_data.y ?? 0,
        rotation:entity_data.rotation ?? 0
    });
}