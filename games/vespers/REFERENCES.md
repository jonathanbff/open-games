# The Ashen Crown · Knight movement references

## Body recordings

The [Carnegie Mellon University Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/) supplied the body recordings. CMU requests the following acknowledgment.

> The data used in this project was obtained from mocap.cs.cmu.edu.
> The database was created with funding from NSF EIA-0196217.

The middle column describes the original action. The last column describes how the game adapts it.

| CMU take | Recorded action | In-game use |
| --- | --- | --- |
| `02_01` | Walk | Walking |
| `02_03` | Run or jog | Running |
| `02_07` | Swordplay | Idle stance and overhead finish, with a two-handed movement adapted to the weapon arm |
| `02_08` | Swordplay | Forehand cut |
| `02_09` | Swordplay | Return cut |
| `144_07` | Left blocks | Shield-side block |
| `76_04` | Defensive guard pose | Guard |
| `76_03` | Avoiding an attacker | Reaction to a hit |
| `77_09` | Ducking to avoid a flying object | Duck |
| `83_01` | Large step to the right | Sidestep |
| `76_11` | Quick backward steps | Backstep |
| `144_22` | Left-handed reach | Interactions and a mirrored reach fitted to a thrust |
| `13_09` | Drinking soda | Drinking from a flask |
| `90_18` | Fall after a rug pull | Fall |

CMU groups files by subject. For example, [subject 02](https://mocap.cs.cmu.edu/subjects/02/) includes the skeleton and all five takes used from that performer. See [movement notes](MOVEMENT.md) for how to rebuild the derived poses. The release archive omits the raw recordings.

## Visual references

Review one uninterrupted exchange at normal speed, then step through it from the side. Follow the belt buckle, the supporting boot and both hands. The checks below are suggestions for our knight. The linked works are visual references only.

| Reference | What the source documents | What to check in the game |
| --- | --- | --- |
| [Roland Warzecha · Dimicator sparring](https://www.youtube.com/watch?v=Ipbin3vhMlI) | Two-person sword-and-buckler free play based on manuscript I.33. The fencers are unarmoured. | Follow the belt through a change of direction. Check that the supporting boot stays planted until the weight transfers. Use a separate reference for the pace of an armoured walk. |
| [Federico Malagutti · I.33 buckler handling](https://www.youtube.com/watch?v=00Yu8-zuZGs) | The instructor isolates the buckler hand by practising without the sword. | Watch just the shield arm. Check that the grip stays in the palm and the elbow can bend without the rim clipping through the vest. |
| [Warhorse Studios · Kingdom Come Deliverance II gameplay](https://www.youtube.com/watch?v=5VP6bjlger8) | The studio presents combat from a first-person view. | Watch the opponent. In our third-person view, keep the opponent’s sword hand visible past the knight’s shoulder during a guard change. |
| [Kubold · Hellish Quart](https://store.steampowered.com/app/1000360/Hellish_Quart/) | The developer describes captured fencing movements and automatic guard between attacks. | Follow the sword through recovery. Its finishing position should lead smoothly into the next guard, with no jump to a default pose. |
| [Half Sword Games · Half Sword](https://store.steampowered.com/app/2397300) | The team describes physics-based weapon control informed by historical fencing practitioners. The page includes graphic violence. | Compare a missed swing with a blocked swing. On contact, check that the blade changes course where the weapons meet and that the hands stay on their grips. |

For a final pass, use the courtyard lighting and a steady camera. The belt should remain legible against the vest, and the difference between a guard, a hit and a miss should read with all impact effects switched off.

## Combat design

The [Deep Silver combat overview](https://www.deepsilver.com/games/kingdom-come-deliverance-ii/news/weapons-and-combat-mechanics-in-kingdom-come-deliverance-2) and [GameSpot’s account of the combat](https://www.gamespot.com/reviews/kingdom-come-deliverance-2-review-whats-old-is-new-again/1900-6418333/) informed the optional four directions, timed defense and counter from the opposite line. The Ashen Crown uses its own timing, poses, stamina costs and three-cut Quick controls.
