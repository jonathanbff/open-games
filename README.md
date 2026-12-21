# The Last Dawn

Constantinople, 29 May 1453. A first-person interpretation of Hagia Sophia in the last hours of Byzantine rule.

## Enter the church

Run `npm ci` and `npm run standalone` to build the offline file. Open **The-Last-Dawn.html** in a desktop browser with hardware acceleration and WebGL 2. This file includes its artwork, audio, fonts and renderer. Click **Enter** to begin. Headphones help separate the western entrance from the voices ahead.

Walk with **WASD** and look with the mouse or arrow keys. If the browser declines pointer lock, drag to look. Hold **Shift** for a faster walk. Approach a stand, face the candles and press **E** or click when the prompt appears. **Escape** or **P** pauses the experience. The Controls panel includes Adaptive, High and Performance rendering. Touch controls are available but the desktop version received the browser testing.

Facing the open doors, turn left to find the ramp at the far end of the narthex. Climb around its stone core, cross the gallery over the entrance hall, and continue along the south side. Turn back toward the west to see the Deësis. Continue east to see the imperial portraits on either side of the window. The [two-level route diagram](notes/plan.svg) uses the architectural collision footprints from the scene. The [longitudinal section](notes/section.svg) shows how the nested vaults span the nave. The diagrams use liturgical east, with the apse at the top of the plan and at the right of the section.

## Keyboard reference

