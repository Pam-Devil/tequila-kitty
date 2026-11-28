import { Viewport_VEC2D } from "./render.ts";

type Viewport_val = number;
type World_val = number;



export type InputSystem = {
    mouse:Viewport_VEC2D
}


/* function get_mouse_cord(pos:Viewport_VEC2D):string{
    return `Mouse pos: (${pos.x}, ${pos.y})`
} */


export function init_input() {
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
        
        if(e.button === 0){
            console.log("Left click");
        }
        if (e.button === 2) {
            console.log("Right click");
        }
    });

    return input;
}