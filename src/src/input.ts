import { viewport_to_world, world_to_viewport } from "./camera.ts";
import { attack_click_pointer, move_click_pointer, spawn_click_pointer } from "./click_pointer.ts";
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
                console.log("Spawning click!");

                spawn_click_pointer({
                    ...attack_click_pointer,
                    ...world_pos
                }, app.world);
            }

        }
        if (e.button === 2) {
            console.log("Right click");
            if(app.world){
                console.log("Spawning click!");
                const world_pos:World_VEC2D = viewport_to_world(viewport_pos)

                spawn_click_pointer({
                    ...move_click_pointer,
                    ...world_pos
                }, app.world);
            }
        }
    });

    return input;
}