After entering, use these optional controls. **/** opens a searchable list. Type a location such as **donors**, a title such as **Trisagion**, or a setting such as **candlelight**. Press Enter to select a result, or use the arrow keys. The command menu is also available through Controls on the title and pause screens.

| Key | Action |
| --- | --- |
| 1 · 2 · 3 | Imperial Door · nave · dome |
| 4 · 5 · 6 | Sanctuary approach · Omphalion · ramp |
| 7 · 8 · 9 | West gallery · Deësis · imperial donors |
| Hold I | Narrow the field of view for closer inspection |
| C · U | Advance to the next chant · toggle all sound |
| L | Cycle through First light, By candlelight and Morning light |
| [ · ] | Lower or raise exposure in quarter stops |
| 0 | Return to First light and reset exposure |
| M · H | Toggle floor plan with position marker · toggle architectural section |

The numbers move you to walkable positions. Return to walking immediately with the usual controls. The lighting presets are studies of the balance between daylight and oil lamps at a fixed sun angle. **First light** is the intended starting view.

## Rebuild

Use Node 22.12 or later in the project directory.

- Run `npm ci` and `npm run dev` to work on the scene.
- Run `npm test` for collision, sanctuary approach and round-trip gallery checks.
- Run `npm run standalone` to build both the static site in `dist/` and the single HTML edition. Use `npm run preview` to serve the site locally.
- Run `node checks/bake.mjs` after changing architecture or light placement. Rebuild afterward.
- Run `node checks/voices.mjs` to synthesize the two chant parts and the prayer track again. This optional step uses FFmpeg with libmp3lame.
- Run `node checks/plan.mjs` to regenerate the route diagram.

The development server supports a private local survey view at `/?survey`. Enter and use keys 0 through 6 for fixed viewpoints, Q for high resolution and K for a JPEG of the WebGL frame. This overwrites the corresponding still in `stills/`. H, J and L in this development mode select the donors, pavement and sanctuary screen. Some keys override the regular shortcuts in survey mode. The production build excludes this utility.

## Reconstruction notes

The [Bern survey catalogue](https://repository.edition-topoi.org/collection/HASO), the [plan and section reproduced by Politecnico di Milano, figures A.3–A.4](https://www.politesi.polimi.it/retrieve/a81cb05b-3507-616b-e053-1605fe0a889a/28.pdf#page=2) and [The Byzantine Legacy](https://www.thebyzantinelegacy.com/hagia-sophia) informed the layout. All geometry was constructed procedurally. No survey mesh was imported. The building has been regularized around a symmetrical crossing.

| Model dimension | Metres |
| --- | ---: |
| Eye above pavement | 1.65 |
| Inner width across aisles | 66.00 |
| West entrance wall to apse apex | 77.97 |
| Gallery floor above pavement | 12.00 |
| Great arch springing | 24.10 |
| Central span | 31.87 |
| Dome crown above pavement | 55.60 |

The dome dimensions follow The Byzantine Legacy. The gallery and intermediate springing heights, opening sizes and northwest ramp profile are modeling estimates. The model includes forty illuminated bays and one walkable ramp. The tower, exedras, aisle vaults and openings simplify complex building phases. The walk ends at the sanctuary steps.

[The Met’s architectural history](https://www.metmuseum.org/essays/hagia-sophia-532-37) informed the stonework and mosaic program. [Smarthistory’s account of the Middle Byzantine mosaics](https://smarthistory.org/middle-byzantine-mosaics-hagia-sophia/) informed the Imperial Door, apse and the two south-gallery panels. Look for Christ between Constantine IX and Zoe, and for the Virgin and Child between John II and Irene. Its [study of the Deësis](https://smarthistory.org/deesis-christ-with-the-virgin-mary-and-john-the-baptist-hagia-sophia-istanbul/) informed the south gallery. The [liturgical plan](https://www.gentrain.org/wp-content/uploads/Byzantium.pdf#page=22) informed the arrangement around the chancel. The screen, ciborium, icon panels, dome medallion, lamps, exact location of the Deësis within the gallery and the gathering are interpretive. The mosaics are generated evocations of the subjects. The initial title uses separate cinematic artwork. All ten [stills](stills/) are live WebGL captures. The west gallery still uses the By candlelight preset.

[UNESCO’s account of the marble pavement](https://whc.unesco.org/document/188386#page=10) and [Silvia Pedone’s study of the Omphalos](https://iris.uniroma1.it/handle/11573/542624) informed the square of interlocking stones southeast of the dome. The modeled square is 5.65 m across. [The discussion of the four rivers in *Image and Imagination in Byzantine Art*](https://api.pageplace.de/preview/DT0400.9781000943252_A46956604/preview-9781000943252_A46956604.pdf#page=20) informed the irregular spacing of four green bands. The exact arrangement, stone colors, inscriptions, wear and furnishings are artistic estimates. The generated lettering on the donor panels is decorative and should not be used as a Greek transcription.

[Stanford’s acoustics research](https://arts.stanford.edu/excavating-an-echo/) informed the decay times. A synthetic stereo impulse response runs for 10.6 seconds in the nave and 1.49 seconds in the passage. [UNESCO’s description of Byzantine chant](https://ich.unesco.org/en/RL/byzantine-chant-01508) informed the vocal texture. [Alexander Lingas’s notes on cathedral singing](https://openaccess.city.ac.uk/id/eprint/23941/1/Lost%20Voices%20of%20Hagia%20Sophia%20booklet-CR420-CDBR.pdf#page=16) informed the use of soloists and responses. The two sound sources near the sanctuary alternate phrases in a 156-second cycle. The four original studies take their cues from *Kyrie eleison*, the *Trisagion*, *Alleluia* and *Doxa*. Voice synthesis approximates vowels, changing pitch within a syllable and a few consonants. The words are incomplete. The melodies and their order are inventions for this scene. No historic performance, transcription of the last service or commercial vocal sample is used. The light direction is an artistic approximation of early light from the left of the apse.

## Renderer and verification

The Three.js scene uses metre units, a half-float HDR buffer and a tone-mapped display. A seeded offline bake traces diffuse light through a half-metre voxel model, including repeated surface rebounds. An 84 × 60 × 92 probe grid stores separate daylight and lamp energy. A sun depth map drives direct shadows and volumetric scattering. A mirrored camera supplies the marble floor reflection. An HDR cube map captured from under the dome supplies reflections of the interior on curved and vertical surfaces. A box-shaped approximation of the building adjusts those reflections with the viewing angle. Screen-space occlusion and floor contact masks anchor furnishings. The flame shader and nearby lamps vary in real time. The most recently lit taper supplies the additional local light, while previously lit flames stay visible.

Tested in the desktop in-app browser at a 1280 × 720 viewport. During sample intervals in High mode the animation callback counter reported about 120 frames per second with a 1984 × 1116 drawing buffer. This measures browser callbacks on one machine, not guaranteed GPU throughput. The build, numerical route tests, entry, walking, looking, lighting a taper, pause, resumption, mute and the sound interruption were checked. All nine positions were checked against collision geometry. The self-contained file was exercised through local HTTP. The chart toggles, lighting, exposure, sound, command input and numbered shortcuts were exercised in the desktop browser. The development build also reported decoded vocal buffers and nonzero audio at the mix output. The embedded scenario textures, probe data and all three MP3s were compared byte for byte with the source assets.

The main visual limitations are simplified figures and gestures, repeated architectural ornament and approximate illumination. Static shadows do not update for every small motion. Fine carving, tesserae, chips and patina combine geometry and texture shading. The result is an artistic reconstruction without archaeological certification.

[Image generation prompts](notes/prompts.md) · [Third-party licenses](notes/licenses.txt)
