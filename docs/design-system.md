# Responsive layout

For a new project, choose a [visual direction](product-design/README.md) before adapting the example. The colors, breakpoints and layouts below describe Grove.

The CSS variables in styles.css define paper, ink, muted text, borders and the primary accent. Use the shared button, field, task row and panel styles before adding new ones.

Above 760px the workspace has a side rail and centered dialogs. At smaller widths the rail becomes bottom navigation and dialogs fill the viewport. Keep the same form elements across breakpoints. When genuinely different components are needed, keep one state owner, render the alternative controls from shared data and hide inactive controls from the keyboard.

Check at 320px and desktop width. Resize with text entered and a child modal open. Back should restore the parent form and focus without extra history entries.

## Skeleton loading

Use a skeleton for a slow first load when you know the shape of the result. Keep existing content visible during a refresh. Local reads, static pages and fast responses should appear immediately. Use a pending button label for a form submission.

Grove's task list is the working example. Supply a loader in [app.js](../app.js) when a project has a data source. The starter has no server endpoint.

```js
start({
  async loadTasks() {
    const response = await fetch('/api/tasks');
    if (!response.ok) throw Error('Tasks unavailable');
    return response.json();
  },
});
```

The callback returns an array of tasks with a string `title`, a string `label` and a boolean `done`. A populated initial or saved list skips the request. After 180 ms of waiting, Grove reveals the placeholders. Results render immediately. An empty array shows the empty state and a rejected or invalid result shows an error. If the user creates a task during the request, the local list wins. This example seeds a local list once at startup. A server-backed product needs its own persistence and reconciliation rules.

For another component, share the real layout and size its placeholders with the `.skeleton` class. Keep decorative shapes inside `aria-hidden="true"`, put `aria-busy` on the results and place a single `role="status"` message outside that busy region. Clear the timer and busy state on success and failure. Leave controls and focus alone. Check slow and fast loads, empty and error states, reduced motion and both layout widths.
