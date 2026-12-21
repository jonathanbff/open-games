# The Last Dawn · Project guide

This directory is the source of the playable WebGL experience and the Agent Factory. Read README.md for the visitor experience and studio/README.md for the factory. Keep unrelated projects, publication mirrors and personal footage out of the task.

## Start with a playable change

Identify a starting location, era, input sequence and observable improvement. Check the current code and existing changes before assigning files. The walk uses metres, positive Y up, eye height 1.65 m, gallery level 12 m. The player may move outdoors only in 1453. A switch from a street to 537 or today enters the nave. An immediate round trip must recover the previous street view. Leave the walk free of compulsory objectives and a permanent HUD.

For a historical claim, consult the relevant survey, excavation or catalogue. See notes/research.md, notes/city-history.md, the location-specific notes and the source records in src/history.js. State when a detail is a period reconstruction or an imagined human event. Treat illustrations as illustrations. Retain links and image credit.

## Coordinate the team

When the user requests team work, use `npm run --silent team -- plan "the requested change"` to draft a roster. Review the suggestions for fit. The role definitions live in studio/roster.mjs. The generated Codex profiles live in .codex/agents. Use the assigned names or give a generic specialist the corresponding written handoff when a profile is unavailable. A single focused change can be handled directly.

1. The coordinator acts as dawn_director. Confirm the relevant user instructions, starting pose, measurable outcome, file boundaries and API contracts. Keep src/start.js, index.html, package scripts and final integration with one owner.
2. For historical work, obtain the evidence handoff first. It should separate observed, reconstructed and uncertain elements. Relevant stops include named sources and camera coordinates in the brief.
3. Assign up to three non-overlapping specialists per wave, subject to available slots. Give each only the relevant goal, rules, evidence, context paths, assigned writes and acceptance check. Resolve any new shared file with the director before editing. Specialist agents should report their own work without spawning more agents.
4. Wait for the wave to finish. Review changes on disk. Integrate the actual APIs and cover cancellation, interrupted input, touch, keyboard, modal focus, era transitions and offline operation.
5. Have dawn_qa review the integrated work read-only when delegation is available. Report severity, exact steps, expected and observed outcomes, screenshots or logs and any checks that could not be run. Never claim an independent review if one was unavailable.
6. Resolve findings. The coordinator runs npm test and npm run standalone once for release. Rebuild the studio when its inputs change. Open both standalone files offline and exercise the changed path. A source change after the build requires a fresh package.

## Working agreements

- Keep generated output out of specialist edit lists. The source for the game is index.html, src, public and notes. The source for the studio is studio. Preserve the existing local dependencies and licensing records.
- Keep private media, credentials, network publication and billable services outside the work unless the user specifically requests them.
- Communicate changed files, tested behavior, historical uncertainty and remaining risks. Describe local work and live publication separately.

