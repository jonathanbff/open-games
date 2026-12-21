# The Last Dawn

[Open Games](../../README.md) · Run the commands below from `games/the-last-dawn`.

**Walk into Hagia Sophia as it stood in three eras.** Stand beneath the dome in 537, walk through the western doors into Constantinople in 1453, or compare the same interior with the present day.

![Three reconstructions of the nave of Hagia Sophia](stills/three-eras.jpg)

### Run locally

Use Node.js 22.12 or later and a browser with hardware acceleration and WebGL 2. The public game needs no account or API keys.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Choose **Story mode** for the illustrated diary or **1453 · Church & city** to explore freely. For an offline copy, run `npm run standalone` and open `The-Last-Dawn-Sophia.html`. The build embeds the music, narration, art and fonts.

### Three ways in

- **The Last Witness** begins with an imagined scribe at prayer on 29 May 1453. Draw 16 views, consult the accompanying documents and save a printable book. [Read the story sources](notes/witness.md).
- **The city walk** takes you from the church to the Hippodrome, the Forum of Constantine and the Harbour of Theodosius. Streets are accessible in 1453. Switching eras outside takes you to the nave. [Explore the walking atlas](notes/peninsula.md).
- **Construction history** follows 27 events from Byzantion to Istanbul. Look for the dome collapse in 558, compare the rebuilt crown and inspect the illustrated [city views](notes/city-views.md) and [museum coins](notes/coins.md).

![Street life outside Hagia Sophia in 1453](stills/constantinople-1453.jpg)

| In the walk | Control |
| --- | --- |
| Move and look | WASD, mouse or arrow keys |
| Controls and commands | P or Escape for controls, / for command search |
| Visit 537, 1453 or today | Z, X, F |
| Enter the nave and compare eras | 2, then Shift + L |
| Visit the Hippodrome, forum or harbour in 1453 | Shift + 7, 8 or 9 |
| Open the diary and interact in story mode | Tab, Enter |
| Construction history and historical notes | T, N |

[Full visitor guide](GUIDE.md) · [Project history](HISTORY.md) · [Development and testing](CONTRIBUTING.md) · [Agent Studio](studio/README.md) · [Trailer camera](checks/witness-film/README.md)

### Evidence and interpretation

The [research notes](notes/research.md) distinguish architectural evidence from period reconstructions. The scribe, dialogue, individual residents and parts of the liturgy are imagined. The [city studies](notes/city.md) explain how much of the urban fabric can be recovered. Explore the [plan](notes/plan.svg) and [section](notes/section.svg) to see how the model fits together.

Progress and saved views use local browser storage. Keep personal exports and capture sessions out of version control. See [asset credits and rights](CREDITS.md) before reusing material.

