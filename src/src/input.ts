import { viewport_to_world, world_to_viewport } from "./camera.ts";
import { Attack_Move_Indicator_data, spawn_attack_indicator } from "./entities/attack_range.ts";
import { attack_click_pointer, move_click_pointer, spawn_click_pointer } from "./entities/click_pointer.ts";
import { App } from "./main.ts";
import { canvas, Viewport_VEC2D, World_VEC2D } from "./render.ts";

type Viewport_val = number;
type World_val = number;


type ActionState = {
    down:boolean;
    pressed:boolean;
    released:boolean;
}

type InputBinding = {
    control:string[];
    action:string;
}

type InputContext = {
    priority:number;
    active:boolean;
    bindings:InputBinding[];
}

export type InputSystem = {
    keys: Set<String>;

    actions: Record<string, ActionState>;

    contexts: Record<string, InputContext>;

    mouse:Viewport_VEC2D;
}


/* function get_mouse_cord(pos:Viewport_VEC2D):string{
    return `Mouse pos: (${pos.x}, ${pos.y})`
} */


export function init_input(app:App) {
    const input: InputSystem = {
        keys: new Set(),

        contexts:{
            GAMEPLAY:{
                priority:0,
                active:true,
                bindings:[
                    {control:["KeyW"], action:"MOVE_UP"},
                    {control:["Mouse0"], action:"ATTACK_MOVE"},
                    {control:["Mouse1"], action:"MOVE_TO"},
                    {control:["KeyA"], action:"TOGGLE_ATTACK_INDICATOR"},
                    {control:["KeyI"], action:"OPEN_INVENTORY"},
                ]
            },
            INVENTORY:{
                priority:10,
                active:false,
                bindings:[
                    {control:["Mouse0"], action:"SELECT_ITEM"},
                    {control:["KeyI"], action:"CLOSE_INVENTORY"},
                ]
            }
        },
        
        actions:{
            MOVE_UP:      { down: false, pressed: false, released: false },
            MOVE_DOWN:    { down: false, pressed: false, released: false },
            MOVE_LEFT:    { down: false, pressed: false, released: false },
            MOVE_RIGHT:   { down: false, pressed: false, released: false },
            MOVE_TO:   { down: false, pressed: false, released: false },
            ATTACK_MOVE:  { down: false, pressed: false, released: false },
            TOGGLE_ATTACK_INDICATOR:   { down: false, pressed: false, released: false },
            OPEN_INVENTORY:   { down: false, pressed: false, released: false },
            CLOSE_INVENTORY:   { down: false, pressed: false, released: false },
            SELECT_ITEM:   { down: false, pressed: false, released: false },
        },

        mouse: { x: 0, y: 0 }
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

        if(!e.repeat) input.keys.add(e.code);

/*         if (e.code === "KeyA") {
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
        } */
    });
    window.addEventListener("keyup", (e) => {
        input.keys.delete(e.code);
    });

    window.addEventListener("pointerdown", (e: PointerEvent) => {
        console.log(`X:${e.clientX}, Y:${e.clientY}`);
        
        input.keys.add(`Mouse${e.button}`);
        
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

    window.addEventListener("pointerup", (e:PointerEvent)=>{
        input.keys.delete(`Mouse${e.button}`);
    })

    return input;
}

export function update_input(input: InputSystem) {

    for (const action_name in input.actions) {
        const action = input.actions[action_name];
        const previous_down = action.down;

        let down = false;
        let highest_priority = -1000;

        for (const context_name in input.contexts) {
            const context = input.contexts[context_name];

            if (!context.active) continue;

            for (let i = 0; i < context.bindings.length; i++) {
                const binding = context.bindings[i];

                if (binding.action !== action_name) continue;

                if (context.priority < highest_priority) continue;

                if (context.priority > highest_priority) {
                    highest_priority = context.priority;
                    down = false;
                }

                for (let k = 0; k < binding.control.length; k++) {
                    if (input.keys.has(binding.control[k])) {
                        down = true;
                        break;
                    }
                }
            }
        }

        action.down = down;
        action.pressed = down && !previous_down;
        action.released = !down && previous_down;
    }
}