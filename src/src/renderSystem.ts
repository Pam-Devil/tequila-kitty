import { camera, world_to_viewport } from "./camera.ts";
import { SPRITE_TYPE } from "./components/sprite.ts";
import { canvas, clear_screen, create_sprite, draw_circle, draw_rect, draw_sprite } from "./render.ts";
import { World } from "./world.ts";

export function render_game(dt:number, world:World){
    clear_screen();
    draw_rect(
        {x:0,y:0},
        canvas.width, 
        canvas.height, 
        "black"
    );

    //render_player(world)
    render_sprites(world);
}

function render_sprites(world:World){
    for(let i = 0; i < world.sprites.size; i++){
        
        const sprite_type = world.sprites.data.type[i];
        if(sprite_type == null) continue;

        const entity_id = world.sprites.data.owner_id[i];
        if(entity_id == null) continue;

        const t_index = world.transform.indexOf(entity_id);
        if(t_index == -1) continue;
        
        const position = world_to_viewport({
            x: world.transform.data.x[t_index],
            y: world.transform.data.y[t_index]
        });

        const rotation = world.transform.data.rotation[t_index];
        switch(sprite_type){
            case SPRITE_TYPE.SPRITE: {
                const path = world.sprites.data.path[i];
                const sprite = world.sprites.data.sprite[i];

                const SPRITE_ROTATION_OFFSET = Math.PI / 2;

                if(path == null) break;
                
                draw_sprite(
                    position,
                    rotation + SPRITE_ROTATION_OFFSET,
                    world.sprites.data.width[i] * camera.zoom,
                    world.sprites.data.height[i] * camera.zoom,
                    sprite ?? create_sprite(path)
                );
                break;
            }
            case SPRITE_TYPE.CIRCLE:{
                const radius = world.sprites.data.radius[i];
                const color = world.sprites.data.color[i] ?? "white";
                if(radius == null || radius <= 0) break;

/*                 console.log("Rendering circle");
                console.log("Circle:", {
                    radius,
                    color,
                    ...position
                }) */

                draw_circle(position,radius,color);
                break;
            }
        }
    }
}

/* function render_player(world:World){
    const player_id = world.player.eid;
    const index = world.transform.indexOf(player_id);
    if(index == -1){
        console.error("Player not found!");
        return;
    }

    const position = world_to_viewport({
        x: world.transform.data.x[index],
        y: world.transform.data.y[index]
    });
    const rotation = world.transform.data.rotation[index];
    //console.log("player position:",player_x,player_y)
    
    draw_sprite(
        position,
        rotation,
        world.player.sprite_width * camera.zoom ,
        world.player.sprite_height * camera.zoom,
        world.player.sprite
    );
} */