# UI explorer

Serve the repository root, then open /demo/. The entry is index.html in this folder.

- board.js calls the same catalog as the system map. Shortest paths provide each modal with a parent screen and covered modals.
- preview.html loads the application body and production CSS, then starts the same JavaScript with isolated memory storage. Fixtures belong in fixtures.js. Do not copy screen markup.
- Hover a screen or modal to trace all incoming and outgoing paths. Moving away restores the previous selection.
- Select a colored path or choose it from the path list to trace its direction. Select it again, click the empty canvas, or press Escape to clear it. Reduced motion keeps the highlight static.
- Compare renders two independent read-only previews. Use Live app for interactions. Reset or switching tabs discards the temporary session.
- Keep all demo commits inside demo/. Put shared application changes on main. Fetch before editing since automatic rebases change commit IDs.
- Check with npm test from the repository root. Inspect arrows at both widths and try a nested form in Live app.
