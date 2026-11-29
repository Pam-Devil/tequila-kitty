import { World } from "../world.ts";

let timer = 0;

let frame_times:number[] = [];

let current_dt = 0;

let current_fps = 0;

let average_dt = 0;

let average_fps = 0;

let one_percent_low_fps = 0;

export function get_stats() {
    return {
        current_dt,
        current_fps,
        average_dt,
        average_fps,
        one_percent_low_fps
    }
}

const MAX_SAMPLES = 1000

export function update_debug(dt:number) {
    timer += dt

    current_dt = dt

    current_fps = Math.round(1 / dt)

    frame_times.push(dt);

    if (frame_times.length > MAX_SAMPLES) {
        frame_times.shift();
    }

    if (timer >= 5) {
        calculate_stats();
        //console.log(get_stats())
        timer = 0;
    }
}

export function update_render_debugger(dt:number){

    let fps = document.getElementById("i_debug");
    let average = document.getElementById("i_debug_average");
    let one_percent = document.getElementById("i_debug_percent_low");

    const debug_stats = get_stats()

    //console.log(debug_stats)
    if (!fps || !average || !one_percent) return;

    fps.textContent = String(debug_stats.current_fps)
    average.textContent = String(debug_stats.average_fps)
    one_percent.textContent = String(debug_stats.one_percent_low_fps)
}



function calculate_stats() {
    average_fps = calculate_average()
    one_percent_low_fps = calculate_1_percent_low()
}

function calculate_average() {
    let sum = 0;

    for (const dt of frame_times) {
        sum += dt;
    }

    let average_dt = sum / frame_times.length;
    let average_fps = Math.round( 1/ average_dt);

    return average_fps
}

function calculate_1_percent_low() {
    const sorted = [...frame_times].sort((a, b) => b - a);

    const count = Math.max(1, Math.floor(sorted.length * 0.01));

    let sum = 0;

    for (let i = 0; i < count; i++) {
        sum += sorted[i]
    }

    const average_worst_dt = sum / count

    return Math.round(1 / average_worst_dt)
}