import { App, APP_STATES, change_state } from "./main.ts";

export function init_main_menu(app: App) {
    const play_button = document.getElementById("play-button");
    console.log(play_button);

    play_button?.addEventListener("click", () => {
        change_state(APP_STATES.LOADING, app);
    });
}