import { MOVEMENT_TYPE } from "../components/movement.ts";
import { World } from "../world.ts";

export function get_rotation_to_target(px:number,py:number,tx:number,ty:number):number{
    const terms = [px * tx, py * ty]
    
    const cross = terms[0] - terms[1];
    const dot = terms[0] + terms[1];
    
    return Math.atan2(cross, dot);
}

function process_directional_movement(owner_id: number, world: World, dt: number) {
    const directional = world.movement.directional
    const transform = world.transform

    if (owner_id == null) return;
    const i = directional.indexOf(owner_id);
    if (owner_id == -1) return;

    const owner_t_id = transform.indexOf(owner_id);
    if (owner_t_id === -1) return;

    const owner_x = transform.data.x[owner_t_id];
    const owner_y = transform.data.y[owner_t_id];
    const owner_rot = transform.data.rotation[owner_t_id];
    const owner_vel = directional.data.velocity[i];
    const owner_turn_speed = directional.data.turn_speed[i];

    const target_x = directional.data.target_x[i];
    const target_y = directional.data.target_y[i];

    //const target_x = transform.data.x[target_t_id];
    //const target_y = transform.data.y[target_t_id];

    const dx = target_x - owner_x;
    const dy = target_y - owner_y;

    if (dx === 0 && dy === 0) return;

    const distance_sq = dx * dx + dy * dy;

    const arrival_distance = 5;

    if (distance_sq <= arrival_distance * arrival_distance) {
        return;
    } 

    const dir_x = Math.cos(owner_rot);
    const dir_y = Math.sin(owner_rot);

    const cross = dir_x * dy - dir_y * dx;
    const dot = dir_x * dx + dir_y * dy;

    const angle_diff = Math.atan2(cross, dot);

    const max_rot = owner_turn_speed * dt

    const rotation = Math.max(
        -max_rot,
        Math.min(angle_diff, max_rot)
    );

    const new_rotation = owner_rot + rotation;

    transform.data.rotation[owner_t_id] = new_rotation;
    const distance = Math.sqrt(distance_sq);

    if (Math.abs(angle_diff) <= max_rot) {
        const move_x = Math.cos(new_rotation);
        const move_y = Math.sin(new_rotation);

        const step = Math.min(owner_vel * dt, distance);

        transform.data.x[owner_t_id] += move_x * step;
        transform.data.y[owner_t_id] += move_y * step;
    }
}

export function update_movement(dt:number, world:World){
    
    const movement = world.movement.nature
    
    for (let i = 0; i < movement.size; i++) {
        
        if(!(movement.data.can_move[i])) {
            console.error("cant move");
        
            continue
        };
        
        const owner_id = movement.data.owner_id[i];
        
        if(owner_id == null) {
            console.error("Owner not found")
            continue;
        };

        const active_type = movement.data.active_type[i];
        switch(active_type){
            case MOVEMENT_TYPE.DIRECTIONAL:{
                console.log("Trying to move towards target");
                process_directional_movement(owner_id, world, dt);
                break;
            }
            case MOVEMENT_TYPE.REGULAR:{

                console.log("Trying to move in a direction");
                //process_regular_movement(owner_id, world, dt);
                break;
            }
            case MOVEMENT_TYPE.DASH:{
                //process_dash_movement(owner_id, world, dt);
                break;
            }
            case MOVEMENT_TYPE.BLINK:{
                //process_blink_movement(owner_id, world,dt);
                break;
            }
        }
    }
}
