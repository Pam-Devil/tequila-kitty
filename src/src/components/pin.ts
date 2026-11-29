import { create_pool_template } from "../pool_factory.ts";
import { World } from "../world.ts";

export type Pin = {
    owner_id: number | null,
    attached_id: number | null,
}

function create_pin_template():Pin{
    return {
        owner_id:null,
        attached_id: null,
    }
}

const transform_template_obj:Pin = create_pin_template();

export const pin_template = create_pool_template(transform_template_obj, "owner_id"); 

export function add_pin(owner_id:number, world:World, entity_data:any){
    world.pin.add({
        ...create_pin_template(),
        owner_id,
    });
}

export function pin_attach_to(attach_to_id:number, pin_id:number, world:World){
    const i = world.pin.indexOf(pin_id);
    if(i == -1) return;

    const attached_t_index = world.transform.indexOf(attach_to_id);
    if(attached_t_index == -1) return;

    world.pin.data.attached_id[i] = attach_to_id;
}
