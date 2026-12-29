# Brake Hard

A cel-shaded browser game. You are already speeding at a brick wall, and the only control is the brake. Pump it, stop as close as you can, and don't lock the wheels.

`index.html` is the whole game in one file. It needs no server, login or internet connection.

## Play

- **Phone:** press and hold anywhere to brake, release to let go.
- **Laptop:** Space, S or the down arrow. P pauses, M mutes.

The first press cuts the engine. Brake pressure builds while you hold; go past the green zone and the wheels lock.

## What's in it

- **Nine vehicles:** hatchback, sedan, bus, lorry, sports car, trailers with 1, 3 and 5 ton loads, and a container trailer.
- **Eight walls:** dry, full speed, wet, steep downhill, flood, snow, wet night, and a curved tunnel descent with an escape lane.

## Change the game

| File | What it holds |
| --- | --- |
| `src/game.js` | Vehicles, walls, braking, scoring, sound, camera |
| `src/engine.js` | Cel shading, ink outlines, sky, smoke, trees |
| `src/shell.html` | Page layout, menus and styles |
| `build.mjs` | Joins everything into `index.html` |

Vehicle speeds and brakes are in the `cars` list in `src/game.js`; walls are in the `stages` list.

Don't edit `index.html` directly, because each build replaces it. To rebuild: `npm install`, then `npm run build`.

## Publish on the web

No build step is needed, because the built `index.html` is in the repo. On Cloudflare Pages, connect this repo, leave the build command empty and set the output directory to `/`.

## Credits

[Three.js](https://threejs.org) (MIT). Racing Sans One and Barlow Condensed (SIL Open Font License). Licence texts are in `licenses/`.
