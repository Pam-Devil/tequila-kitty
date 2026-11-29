import { create_entity_template, ENTITY_TYPE } from "../components/entities"
import { add_pin, pin_attach_to } from "../components/pin";
import { add_sprite, SPRITE_TYPE } from "../components/sprite"
import { add_transform } from "../components/transform";
import { World } from "../world";

type Attack_Move_Indicator = {
    type:ENTITY_TYPE,
    radius: number,
    x:number,
    y:number,
    sprite_type: SPRITE_TYPE,
    sprite_color: string,
    sprite_radius: number | null
}

export const Attack_Move_Indicator_data:Attack_Move_Indicator= {
    type:ENTITY_TYPE.VISUAL_ENTITY,
    radius: 80,
    x:0,
    y:0,
    sprite_type: SPRITE_TYPE.CIRCLE,
    sprite_color: "rgba(64, 188, 140, 0.61)",
    sprite_radius: 80
}

export function spawn_attack_indicator(Attack_Move_Indicator_data:Attack_Move_Indicator, world:World){
    const entity_pool = world.entities;
    const entity_id = entity_pool.create_id();

    const entity_template = {
        ...create_entity_template(),
        eid:entity_id,
        active:true,
        type:Attack_Move_Indicator_data.type
    }

    entity_pool.add({
        ...entity_template
    });

    add_transform(entity_id, world, Attack_Move_Indicator_data);

    add_pin(entity_id, world, Attack_Move_Indicator_data);
    pin_attach_to(world.player.eid, entity_id, world);

    add_sprite(entity_id, world, Attack_Move_Indicator_data);

    return entity_id;
}
