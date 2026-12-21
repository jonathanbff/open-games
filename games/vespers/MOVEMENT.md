# Movement review

| Before | After | Why |
| --- | --- | --- |
| 3.45 m/s on W, 5.85 m/s with Shift | 1.65 m/s walk, 3.75 m/s forward run, acceleration and braking limits | The knight needs room to get up to speed and to stop. See `src/crown/simulation.js:326` and `:457`. |
| Facing velocity up to 9 radians per second | Limit of 3.45 radians per second with a controlled change of speed | Side and rear movement preserve the guard. See `src/crown/simulation.js:83`. |
| Feet followed a repeating cycle beneath the torso | World-space contact, heel roll, push-off, swing and recovery | The loaded boot can stay on one paving stone while the hips move. See `src/crown/actors-feet.js:26`. |
| Dodge with peak speed of 8.4 m/s | 1.65 m quickstep over 0.68 s, including a trailing step | The player can evade without turning their back or sliding past a foe. See `src/crown/simulation.js:429`. |
| 0.51, 0.56 and 0.76 s strikes that returned to a central guard | 0.78, 0.84 and 1.06 s strikes with connected poses, a shorter advance and blended interruptions | Preserves the position of the hands when a counter lands. See `src/crown/actors.js:23`, `:182` and `src/crown/simulation.js:446`. |
| Camera shake, head bob, changing field of view | Fixed gameplay lens, controlled tracking and predictive wall avoidance | The horizon stays level through combat and sprinting. See `src/crown/camera.js:70` and `:205`. |

## Verdict

**Interruptibility and timing** — The pose tests check grip continuity across a mid-swing hit at 30, 60 and 120 Hz. The three cuts extend on their damage frames. The tests also check that the sword stays across the body during the transition into the return cut.

**Physicality** — The footwork tests check contact drift, cadence, foot separation, a single advancing cut and the paired footfalls of a quickstep. Tests cover the solver on level ground. The animation uses authored curves and inverse kinematics. It does not use captured performances.

**Performance and accessibility** — The camera keeps its lens steady for all players. Reduced-motion settings further limit automatic turning and remove camera lag. The contact shading shares one instanced draw across fighters. The desktop survival test covered walking, target lock, sidestepping, retreat, guarding and sustained attacks. A narrow portrait display can briefly lose sight of a new opponent as the demonstration camera turns.

**Approve** for the tested desktop build. Run `npm test` to repeat the numerical checks and choose **Watch gameplay** to see the full automated run at normal speed.
