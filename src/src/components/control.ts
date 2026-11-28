import { World } from "../world.ts";

function create_control_template() {
    return {
        owner_id: null,
        up: false,
        down: false,
        left: false,
        right: false,
    }
}

const control_template_obj = create_control_template();

export const control_template = {
    id_field: Object.keys(control_template_obj)[0],
    fields: Object.keys(control_template_obj)
}

export function add_control(owner_id:number, world:World){
    world.control.add({
        ...create_control_template(),
        owner_id
    })
}