# Vespers · The Ashen Crown

Open **The-Ashen-Crown.html** in a desktop browser with WebGL 2 and hardware acceleration. The game includes its assets, effects and audio engine. It works offline. The two other standalone files in this package are earlier exploration games.

**Begin journey** starts a short single-player campaign. Defeat the wardens, light the two braziers in each of the first two courtyards and interact with the gate. Each gate restores your flasks and grants one boon. Inside the keep, face Aldren and decide what to do with the crown. There are three endings. You can backtrack through open gates to recover missed keepsakes.

**Watch gameplay** runs a live demonstration using the simulation and the same combat rules. It leaves your campaign save untouched. **Last Stand** is a separate survival mode. The Hollow King arrives every fourth wave. Between waves you gain health, a flask and sword power. A completed campaign also offers **New journey +** with stronger opponents.

**Sword practice** opens a side view of the Ember Court. Hold J to chain the three cuts and K to guard. Start guarding just before contact to count a parry. Choose **Train solo** to dismiss the opponent and **Spar** to bring him back. **Half speed** slows the simulation, including the window to parry. **Reset** restarts the exercise. Exit with Esc. Practice leaves health and saved progress untouched, and replenishes stamina every step.

To record a new study, see the [movement guide](MOVEMENT.md).

## Controls

| Action | Keyboard or mouse |
| --- | --- |
| Walk | WASD. A and D sidestep, S backpedals |
| Run | Hold Shift while moving forward with the target lock off |
| Look around | Drag the scene or use arrow keys |
| Lock or unlock an enemy | Tab, L or middle click |
| Cycle nearby targets | R |
| Sword strike | J or left click. Hold to chain three strikes |
| Guard and parry | Hold K or right click. Begin guarding just before a blow to parry |
| Quickstep | Space with a direction, or Space alone to retreat while facing the enemy |
| Light a brazier, search a chest or open a gate | E at the prompt |
| Heal | F |
| Radiance blast | Q with a full gold meter |
| Map and journal | M |
| Pause and settings | Esc |
| Toggle sound | V |
| Hide the interface or save a clean picture | H or C |
| Show performance | P |

Health is red. Running, evading, shielding and sword attacks consume green stamina. Let it recover before attempting another combo. A timed parry opens a longer counterattack window. Watch the growing ring beneath the king and dodge as it reaches the outer edge.

On touchscreens, move with the left pad, drag the scene to aim, and tap the buttons or interaction prompt. Tap the flask or Radiance icon to use it. Keyboard and mouse were used for browser testing.

## Movement

The game plays retargeted [CMU body recordings](REFERENCES.md#body-recordings) as you move and fight. The knight’s sword and shield follow inferred grips. The game calculates foot placement, collisions, cloth movement and spell effects in real time.

The knight builds speed into a 1.65 m/s walk or a 3.75 m/s run. Release the movement keys early to let the armor settle before an exchange. A quickstep covers up to 1.65 m in 0.68 seconds, including the trailing foot coming back under the body. A locked target keeps the knight facing into the fight. To turn the camera freely again, release the lock.

Hold J to chain a forehand cut, a return cut and an overhead finish. The first two blows take about 0.8 seconds each and the final blow takes just over a second. Allow enough time for recovery before guarding. A parry grants time for a counter.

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

Open `/crown.html` on the development server. The build produces The-Ashen-Crown.html and checks the embedded script, maps and fonts. Campaign logic lives in src/crown/simulation.js. Actor rigs and fire effects use the actors and fire modules. The keep modules generate the architecture and scenery. The camera is in src/crown/camera.js and the renderer is in src/crown/stage.js. The simulation uses 60 fixed steps per second. The presentation module interpolates poses for faster displays.

See [movement notes](MOVEMENT.md) for tuning and instructions to rebuild the motion data. The archive includes derived poses and omits raw CMU files. See [references](REFERENCES.md) for the capture credit and visual sources, [README.md](README.md) for material credits and `assets` for software and font licenses. The medieval reel provided the visual starting point.
