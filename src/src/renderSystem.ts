import { world_to_viewport } from "./camera.ts";
import { canvas, clear_screen, draw_rect, draw_sprite } from "./render.ts";
import { World } from "./world.ts";

export function render_game(dt:number, world:World){
    clear_screen();
    draw_rect(
        {x:0,y:0},
        canvas.width, 
        canvas.height, 
        "black"
    );

    render_player(world)
}

function render_player(world:World){
    const player_id = world.player.eid;
    const index = world.transform.indexOf(player_id);

    const position = world_to_viewport({
        x: world.transform.data.x[index],
        y: world.transform.data.y[index]
    });
    //console.log("player position:",player_x,player_y)
    draw_sprite(
        position,
        world.player.sprite_width,
        world.player.sprite_height,
        world.player.sprite_path
    );
}