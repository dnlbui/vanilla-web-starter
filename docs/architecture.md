# Views and navigation

The browser loads index.html once. Each template has a unique ID and one role. src/views.js discovers the roles and follows nested inclusions. src/navigation.js mounts a screen and a stack of modal instances. The demo reads the same catalog.

```html
<template id="about" data-screen="About">
  <main>
    <h1>About</h1>
    <button data-open="credits">Credits</button>
    <button data-go="tasks">Home</button>
  </main>
</template>
<template id="credits" data-modal="Credits">
  <p>Made by the team.</p>
</template>
```

Add a button with `data-go="about"` to an existing view. The screen gets #/about by default. Exactly one home screen must declare data-route="/". A modal is private to the stack unless it opts into a shareable route like data-route="/profile". Opening such a URL directly uses the home screen underneath. Unknown paths return home. Route names should be simple URL-safe paths.

Use data-include for a shared template with data-component and a single root element. JavaScript can call app.nav.open(id) or app.nav.go(id). Declare conditional or programmatic links with a space-separated data-links attribute on the source template. The map follows declarations and checks destinations. It cannot infer arbitrary JavaScript conditions or every possible data state.

## Modal lifetime

Register optional subclasses in the controllers object in src/app.js. The shared panel provides Back and Close. The stack assigns z-index. Covered forms remain mounted and inert. onOpen initializes a new instance, onPause runs when covered, onResume(result) receives data when returning, and onClose releases a destroyed instance. A data-result button sends its string to the parent. Use app.nav.close('one', { result }) to return other values.

| Static property | Default | Other values |
| --- | --- | --- |
| retention | stack, destroyed on exit | keepAlive caches the detached instance, draft restores selected values |
| unsavedChanges | ignore | confirm asks once for all dirty forms being left, saveDraft saves allowed fields |
| back | one | all for the in-app arrow and Escape |
| close | all | one for the × control |

Use the native browser history for Back and Forward. Navigation entries hold IDs, sequence numbers and parent positions. A successful submit calls app.nav.close('one', { complete: true }) to invalidate the workflow. Stale Forward entries collapse to a safe parent. A history entry may remain even after its form is invalidated. Reload reconstructs from the public URL only. Confirmation protects in-app changes, including same-document history traversal. Browser tab closure and navigation to another site cannot use the custom prompt.

## Drafts and data

```js
class Editor extends Modal {
  static retention = 'draft';
  static unsavedChanges = 'saveDraft';
  static draft = { fields: ['title', 'notes'], storage: 'session' };
}
```

Give inputs stable names. Use storage 'local' for longer retention. Session storage is the default. Password, file and data-sensitive controls are excluded. Never allowlist secrets. Drafts save on input and change. Use a type="button" data-discard control for explicit discard. A failed draft save blocks ordinary close. Move focus and recheck validation after any custom fields are restored.

Grove stores submitted tasks and settings in localStorage under a path-based namespace. There is no authentication or server. For account-based apps, scope the namespace to the account, clear account data and call app.nav.reset() on sign-out. Enforce authorization when resolving any deep link. For a backend, pass isolated adapters through start() and make the demo use fixtures for every external operation.
