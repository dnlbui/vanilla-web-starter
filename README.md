# Vanilla web starter

Start with one HTML file, native templates, CSS and JavaScript modules. No build step or runtime dependencies. Grove, a small local task list, demonstrates the patterns and can be replaced.

## Create a project

### Start without installed skills

Give your agent the repository URL and what you want to build. It needs access to public GitHub files.

```text
Use https://github.com/dnlbui/vanilla-web-starter to build a waitlist site for Trail Shop.
```

**For agents** — When asked to build a new project with this starter, follow [start-web-project](.agents/skills/start-web-project/SKILL.md). Read the linked files directly if the skills aren't installed. Begin with the bundled [grill-me](.agents/skills/grill-me/SKILL.md) interview before creating or cloning a repository. Ask one question at a time, recommend an answer, explain why and wait for the reply. Skip the interview for setup-only requests or when the user opts out.

For a new GitHub project, the agent defaults to a private repository under your personal account, clones it and checks that `demo` includes `main`.

### Use the skill directly

If your agent already has access to the skill, use the shorter prompt. You can also use `$grill-me` on its own to explore an idea.

```text
$start-web-project Build a waitlist site for Trail Shop.
```

### Manual setup

Choose **Use this template → Create a new repository** on GitHub. Select **Include all branches** to get the UI explorer. A main-only copy runs the app by itself and should omit the Sync demo workflow if you do not want the explorer.

Alternatively, use the GitHub CLI.

```sh
gh repo create my-project --template dnlbui/vanilla-web-starter --include-all-branches --private --clone
cd my-project
npm start
```

Open [the app](http://127.0.0.1:4173/). The start command uses Python 3. Any static HTTP server rooted here works. No install is needed to run the app.

GitHub creates independent histories when copying multiple branches. With Actions enabled and permission to update demo, the first automatic sync joins them. Leave Actions enabled. Follow the [first-sync checklist](docs/decisions/demo.md#first-sync-in-a-new-project) to verify the new repository.

## Try the explorer

```sh
git fetch origin
git switch demo
npm start
```

Open [Flowboard](http://127.0.0.1:4173/demo/). The app at / still works on this branch.

- **Flow** draws links from real controls to rendered screens. Scroll to zoom, drag to pan, hover to trace a path and select a view to compare it.
- **Compare** shows any two views at desktop or mobile widths.
- **Components** highlights shared pieces in the views that use them.
- **Live app** runs the same app with temporary data. Switch widths while editing a task, open the label picker, and go Back. Reset to start over.

## Choose a visual direction

Start with the [product design library](docs/product-design/README.md). It includes a project brief, [16 reference views](docs/product-design/comparisons.md) from five brands, [research on purchasing decisions](docs/product-design/evidence.md) and a [storefront guide](docs/product-design/storefront.md). These files come with a main-only copy of the template.

To get started, ask your agent to “Use $product-design to compare current competitors for my product, recommend a visual direction and show how the first screen should change on mobile.” The [skill](.agents/skills/product-design/SKILL.md) uses the same underlying principles across projects. Each project chooses its own look.

## Make it yours

1. Start with [index.html](index.html). Edit a template and connect it with `data-go` or `data-open`. See [navigation and forms](docs/architecture.md).
2. Replace Grove's controllers, task renderer and persistence in [src/app.js](src/app.js). Update the name, colors and artwork in [styles.css](styles.css), the page title and the title suffix in [src/navigation.js](src/navigation.js).
3. Adapt the example tests and, on demo, the sample data in `demo/fixtures.js`. No second set of UI templates is needed.

For slow first loads, use the [optional skeleton pattern](docs/design-system.md#skeleton-loading). Grove stays instant with local data. In Flowboard, choose **Simulate state → Loading** to inspect the placeholders.

For a React Native host, follow the [WebView guide](docs/react-native.md) to share the same application and coordinate native actions, Back and keyboard behavior. The starter itself runs entirely in the browser.

## Verify changes

Use Node 20 or newer for the development tools.

```sh
npm ci
npx playwright install chromium
npm test
npm run test:sync
npm run map
```

The browser suite starts its own local server. The map command writes **test-results/system-map.md** and checks that views are reachable. CI uploads it as the **system-map** artifact. Run on demo to include explorer tests.

## Keep demo current

**Direct pushes with both branches.** From a full clone, run `npm run push:main` when ready to publish the current commit to main. This command prepares the rebased demo first, then pushes both branches in a single Git transaction. Either both updates succeed or neither does. It requires Git and Bash and no package installation. It does not change the branch you have checked out.

**Merges and ordinary pushes.** [Sync demo](.github/workflows/sync-demo.yml) listens for pushes to main and separately for pull requests merged into main. Both events can arrive for one merge. The jobs run one at a time and exit without pushing if demo is current. [Check whether demo includes the merge](docs/decisions/demo.md#check-demo-after-a-merge).

The recovery schedule checks at minutes 12, 27, 42 and 57 of each hour. [GitHub can delay scheduled jobs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), so recovery can take longer than 15 minutes. Private copies should budget for scheduled Actions runs.

Both paths verify that the complete demo folder survives the rebase. A conflict, a merge in the demo stack or a demo commit that edits a shared file stops publication. Inspect the failed run and resolve the issue. The next sync checks the latest remote tips.

Work on shared files on main. For demo edits, branch from a freshly fetched origin/demo, keep changes under demo/ and rebase local work onto the latest remote tip before publishing. If the automatic rebase changed the parent, use `git rebase --onto origin/demo <old-demo-tip>` from your topic branch. Review your local commits first. Never merge demo into main.

Read [AGENTS.md](AGENTS.md) for a task index and [the branch decision](docs/decisions/demo.md) for the safety checks.
