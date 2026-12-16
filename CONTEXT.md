# Project boundaries

- The runtime begins in app.js. index.html owns the templates. src/views.js expands them and computes the map. src/navigation.js and src/modal.js own history and form lifetimes. src/app.js is the replaceable example.
- Work on the application on main or a topic based on main. The demo branch adds only demo/. Start with its CONTEXT.md when editing the explorer.
- Read [the relevant guide](docs/CONTEXT.md). Search for uses before changing an identifier. Keep sensitive values out of URLs, drafts and fixtures.
- Run npm test for observable behavior and npm run test:sync for Git automation. See [setup](README.md). Generated artifacts stay untracked.
