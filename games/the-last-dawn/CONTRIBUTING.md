# Working on The Last Dawn

Describe the place, era and action a visitor can use to see the change. For historical additions, cite a survey, catalogue or primary account and distinguish evidence from interpretation. Keep the city walk in 1453 and check both desktop and touch controls.

## Local checks

```sh
npm ci
npm test
npm run standalone
```

The test command generates the local Agent Studio profiles and its HTML guide before the checks. The standalone command builds the website in `dist/` and the offline game in the project root. It also refreshes the dependency notices. Review any changes to those notices.

## Browser checks

After the commands above, install the optional test runner without changing the locked game dependencies.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:browser
```

To use an existing Chrome binary, set `CHROME_PATH` to the executable and skip the browser download. The tests open both offline editions and exercise comparison, local persistence and story export. For a quick manual check, press **2**, open **Shift + L** and compare the nave. Start the story in a fresh browser profile and try saving a drawing.

## Files worth knowing

| Path | Purpose |
| --- | --- |
| `src/scene.js`, `src/start.js` | Renderer assembly, movement, actions and menus |
| `src/basilica.js`, `src/peninsula.js` | Church and city geometry |
| `src/witness*.js` | Story, diary artwork and book export |
| `public/` | Runtime textures, baked lighting, gestures and sound |
| `notes/` | Source criticism, illustrations, transcripts and notices |
| `checks/` | Regression checks, production tools and offline packaging |
| `studio/` | Project roles, briefs and local agent tooling |

## Before opening a pull request

1. Work on a topic branch and stage only the files you reviewed. Check `git diff --cached --stat` and `git diff --cached`.
2. Check author and committer identity locally. Use your GitHub no-reply address if you want to hide your personal email.
3. From the repository root run `node checks/publication.mjs` against the index. The check covers common secrets, local paths and media tags. It cannot identify the people or documents visible in a picture. Inspect media yourself and keep private files, recordings, generated profiles, user diaries and production credentials outside Git.
4. Credit source material in the relevant notes. Include test results and remaining visual or historical uncertainty. Use the [project guide](AGENTS.md) for assisted work. The game and test suite do not require an agent service.

