import { world_to_viewport } from "../camera.ts";
import { create_entity_template, ENTITY_TYPE } from "../components/entities.ts";
import { add_lifetime } from "../components/lifetime.ts";
import { add_sprite, SPRITE_TYPE } from "../components/sprite.ts";
import { add_transform } from "../components/transform.ts";
import { World } from "../world.ts";

type Click_Pointer = {
    type:ENTITY_TYPE,
    radius: number,
    x:number,
    y:number,
    sprite_type: SPRITE_TYPE,
    sprite_color: string,
    lifetime: number
}

export const attack_click_pointer:Click_Pointer = {
    type:ENTITY_TYPE.VISUAL_ENTITY,
    radius: 10,
    x:0,
    y:0,
    sprite_type: SPRITE_TYPE.CIRCLE,
    sprite_color: "red",
    lifetime: 0.2
}

export const move_click_pointer:Click_Pointer = {
    type:ENTITY_TYPE.VISUAL_ENTITY,
    radius: 10,
    x:0,
    y:0,
    sprite_type: SPRITE_TYPE.CIRCLE,
    sprite_color: "blue",
    lifetime: 0.2
}

export function spawn_click_pointer(click_pointer_data:Click_Pointer, world:World){
    const entity_pool = world.entities;
    const entity_id = entity_pool.create_id();

    const entity_template = {
        ...create_entity_template(),
        eid:entity_id,
        active:true,
        type:click_pointer_data.type
    }

    entity_pool.add({
        ...entity_template
    });

    add_transform(entity_id, world, click_pointer_data);

    add_sprite(entity_id, world, click_pointer_data);

    add_lifetime(entity_id, world, click_pointer_data);

    /** O lifestime system em tese apenas checaria se entity.active = true 
     * E se sim, executar a remoção da entidade.
     * O problema então vira em quem vai por exemplo controlar o ciclo de vida dessa entidade?
     * Supondo que no momento que ela spawnar, ela fique 2 segundos viva e depois suma.
     * Em tese ela inicia com active = true e depois de 2 segundos vai para active = false;
     * Mas quem vai fazer a troca dela de true para false? 
     * Por exemplo no caso do player e entitdades podemos ter uma componente HP que checa
     * a hp dele e pode trocar o active para false, spawnar um corpse e etc. 
     * 
     * Mas e quanto a coisas tão simples que elas nao tem nenhum controle sobre elas como esse clicker?
     * Onde estará o timer de vida dele?
     * **/
    return entity_id;
}