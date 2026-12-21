# Agent Factory

Run `npm run team -- sync` and open **Agent-Studio.html** to explore the roster and design a production brief. It is a self-contained local page. It can export files and copy text. It has no permission to execute local commands. A live run is a separate operation in Codex.

## First assignment

Enter a goal in English or Portuguese. For example, try “Melhorar o som do porto em 1453”. Select an agent to inspect its experience, file scope and verification steps. Check or uncheck roles to override the suggested team. **Reset to auto** restores keyword matching. The director and reviewer stay on every brief.

**Project context** shows the shared rules and the journal stops that match the current request. When a stop matches, the brief includes the camera pose, the historical caveat and a link from the game's bibliography. Coordinates refer to the scene. They are not survey measurements. The matching system uses a local glossary, so review the selection, especially for ambiguous wording.

Select **Review brief** to copy the complete handoff into Codex with the sophia project open, or save a Markdown copy. The plan starts with research when needed, then groups related work into waves of up to three specialists. Integration precedes review and packaging.

## Terminal

Run commands from the directory that contains package.json. Install the locked dependencies with `npm ci` on a new checkout. Use Node.js compatible with Vite 8.

```sh
npm run team -- list
npm run team -- plan "Improve lighting on the Deësis mosaic"
npm run --silent team -- plan --roles=historian,city,sound "Study the harbour" > harbour.md
npm run team -- create city docks "Check ship spacing at the harbour"
npm run team -- run "Improve lighting on the Deësis mosaic"
```

**plan** prints a brief without starting a model session. **create** writes a new custom profile, refusing to overwrite an existing name. **run** sends the plan to an installed, signed-in Codex CLI as one workspace-write coordinator job through standard input. It can use your model allowance and change project files. Real delegation depends on the available Codex tools, trusted project settings and agent slots. The brief requests sequential execution and disclosure if delegation is unavailable. Review the results before publishing. No API key is stored in this package.

## Create a specialist

In the studio, select a base role and choose **Create agent from this role**. Edit the name and assignment. Save the resulting TOML file in `.codex/agents/` within this project, or use the terminal's **create** command to write it there directly. For example, the command above creates `dawn_city_docks`. Request the new name directly in Codex. The profile carries its base role's scope, project constraints, task, matching evidence and verification steps. Custom profiles are snapshots. They are kept separate from the automatic role selector.

To add a permanent role to automatic selection, add a role entry in [roster.mjs](roster.mjs). Supply a unique ID, name, discipline, plate, summary, specialty, context paths, exclusive write paths, steps, acceptance test and keywords. Existing plates are in plates/. Rendered stills are from the game. Use * at the end of a keyword to match prefixes. The in-game landmark glossary lives in [library.mjs](library.mjs).

Run `npm run team -- sync` to regenerate the managed TOML profiles and the standalone studio. Generated profiles follow the [Codex subagent configuration](https://developers.openai.com/codex/subagents). A manually created file with the same name blocks replacement. To refresh the studio alone, run `npm run studio`. Run `npm run team -- check` to verify managed profiles, source paths, ownership and the embedded studio against the source. Tests exercise the CLI handoff with a simulated runner so the test suite never starts a billable session.

## Project map

| Role | First responsibility |
| --- | --- |
| Game director | Shared integration, event ordering, build and handoff |
| Historical researcher | Attribution, chronology and uncertainty |
| Sacred architecture | Measured space, era fabric and collisions |
| Light & materials | Shaders, exposure and GPU cost |
| City & waterfront | Routes, district geometry and living details |
| People & ritual | First-person gesture, residents and observance |
| Spatial sound | Voice, chant, reverb and lifecycle |
| Chronicle director | Construction stages, city timeline and seeking |
| Movement & controls | Navigation, focus, camera tools and touch |
| Field curator | Journal, viewpoint records, sources and discovery |
| Release reviewer | Independent read-only verification when available |

## Browser regression

Build the game with `npm run standalone`. With Playwright available to Node and a compatible Chromium browser, run `npm run test:browser`. Set `CHROME_PATH` to a local Chrome executable if required. Set `DAWN_SHOTS` to an output directory to keep screenshots. The browser checks exercise native dialogs, actual scene captures, local persistence, downloads and both portable files in an offline browser context.

