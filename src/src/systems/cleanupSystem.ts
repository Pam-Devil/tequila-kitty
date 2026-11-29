import { entity_template } from "../components/entities.ts";
import { hitboxIndexByOwner, remove_hitbox } from "../components/hitbox.ts";
import { World } from "../world.ts";

function remove_entity(entity_id:number, world:World){
    //primeira coisa é remover hitbox e sprite.
    const hitbox_index = hitboxIndexByOwner(entity_id);
    const hitbox_id = world.hitbox.data.hitbox_id[hitbox_index];
    if(hitbox_id != null) {
        remove_hitbox(hitbox_id, world);
    }
    world.transform.remove(entity_id);
    world.movement.nature.remove(entity_id);
    world.movement.directional.remove(entity_id);
    world.movement.regular.remove(entity_id);
    world.lifetime.remove(entity_id);
    world.control.remove(entity_id);
    world.sprites.remove(entity_id);
    world.pin.remove(entity_id);

    world.entities.remove(entity_id);
}

export function update_cleanup(world:World){
    const entities = world.entities
    
    for(let i = entities.size - 1; i >= 0; i--){
        if(entities.data.active[i]) continue

        const entity_id = entities.data.eid[i];
        if(entity_id == null) continue;

        remove_entity(entity_id, world);
    }
}