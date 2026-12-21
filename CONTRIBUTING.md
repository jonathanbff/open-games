# Adding and updating games

Each project in `games/` owns its source, assets, tests, npm manifest and lockfile. A project can register several titles when they share an engine. The root launcher discovers these entries at build time.

## Update a game

Edit inside its project folder or compare an existing source folder first.

```sh
npm run compare -- the-last-dawn ../sophia
npm run compare -- the-ashen-crown ../vespers
```

The command looks for changes in `src`, `tools`, `tests`, `checks` and `studio`, plus existing source entry files. It prints the count of new local source files. It leaves both folders untouched. Check media, package files and research notes separately. Preserve the repository’s own integration files and credits.

For an existing game, use its ID from `npm run list` in `npm run setup -- <id>` and `npm run dev -- <id>`. In a shared project, test the other entry points when you change renderer or asset code. See the [Hagia Sophia development notes](games/the-last-dawn/CONTRIBUTING.md) for the offline story and studio checks.

## Register another title

1. Give the project a lowercase, hyphenated folder under `games/`. Copy only reviewed source and cleared assets. Avoid nested repositories.
2. Include `package.json`, `package-lock.json`, a visitor guide, a cover image and npm scripts for `dev`, `test` and your standalone build. The development script should accept `--open /entry.html`. The build must write the standalone HTML file in the project directory.
3. Create `games.json` as an array. The paths below are examples relative to the new folder.

```json
[
  {
    "id": "lantern-walk",
    "title": "Lantern Walk",
    "genre": "Exploration",
    "description": "Carry a lantern to the end of the pier.",
    "entry": "index.html",
    "build": "standalone",
    "output": "Lantern-Walk.html",
    "cover": "stills/pier.jpg",
    "guide": "README.md",
    "controls": [["Walk", "W A S D"], ["Light the lantern", "E"]]
  }
]
```

4. Add a narrow exception for the approved cover and any required media in the root `.gitignore`. Ignore the generated offline file. Update the game table in the root README and record credits and reuse terms. When adding a second title to a shared folder, give it distinct entry and output names.
5. Run the checks below and open the offline library. Try the new title, check Controls and return using Back.

```sh
npm run list
npm run setup
npm test
npm run build
git diff --cached --stat
npm run check:public
```

The privacy check scans the Git index, including content that differs from the working copy. It cannot determine who is pictured or whether media is cleared for release. Inspect every image, recording and diff before pushing. Keep private material, accounts, builds, access credentials and raw capture sessions out of Git. Check your commit identity and use a no-reply address where appropriate.

Open a draft pull request for one coherent change. Include the title, steps to reproduce the change, checks run and any third-party credits. The repository owner controls integration.
