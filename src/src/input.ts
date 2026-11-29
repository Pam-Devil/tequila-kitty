import { viewport_to_world, world_to_viewport } from "./camera.ts";
import { Attack_Move_Indicator_data, spawn_attack_indicator } from "./entities/attack_range.ts";
import { attack_click_pointer, move_click_pointer, spawn_click_pointer } from "./entities/click_pointer.ts";
import { App } from "./main.ts";
import { canvas, Viewport_VEC2D, World_VEC2D } from "./render.ts";

type Viewport_val = number;
type World_val = number;



export type InputSystem = {
    mouse:Viewport_VEC2D
}


/* function get_mouse_cord(pos:Viewport_VEC2D):string{
    return `Mouse pos: (${pos.x}, ${pos.y})`
} */


export function init_input(app:App) {
    const input: InputSystem = {
        mouse: {
            x: 0,
            y: 0
        }
    }
    window.addEventListener("contextmenu", (event: MouseEvent) => {
        event.preventDefault();
    });

    window.addEventListener("pointermove", (e:PointerEvent) => {
        input.mouse.x = e.clientX;
        input.mouse.y = e.clientY;
    });
        let toggle_attack_move = false;
        let attack_move_indicator_id:number | null = null;
    window.addEventListener("keydown", (e) => {


        if (e.code === "KeyA") {
            console.log("AttackMove");
            toggle_attack_move = !toggle_attack_move;

            if (app.world) {
                if (toggle_attack_move == true) {
                    attack_move_indicator_id = spawn_attack_indicator(Attack_Move_Indicator_data, app.world);
                } else {
                    console.log("Closing attack move");
                    if (attack_move_indicator_id == null) return;
                    const i = app.world.entities.indexOf(attack_move_indicator_id);
                    if (i == -1) return;
                    app.world.entities.data.active[i] = false;
                }
            }
        }
    })

    window.addEventListener("pointerdown", (e: PointerEvent) => {
        console.log(`X:${e.clientX}, Y:${e.clientY}`);
        const rect = canvas.getBoundingClientRect();
        const viewport_pos = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
        const world_pos:World_VEC2D = viewport_to_world(viewport_pos)
        
        if(e.button === 0){
            console.log("Left click");
            if(app.world){
                console.log("Attack move!");

                spawn_click_pointer({
                    ...attack_click_pointer,
                    ...world_pos
                }, app.world);
            }

        }
        if (e.button === 2) {
            console.log("Right click");
            if(app.world){
                console.log("Move click!");
                const world_pos:World_VEC2D = viewport_to_world(viewport_pos)

                const click_id =  spawn_click_pointer({
                    ...move_click_pointer,
                    ...world_pos
                }, app.world);

                const player_id = app.world.player.eid;

                const p_movement_index = app.world.movement.directional.indexOf(player_id);
                if(p_movement_index == -1) return;

                app.world.movement.directional.data.target_x[p_movement_index] = world_pos.x;
                app.world.movement.directional.data.target_y[p_movement_index] = world_pos.y;
            }
        }
    });

    return input;
}