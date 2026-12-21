# Vespers · The Ashen Crown

Open **The-Ashen-Crown.html** in a desktop browser with WebGL 2 and hardware acceleration. The game includes its assets, effects and audio engine. It works offline. The two other standalone files in this package are earlier exploration games.

**Begin journey** starts a short single-player campaign. Defeat the wardens, light the two braziers in each of the first two courtyards and interact with the gate. Each gate restores your flasks and grants one boon. Inside the keep, face Aldren and decide what to do with the crown. There are three endings. You can backtrack through open gates to recover missed keepsakes.

**Watch gameplay** runs a live demonstration using the simulation and the same combat rules. It leaves your campaign save untouched. **Last Stand** is a separate survival mode. The Hollow King arrives every fourth wave. Between waves you gain health, a flask and sword power. A completed campaign also offers **New journey +** with stronger opponents.

## Controls

| Action | Keyboard or mouse |
| --- | --- |
| Move and sprint | WASD and Shift |
| Look around | Drag the scene or use arrow keys |
| Lock or unlock an enemy | Tab, L or middle click |
| Cycle nearby targets | R |
| Sword strike | J or left click. Hold to chain three strikes |
| Guard and parry | Hold K or right click. Begin guarding just before a blow to parry |
| Dodge | Space with a direction, or Space alone to retreat |
| Light a brazier, search a chest or open a gate | E at the prompt |
| Heal | F |
| Radiance blast | Q with a full gold meter |
| Map and journal | M |
| Pause and settings | Esc |
| Toggle sound | V |
| Hide the interface or save a clean picture | H or C |
| Show performance | P |

Health is red. Running, rolling, shielding and sword attacks consume green stamina. Let it recover before attempting another combo. A timed parry opens a longer counterattack window. Watch the growing ring beneath the king and dodge as it reaches the outer edge.

On touchscreens, move with the left pad, drag the scene to aim, and tap the buttons or interaction prompt. Tap the flask or Radiance icon to use it. Keyboard and mouse were used for browser testing.

## Saves and performance

The campaign records milestones locally in the current browser. Continue restores the latest courtyard entrance, completed fights, lit braziers, relics and upgrades. It restores health and flasks. Closing during a fight resets that unfinished encounter. Browser privacy restrictions, moving a local file, or changing browsers may make a save unavailable. Last Stand saves only the best wave. Starting another campaign replaces the active checkpoint.

Graphics starts on Auto and adjusts resolution when frame time stays high. High raises the pixel budget. Performance limits the scene to about 740,000 pixels and disables multisampling. Speed varies with the GPU and display.

## Development

The project uses Three.js, WebGL 2, Web Audio, Vite and esbuild. Use Node 22.12 or newer and run the following in the project directory.

```sh
npm ci
npm run dev
npm test
npm run crown
```

Open `/crown.html` on the development server. The build produces The-Ashen-Crown.html and checks the embedded script, maps and fonts. Campaign logic lives in src/crown/simulation.js. Actor rigs and fire effects use the actors and fire modules. The keep modules generate the architecture and scenery. The camera and renderer are in stage.js. The simulation uses 60 fixed steps per second, while rendering adapts to the display.

To reproduce the separate 39-second gameplay video, run `node tools/build-crown-film.mjs` and open `/dist/crown-film.html` on the local server in an AVC WebCodecs browser. Save the master recording and run `sh tools/crown-mp4.sh video/Ashen-Crown-HD.vrec` with FFmpeg installed. The film uses an automated Knight run with editing cuts and hidden HUD. It contains spoilers.

See README.md for material credits and assets for software and font licenses. All environments, characters, action animation and sounds were built for this project. The medieval reel provided the visual starting point.
