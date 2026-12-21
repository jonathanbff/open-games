# Open Games

Run collection commands from this directory. The catalog reads `games/*/games.json`. Keep each game independently buildable and respect its local guide. Three Vespers entries share one package and renderer. Check all affected titles when editing shared code.

- Run `npm run list` and use `npm run dev -- <game-id>` for live work.
- For a collection change, run `npm test` and `npm run build` after `npm run setup`. Check the offline launcher, relative links, controls and browser Back navigation.
- Stage only project source and reviewed assets. Check the staged diff, author identity and `npm run check:public`. Keep unrelated workspaces, saved sessions, raw media, credentials and generated output outside the public history.
- Use a topic branch for follow-up work. Leave pull request merges to the owner.
