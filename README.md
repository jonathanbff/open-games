# Open Games

Four browser games, from the last morning of Byzantine Constantinople to a knight’s final duel. Each game builds into a single HTML file with its own art, sound and controls.

![Open Games launcher featuring The Last Dawn and three Vespers titles](library/preview.jpg)

## Play the collection

Use Node.js 22.12 or later and a WebGL 2 browser with hardware acceleration. Run these commands in the repository root.

```sh
npm run setup
npm start
```

Open the local address printed in your terminal. Pick a cover or use the arrow keys. **Controls** shows the selected game’s bindings. Use your browser’s Back button to return to the library.

For an offline collection, run `npm run build` and open `dist/index.html`. Keep the whole `dist` folder together for the launcher. Each of the four game HTML files also works on its own. Progress in games with saves stays in your browser.

| Game | What to try | Game ID |
| --- | --- | --- |
| [The Last Dawn](games/the-last-dawn/) | Walk through Hagia Sophia in three eras. In 1453, explore the streets and illustrate a scribe’s diary. | `the-last-dawn` |
| [The Ashen Crown](games/vespers/PLAY.md) | Practice a parry, survive a wave in Last Stand or play the campaign through three keeps. | `the-ashen-crown` |
| [Three Journeys](games/vespers/JOURNEYS.md) | Start in the Sun Court and descend into the Drowned Crypt before climbing to Winterwatch. | `three-journeys` |
| [The Three Vigils](games/vespers/README.md) | Follow a cantor through a Gothic abbey and light the three vigils. | `the-three-vigils` |

## Work on a game

```sh
npm run list
npm run dev -- the-ashen-crown
npm test
```

Replace the game ID to start a different project. The development command opens the right entry in Vite. The Last Dawn has its own [project](games/the-last-dawn/). The three Vespers games [share a renderer and assets](games/vespers/). The collection installs and tests each project once.

To compare an existing working folder, run `npm run compare -- the-ashen-crown ../vespers`. This is a local source check. You choose the changes to bring into Git.

[Add or update a game](CONTRIBUTING.md) · [Project history](HISTORY.md) · [Asset credits and reuse](CREDITS.md)
