import { init_input, InputSystem } from "./input.ts";
import { init_main_menu } from "./main_menu.ts";
import { init_canvas } from "./render.ts";
import { render_game } from "./renderSystem.ts";
import { update_cleanup } from "./systems/cleanupSystem.ts";
import { update_debug, update_render_debugger } from "./systems/debugSystem.ts";
import { update_lifetime } from "./systems/lifetimeSystem.ts";
import { update_movement } from "./systems/movementSystem.ts";
import { update_pin } from "./systems/pinSystem.ts";
import { init_world, World } from "./world.ts";

export enum APP_STATES {
    MAIN_MENU,
    LOADING,
    IN_GAME,
    EXIT
}
type AppStateHandler = {
    on_enter?: (app:App) => void;
    on_leave?: (app:App) => void;
    update?: (app:App,dt:number)=>void;
}

const app_states: Record<APP_STATES, AppStateHandler> = {
    [APP_STATES.MAIN_MENU]:{
        on_enter(app:App){
            return;
        },
        on_leave(app:App){
            return;
        },
        update(app:App, dt:number){
            return;
        }
    },
    [APP_STATES.LOADING]:{
        on_enter(app: App) {
            if (app.world == null) {
                const config = {};
                app.world = init_world({});
            }
            console.log("Game has loaded");
            change_state(APP_STATES.IN_GAME, app);

            return;
        },
        on_leave(app:App){
            console.log("Done loading, trasitioning to game");

            return;
        },
        update(app:App, dt:number){
            return;
        }
    },
    [APP_STATES.IN_GAME]:{
        on_enter(app:App){
            console.log("Finally Entered on the Game");
                    setTimeout(() => {
                        console.log("returning to main menu");
                        change_state(APP_STATES.MAIN_MENU, app);
                    }, 5000);
            return;
        },
        on_leave(app:App){
            console.log("Leaving game");

            return;
        },
        update(app:App, dt:number){
            //console.log("Game is running");
            if(app.world == null) throw new Error("[main:update]: World is null");
    
            update_lifetime(dt, app.world);
    
            update_movement(dt, app.world);

            update_pin(dt, app.world);

            update_cleanup(app.world);

            update_debug(dt);
            update_render_debugger(dt);
            
            render_game(dt,app.world!);
            return;
        }
    },
    [APP_STATES.EXIT]:{}
}

export type App = {
    running: boolean;
    state: APP_STATES;
    next_state:APP_STATES | null;

    //renderer: Renderer;
    input: InputSystem | null;
    //event_bus: EventBus;
    //clock: Clock;

    world: World | null;
}

function init_app(default_config: any): App{
    const app:App = {
        running: true,
        state: APP_STATES.MAIN_MENU,
        next_state:null,
        input: null,
        world:null
    }

    app.input = init_input(app),

    init_canvas();
    init_main_menu(app);

    return app;
}

export function change_state(new_state:APP_STATES, app:App){
    if(app.state === new_state) return;
    
    app.next_state = new_state;
}

function process_state_transition(app:App){
    if(app.next_state === null) return;
    if(app.state === app.next_state) {
        app.next_state = null;
        return;
    }
    
    app_states[app.state]?.on_leave?.(app);

    app.state = app.next_state;
    app.next_state = null;

    app_states[app.state]?.on_enter?.(app);
}

function main() {
    console.log("hello world!");
    try {
        const app = init_app({});
        let previous_timestamp = 0;

        app.running = true;
        function app_loop(timestamp:number) {
            if (!app.running) return;

            let dt = previous_timestamp === 0 ? 0 : (timestamp - previous_timestamp) / 1000;
            previous_timestamp = timestamp;
            dt = Math.min(dt, 0.033);

            process_state_transition(app);

            document.body.setAttribute("app-state", APP_STATES[app.state]);

            app_states[app.state]?.update?.(app, dt);

            requestAnimationFrame(app_loop);
        } 
        requestAnimationFrame(app_loop);

    } catch (e) {
        console.log(e);
    }
}
main();

export {};