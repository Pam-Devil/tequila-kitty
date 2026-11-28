import { create_pool_template, PoolTemplate } from "../pool_factory.ts";
import { World } from "../world.ts";

export type Control = {
    owner_id: number | null;
    up:boolean;
    down:boolean;
    left:boolean;
    right:boolean;
}

function create_control_template():Control{
    return {
        owner_id: null,
        up: false,
        down: false,
        left: false,
        right: false,
    }
}

const control_template_obj:Control = create_control_template();

export const control_template = create_pool_template(control_template_obj,"owner_id");

export function add_control(owner_id:number, world:World){
    world.control.add({
        ...create_control_template(),
        owner_id
    })
}