# Vespers · Three Journeys

[Open Games](../../README.md) · [Vespers](README.md)

Run `npm ci` and `npm run journeys` from this directory to build the offline game. Open **Vespers-Journeys.html** locally in a WebGL 2 browser with hardware acceleration. Click **Guided walk** or press **Space** to walk from the garden through the crypt to Winterwatch. The first click or key starts the sound. The original abbey is a separate adventure in **Vespers.html**.

## Routes

| Key | Setting | What to look for |
| --- | --- | --- |
| 1 | The Sun Court | Follow the curved mosaic border past citrus trees. Wake the fountain beneath the gilded wings. |
| 2 | The Drowned Crypt | Look sideways across the dark water for moving reflections of the vaults. At the end, wake the reliquary. |
| 3 | Winterwatch | Follow windblown pennants above the valley. Light the beacon opposite the gatehouse. |

Each route is about 32 metres. You can move sideways, turn the camera, backtrack and run within the walkable corridor. The distant buildings are scenery. Completing a guided walk continues to the next location until the final beacon. Choose **Journeys → Walk all three** to start over from the garden.

- **J** opens the journey picker. Choosing a place restarts that route.
- **WASD** or the arrows move manually. Hold **Shift** to run. Manual movement takes over from the guide.
- **E** or **Enter** performs the final action when its prompt appears.
- **Drag** to look around. Touchscreens also have a movement pad.
- **M** mutes, **H** hides the interface, and **C** saves a clean PNG.
- **Esc** pauses or resumes. The pause screen has Auto, High and Performance quality modes. **F** displays the frame rate and scene statistics.

## Development

Install the locked packages with `npm ci` on Node 22.12 or later. Run `npm run dev` and open `/journeys.html`. Run `npm test` to check the two games' movement and camera logic. Use `npm run journeys` to rebuild and verify the standalone adventure. The original abbey still builds with `npm run build`. Asset credits and licenses are in README.md and assets.

Three.js builds a scene only on first visit. The three scenes reuse the material maps, light probe and two animated knights. Each location batches static models and has a separate fog, lighting and colour treatment. The crypt limits its second camera for water reflections to about 465,000 pixels on typical screens. Changing scenes releases the previous postprocessing targets. Automatic quality scales resolution when the frame rate stays low.

## Walkthroughs

The MP4s are supplied separately from the game and source archive. The 90-second film has chapters at 0, 30 and 60 seconds. The 30-second portrait edit uses nine shots from the same routes, with the camera recomposed for a tall screen. All music and effects use local Web Audio synthesis.

To record a fresh take, run `npm run journeys` and serve the project locally. Open `/dist/tour.html` in a browser with WebCodecs AVC support and save the resulting recording. Repeat at `/dist/tour.html?vertical` for the short version. With FFmpeg and ffprobe installed, run these commands from the project root using your own download paths.

```sh
node tools/unpack-film.mjs video/Vespers-Journeys.vrec video/Vespers-Journeys-Portrait.vrec
sh tools/tour-mp4.sh
sh tools/tour-reel.sh
sh tools/frames.sh
```

The recording clock runs at a fixed 30 steps per second, independent of real-time rendering speed. No footage from the reference is used.
