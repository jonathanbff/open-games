# Vespers — The Three Vigils

[Open Games](../../README.md) · [Three Journeys](JOURNEYS.md) · [The Ashen Crown](PLAY.md)

This folder contains three games that share code, material maps and fonts. Use the collection launcher or run the development commands below to create the offline abbey walk.

Open **Vespers.html** in a WebGL 2 browser with hardware acceleration. It includes the scene, game logic, fonts, material maps and audio engine. No installation or server is needed for this file. The first click or keypress starts the sound.

Follow the cantor down the West Nave, turn through the East Gallery and finish in the High Chapel. Stop to light each vigil. You can move sideways within the central aisle, backtrack and look around. The camera and forward movement follow both corners of the 67.7 m route. A walk takes about one minute with brief stops.

| Action | Input |
| --- | --- |
| Walk, sidestep and back up | W A S D or arrows |
| Move faster | Hold Shift |
| Follow the cantor automatically | Space, or click Follow |
| Look around | Drag on the scene |
| Light the next vigil | E, Enter or the on-screen prompt |
| Pause, restart or change graphics | Esc or P |
| Mute | M |
| Hide the interface | H |
| Save a still without the interface | C |
| Display performance | F |

On touch screens, move with the left joystick or tap Follow. Drag elsewhere to look. Tap the prompt at the altar.

## Rendering

The original environment, knights, heraldry and effects are generated locally. Three.js r180 renders the scene in WebGL 2. The knight rig uses two-bone leg motion, distance-driven gait and deformable fabric. The boots and mail follow the stride phase in Web Audio, which also synthesizes choral parts, bell tones and stereo hall reflections.

Static surfaces are instanced by wing. The camera skips distant wings hidden beyond the bends. A single directional shadow map also drives volumetric light shafts. The stone floor projects a separate reduced-resolution mirrored view. The HDR pipeline adds screen-space contact shading, soft bloom and ACES tone mapping. Devices without floating-point render targets use a simpler forward render.

**Auto** adjusts render resolution after sustained changes in frame rate, up to 2.1 million pixels on desktop and 1.23 million on touch devices. **High** raises the limit to 4 million pixels. **Performance** limits the frame to 740,000 pixels and disables multisample antialiasing. Browser zoom and device pixel ratio affect the actual resolution.

## Source

Use Node.js 22.12 or later and npm in this directory.

```sh
npm ci
npm run dev
npm test
npm run build
node tools/verify.mjs
```

The stills directory includes four in-game captures of the abbey and views of The Ashen Crown.

The development entry point is index.html. The build script uses esbuild to write Vespers.html, including the fonts, textures and license notices. The tests cover the route, frame-rate independence, station and replay logic, collision limits and camera continuity.

## Credits

[Halls of the Faithful by ritter.cg](https://www.instagram.com/reel/DfahhE3vAoH/) served as a visual reference. The playable route and interactions are original. No footage, models or sound from the reel are included.

The following [Poly Haven assets](https://polyhaven.com/license) are CC0.

- [Large Sandstone Blocks](https://polyhaven.com/a/large_sandstone_blocks) by Rob Tuytel
- [Plaster Stone Wall 01](https://polyhaven.com/a/plaster_stone_wall_01) by Charlotte Baglioni
- [Marble Rock 01](https://polyhaven.com/a/marble_rock_01) by Amal Kumar
- [Weathered Brown Planks](https://polyhaven.com/a/weathered_brown_planks) by Dimitrios Savva and Rico Cilliers

Three.js uses the MIT license. Cinzel and Manrope use the SIL Open Font License. The corresponding notices are in the assets directory and embedded in the standalone game.
