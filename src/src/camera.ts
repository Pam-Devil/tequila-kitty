import { GAME_HEIGHT, GAME_WIDTH, Viewport_VEC2D, World_VEC2D } from "./render.ts";

type Camera = {
    pos:World_VEC2D;
    zoom:number;
}

export const camera: Camera = {
    pos:{
        x:0,
        y:0
    },
    zoom:1
}

export function world_to_viewport(world:World_VEC2D):Viewport_VEC2D{
    if(GAME_HEIGHT == undefined || GAME_WIDTH === undefined){
        throw new Error("[camera:get_viewport_pos]:Error Invalid drawing rect")
    }
    
    const Vx = (world.x - camera.pos.x) * camera.zoom + GAME_WIDTH / 2;
    const Vy = (world.y - camera.pos.y) * camera.zoom + GAME_HEIGHT / 2;
    
    return {
        x:Vx, 
        y:Vy
    }
}

export function viewport_to_world(world:Viewport_VEC2D):World_VEC2D{
    if(GAME_HEIGHT == undefined || GAME_WIDTH === undefined){
        throw new Error("[camera:get_viewport_pos]:Error Invalid drawing rect")
    }
    
    const Wx = (world.x - GAME_WIDTH / 2) / camera.zoom + camera.pos.x
    const Wy = (world.y - GAME_HEIGHT / 2)/ camera.zoom + camera.pos.y
    
    return {
        x:Wx, 
        y:Wy
    }
}