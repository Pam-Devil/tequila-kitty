import { control_template } from "./components/control.ts";
import { entity_template } from "./components/entities.ts";
import { create_collision_grid, hitbox_template } from "./components/hitbox.ts";
import { directional_movement_template, regular_movement_template } from "./components/movement.ts";
import { sprite_template } from "./components/sprite.ts";
import { transform_template } from "./components/transform.ts";
import { App } from "./main.ts"
import { create_player } from "./player.ts";
import { create_pool } from "./pool_factory.ts";

export type World = {
    entities: any,
    transform:any,
    movement:any,
    control:any,
    sprites:any,
    hitbox:any,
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
            directional: create_pool(directional_movement_template.fields, directional_movement_template.id_field),
            regular: create_pool(regular_movement_template.fields, regular_movement_template.id_field)
        },
        control:create_pool(control_template.fields, control_template.id_field),
        sprites:create_pool(sprite_template.fields, sprite_template.id_field),
        hitbox:create_pool(hitbox_template.fields, hitbox_template.id_field),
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