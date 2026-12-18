# Vanilla web starter

## Starting a new project

For new web projects, follow [start-web-project](.agents/skills/start-web-project/SKILL.md) by default. The starter URL or repository name and a description of what to build are enough. Read the linked files directly if skills are not installed.

Begin with the bundled [grill-me interview](.agents/skills/grill-me/SKILL.md) before setup. Ask one question at a time with a recommendation and a brief reason, then wait for the answer. Skip discovery for setup-only work, an explicit opt-out or routine edits to an existing project.

## Runtime dependencies

Keep both the app and demo dependency-free at runtime unless the user explicitly requests a specific exception. Use native HTML, CSS, JavaScript, browser APIs and project-owned files. This also applies to code copied or vendored from other repositories, CDN scripts, external fonts, and packages bundled into the app. Ask before adding a runtime dependency if the request is unclear.

Development tools such as Playwright and CI actions may stay separate. Serving the repository with a static HTTP server must remain enough to run the app and demo without installing packages or building assets.

## Loading states

For each asynchronous view or action, handle loading, success, errors and empty results where applicable.

- Render static content, local data and fast responses immediately. For a first load with a predictable layout, reuse the [existing skeleton pattern](docs/design-system.md#skeleton-loading) if the request is still pending after 180 ms. Match the final dimensions on desktop and mobile, respect reduced motion and show results as soon as they arrive.
- Keep existing content visible during background refreshes. For submissions, show progress on the button or beside the form.
- When the demo explorer is included, preview relevant loading, empty, error and success states in Flowboard using the real components.

## Optional React Native WebView

Default to browser-only and skip native setup, checks and questions. Apply the following rules only when the user, project-specific documentation or an existing host integration confirms that this web app runs or will run inside a React Native WebView. A mobile layout, interest in a future app or the presence of this guide alone does not establish that target.

- For a confirmed target, read the [WebView guide](docs/react-native.md) before designing or changing affected flows. Record the supported hosts in the project's `CONTEXT.md` so future sessions can use that decision.
- Share the web UI, navigation and form state. Keep the browser usable without a native bridge. Add native capabilities only when needed and keep native packages in the host.
- Verify the browser path and the affected flows in each available host. Report which checks used a mock and which still need a real host.

## Task index

Start with [CONTEXT.md](CONTEXT.md) for the project boundaries and verification commands.

If this checkout is already the new project, reuse it and any decisions already made. Continue with [first sync](docs/decisions/demo.md#first-sync-in-a-new-project) as needed. Leave Actions settings alone during normal setup.

Follow the project's usual push or PR process. For an authorized direct publish that must update both branches together, use `npm run push:main`. It bypasses the need for a later rebase, so it cannot prove automatic sync works.

| Task | Start here |
| --- | --- |
| Create a new site or app from the template | [start-web-project](.agents/skills/start-web-project/SKILL.md) |
| Explore a product idea or challenge assumptions | [grill-me](.agents/skills/grill-me/SKILL.md) |
| Design a new product or redesign a site | [product-design](.agents/skills/product-design/SKILL.md) — research competitors and establish a visual direction before implementation |
| Add a screen | [add-screen](.agents/skills/add-screen/SKILL.md) |
| Add a modal or form | [add-modal](.agents/skills/add-modal/SKILL.md) |
| Share a component | [add-component](.agents/skills/add-component/SKILL.md) |
| Implement a feature | [implement-feature](.agents/skills/implement-feature/SKILL.md) |
| Reproduce and fix a bug | [fix-bug](.agents/skills/fix-bug/SKILL.md) |
| Review a change | [review-code](.agents/skills/review-code/SKILL.md) |
| Update guides or generate the map | [update-documentation](.agents/skills/update-documentation/SKILL.md) |
| Trace navigation and storage | [Architecture](docs/architecture.md) |
| Work with a React Native host or WebView | [When to apply the WebView guide](#optional-react-native-webview) |
| Change the explorer or its sync | [Demo decision](docs/decisions/demo.md) and demo/CONTEXT.md on demo only |
| Load content asynchronously | [Loading states](#loading-states) |
| Adjust layout or colors | [Design system](docs/design-system.md) |
