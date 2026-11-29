import { Sprite } from "./components/sprite";

export let canvas:HTMLCanvasElement;
export let ctx:CanvasRenderingContext2D | null;

const game_area = document.querySelector("game-area");

const rect = game_area?.getBoundingClientRect();

export let GAME_WIDTH = rect?.width;
export let GAME_HEIGHT = rect?.height;

export type Viewport_VEC2D = {
    x:number,
    y:number
}

export type World_VEC2D = {
    x:number,
    y:number
}

type Color = string;

export function draw_rect(vec:Viewport_VEC2D, width:number, height:number, color:Color) {
    if(ctx == null) throw new Error("[render:draw_rect]:Error: ctx is null");
    
    ctx.fillStyle = color;
    ctx.fillRect(vec.x, vec.y, width, height);
} 
export function draw_circle(vec:Viewport_VEC2D, radius:number, color:Color) {
    if(ctx == null) throw new Error("[render:draw_circle]:Error: ctx is null");
    
    ctx.beginPath();

    ctx.arc(vec.x, vec.y, radius, 0, Math.PI * 2);
    
    ctx.fillStyle = color;
    ctx.fill();
}

type Sprite_Path = string;

export function create_sprite(sprite_path:Sprite_Path) {
    const sprite:HTMLImageElement = new Image();
    sprite.src = sprite_path;
    return sprite;
}    

export function draw_sprite(vec:Viewport_VEC2D, rotation:number, width:number, height:number,sprite:HTMLImageElement) {
    if(ctx == null) throw new Error("[render:draw_sprite]:Error: ctx is null");
    ctx.save();

    ctx.translate(vec.x, vec.y);
    ctx.rotate(rotation);
    
    ctx.drawImage(sprite, -width / 2 , -height / 2, width, height);
    
    ctx.restore();
}


export function init_canvas() {
    if(GAME_HEIGHT == undefined || GAME_WIDTH === undefined){
        throw new Error("[render:init_canvas]:Error in drawing the canvas. Invalid drawing rect")
    }
    
    canvas = document.createElement("canvas");
    
    
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    ctx = canvas.getContext("2d");
    if(ctx == null) throw new Error("[render:init_canvas]:Error: ctx is null");
    ctx.imageSmoothingEnabled = false;
    const base:Viewport_VEC2D = {
        x:0,
        y:0
    }
    draw_rect(base,canvas.width,canvas.height,"purple");
    const game_area = document.querySelector("game-area");
    if(!game_area)
        throw new Error("[render:init_canvas]:Error game_area is null");
    game_area.appendChild(canvas);
}

export function clear_screen() {
    if(ctx == null) throw new Error("[render:clear_screen]:Error: ctx is null");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function render_canvas(){
    const base:Viewport_VEC2D = {
        x:0,
        y:0
    }
    draw_rect(base,canvas.width,canvas.height,"black");
}


function render_game(dt:number){
    clear_screen();
    render_canvas();

}