# UI explorer

Serve the repository root and open `/demo/`. The starter uses a 1440 × 900 desktop viewport and a 390 × 844 mobile viewport.

## Explore a flow

- Scroll inside a screen or dialog with a wheel, trackpad, swipe or mouse drag. Drag or zoom the canvas outside the previews. Use **Fit** to recenter the diagram.
- Select a line, its starting control or an entry in **Trace a path**. The line follows its control and pins to the edge when the control scrolls out of view. Links declared only with `data-links` start at the midpoint.
- Select the path again, click the empty canvas or press Escape to clear it. Reduced motion keeps the highlight static.
- Open **Compare** from the toolbar. Each pane keeps its view and viewport when the simulated state changes. **Components** outlines the chosen component in the active screen or top dialog.
- Use **Live app** for interactions. Resizing preserves a running form. Switching tabs, changing the scenario or selecting **Reset demo** discards the temporary session.

## Configure simulated states

Edit the exported `scenarios` object in [scenarios.js](scenarios.js). Each entry defines a stable ID, a label for **Simulate state**, and initial data for the app. The first entry is the default and the reset target. Replace the sample entries to match your project. For example, this entry uses the starter's compact task layout.

```js
compact: {
  label: 'Compact list',
  initial: { ...sample, density: 'compact' },
},
```

Each frame receives a fresh copy of the initial data and its own in-memory storage. Use structured-cloneable data. If a state needs a template change, supply an optional synchronous `prepare()` method. It runs inside the preview after loading the application templates and before calling `start()`.

Choose **Loading** to see the [shared task skeleton](../docs/design-system.md#skeleton-loading) in either layout. Its local `loadTasks` promise stays pending. **Error** rejects the same request. Both use the app's own rendering logic. Keep all external operations simulated in the preview.

## Maintain the explorer

- `board.js` reads the same catalog as the system map. Shortest paths give each modal a parent screen and any covered modals. Keep controls connected with `data-open` or `data-go`.
- `preview.html` uses the real application body, CSS and modules. Relative assets resolve from the application root. Keep fixture data and preview behavior under `demo/`.
- Fetch before editing since automatic rebases change commit IDs. Keep every demo commit inside `demo/` and make shared application changes on main.
- Run `npm test` from the repository root. Select **Long list** to check scrolling, path tracking and canvas zoom at both sizes. Check nested dialogs and reset in Live app.
