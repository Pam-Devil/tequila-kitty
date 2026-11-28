import { create_pool_template } from "../pool_factory.ts";
import { World } from "../world.ts";

export type Lifetime = {
    owner_id: number | null,
    remaining:number
}

function create_lifetime_template():Lifetime{
    return {
        owner_id:null,
        remaining: 1
    }
}

const transform_template_obj:Lifetime= create_lifetime_template();

export const lifetime_template = create_pool_template(transform_template_obj, "owner_id"); 

export function add_lifetime(owner_id:number, world:World, entity_data:any){
    world.lifetime.add({
        ...create_lifetime_template(),
        owner_id,
        remaining: entity_data.lifetime ?? 0
    });
}