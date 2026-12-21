# The Ashen Crown · Movement

The game blends retargeted poses from 14 [CMU body recordings](REFERENCES.md#body-recordings) in response to input and combat events.

## What comes from capture

The recordings supply body movement for walking, running, stepping, swordplay, defense, reactions, reaching, drinking and falling. The three cuts use separate swordplay takes. The overhead finish adapts a two-handed motion to the knight’s weapon arm, leaving the other arm available for the shield. The low thrust uses a mirrored reaching motion from take 144_22, frames 1244–1396.

The game infers the sword and shield poses from the body. Their exact paths were not recorded. Foot placement uses inverse kinematics to adapt the legs to the ground and the distance traveled. The simulation determines movement through the courtyard, collisions, attack timing and damage. Cloth motion and spell effects are procedural.

Each successful shield block interrupts the attacker’s follow-through. The fighter draws the weapon back along the captured path. When opponents crowd the player, the elbow bends and the shield arm draws in. Contact is an adjustment to the played motion. The game still resolves attacks by distance, facing, timing and available stamina. The weapon meshes do not drive rigid-body combat.

## Movement and combat timing

| Action | Game setting |
| --- | --- |
| Forward walk and run | 1.65 m/s and 3.75 m/s at full speed |
| Turning | Up to 3.45 radians per second |
| Quickstep | 1.65 m over 0.68 seconds on clear ground |
| Forehand, return and overhead | 0.54, 0.57 and 0.73 seconds respectively |
| Thrust and full draw | 0.48 seconds for the thrust, up to 0.40 seconds to draw |
| Contact | 44% of the player's action, 64% for enemies |
| Guard during recovery | Available from 57% of a cut. A new strike waits until at least 86% |
| Parry and riposte | 0.24 seconds to parry, 0.82 seconds for the return |
| Opposite-line counter | Final 0.19 seconds before contact with at least 18 stamina |

These values come from `src/crown/simulation.js`. The simulation advances in 60 steps per second. The renderer interpolates between updates. Press X for an eye-level view. The camera stays level during cuts.

## Rebuild the pose data

The release archive includes the derived poses. Playing the game requires no downloads. To regenerate the poses in a development checkout, install the project dependencies with `npm ci` and follow these steps from the project directory.

1. Use the [take list](REFERENCES.md#body-recordings) to locate each motion and its subject’s skeleton in the [CMU database](https://mocap.cs.cmu.edu/). The subject is the part of the take ID before the underscore. Preserve leading zeroes.
2. Put each recording at `dist/mocap/{ID}.amc` and each skeleton at `dist/mocap/{subject}.asf`. For example, `dist/mocap/02_07.amc` shares `dist/mocap/02.asf` with the other subject 02 takes. The archive omits these raw files.
3. Run `node tools/bake-capture.mjs`. The script uses `tools/capture-read.mjs` to reconstruct the body from the skeleton and joint channels. The conversion retargets the movement to the knight, applies a low-pass filter and samples the poses at 60 Hz.
4. Run `npm test` for automated checks and `npm run crown` to rebuild the standalone game.

## Visual review

Check the knight at normal speed. Follow one boot and the belt buckle through a stop and a sidestep. Then hold the attack button for three strikes and watch the weapon hand through each recovery. Try guarding during an exchange and check the shield rim against the vest. The [visual references](REFERENCES.md#visual-references) give additional comparisons.

## Record the sparring sequence

Run `node tools/build-crown-film.mjs --duel` and open `dist/crown-film.html` in a browser that supports WebCodecs H.264. Save the resulting recording and pass its path to `sh tools/crown-mp4.sh /path/to/Ashen-Crown-Duel.vrec`. FFmpeg and FFprobe must be on the path. The recorder runs four fixed input sequences in `tools/duel-film.js` through the actual practice simulation at 60 Hz with the game sound mix. The film hides the controls and adds chapter captions.
