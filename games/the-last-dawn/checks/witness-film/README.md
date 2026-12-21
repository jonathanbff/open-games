# The Last Witness · camera and siege effects

Recreate the opening photography of the story trailer with the game renderer. The first shots follow a prayer, the attack and the response inside the church. The final two wide views are plates for a drawing. The siege, wall gap and extra camera movement exist only in this capture configuration.

Install the [browser test dependencies](../../CONTRIBUTING.md) and run from the project root.

```sh
node checks/witness-film/capture.mjs boards
```

Expect 22 review images, numbered in the 9000 series. The command starts a loopback Vite server, opens Chromium, waits for the numbered JPEGs and prints a temporary output directory. Copy out frames you want to keep. The server stops automatically.

Use `frames` in place of `boards` to render all 250 frames. Frames 0000–0247 use a 1080 × 1920 canvas at 30 frames per second. Frames 0248 and 0249 are 2048 × 1280. Treat them as separate stills when editing. This is a picture source for the opening sequence. The final edit, typography, score and sound mix are separate.

