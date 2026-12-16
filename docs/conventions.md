# Editing conventions

Keep browser-native modules, templates and CSS runnable as static files. Use textContent for user data and add accessible labels to controls. Use a button for each navigation action. Set type="button" on non-submit actions inside forms.

Find existing references before changing a template ID, including data-links, routes, controller keys, fixtures and tests. Use npm run map to verify reachability. Add focused Playwright checks for meaningful behavior and test Back and Forward after changes to the stack.
