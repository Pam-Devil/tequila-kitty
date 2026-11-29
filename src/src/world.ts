import { Control, control_template } from "./components/control.ts";
import { Entity, entity_template } from "./components/entities.ts";
import { create_collision_grid, Hitbox, hitbox_template } from "./components/hitbox.ts";
import { Lifetime, lifetime_template } from "./components/lifetime.ts";
import { Directional_Movement, directional_movement_template, Movement, movement_template, Regular_Movement, regular_movement_template } from "./components/movement.ts";
import { Sprite, sprite_template } from "./components/sprite.ts";
import { Transform, transform_template } from "./components/transform.ts";
import { App } from "./main.ts"
import { create_player } from "./entities/player.ts";
import { create_pool, Pool } from "./pool_factory.ts";
import { Pin, pin_template } from "./components/pin.ts";

export type World = {
    entities: Pool<Entity,"eid">,
    transform:Pool<Transform,"owner_id">,
    movement:{
        nature:Pool<Movement, "owner_id">,
        directional:Pool<Directional_Movement, "owner_id">,
        regular:Pool<Regular_Movement,"owner_id">
    },
    lifetime:Pool<Lifetime,"owner_id">,
    control:Pool<Control,"owner_id">,
    sprites:Pool<Sprite,"owner_id">,
    hitbox:Pool<Hitbox,"hitbox_id">,
    pin: Pool<Pin,"owner_id">,
    collision_grid:any,
    player:any

    /** 
     * Estas todas são pools SoAs em world. Que representam as componentes que cada coisa pode ter. 
     * Tudo é uma entidade, o que diferencia as entidades entre si são as componentes que elas carregam
     * 
     *  **/
}

export function init_world(config:any):World{
    const world:World = {
        entities:create_pool(entity_template.fields, entity_template.id_field),
        transform:create_pool(transform_template.fields, transform_template.id_field),
        movement:{
            nature: create_pool(movement_template.fields, movement_template.id_field ),
            directional: create_pool(directional_movement_template.fields, directional_movement_template.id_field),
            regular: create_pool(regular_movement_template.fields, regular_movement_template.id_field)
        },
        lifetime: create_pool<Lifetime,"owner_id">(lifetime_template.fields, lifetime_template.id_field),
        control:create_pool<Control, "owner_id">(control_template.fields, control_template.id_field),
        sprites:create_pool(sprite_template.fields, sprite_template.id_field),
        hitbox:create_pool(hitbox_template.fields, hitbox_template.id_field),
        pin:create_pool(pin_template.fields, pin_template.id_field),
        collision_grid: create_collision_grid(),
        player: null
    }
    world.player = create_player(world);
    //whatever else is needed as I see it

    return world;
}

export function destroy_world(app:App){
    app.world = null;
}

export function get_world(app:App):World{
    if(app.world === null){
        throw new Error("[world:get_world]:World is null!");
    }
    return app.world;
}