import { World } from "../world";

export function update_pin(dt: number, world: World) {
    const pin = world.pin;
    const transform = world.transform

    for (let i = 0; i < pin.size; i++) {

        const pin_id = pin.data.owner_id[i];
        if (pin_id == null) continue;

        const attached_id = pin.data.attached_id[i];
        if (attached_id == null) continue;

        const attached_t_index = transform.indexOf(attached_id);
        if (attached_t_index == -1) return;

        const pin_t_index = transform.indexOf(pin_id);
        if (pin_t_index == -1) return;

        transform.data.x[pin_t_index] = transform.data.x[attached_t_index]
        transform.data.y[pin_t_index] = transform.data.y[attached_t_index]
        transform.data.rotation[pin_t_index] = transform.data.rotation[attached_t_index]
    }
}