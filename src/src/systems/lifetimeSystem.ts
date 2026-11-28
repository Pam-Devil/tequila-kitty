import { World } from "../world.ts";

export function update_lifetime(dt:number, world:World){
    const lifetime = world.lifetime;
    
    for(let i = 0; i < lifetime.size; i++){
        
        const entity_id = lifetime.data.owner_id[i];
        if(entity_id === null) continue;
        
        const entity_index = world.entities.indexOf(entity_id);
        if(entity_index == -1) continue;

        if(!world.entities.data.active[entity_index]) continue;

        lifetime.data.remaining[i] -= dt;

        if(lifetime.data.remaining[i] <= 0){
            world.entities.data.active[entity_index] = false;
        }
    }
}