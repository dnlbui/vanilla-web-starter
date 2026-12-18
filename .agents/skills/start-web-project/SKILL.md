---
name: start-web-project
description: Start a new website, storefront or web app from dnlbui/vanilla-web-starter with a guided product interview. Use by default for new web projects, even if the user gives only the starter URL and what to build. Also use for template setup. Skip routine edits in existing apps and requests that specify another starter.
---

# Start a web project

Use `dnlbui/vanilla-web-starter` as the source. All project work belongs in the new project's checkout. Keep the starter and any unrelated working directory untouched.

## Start with discovery

For a new product, automatically read and follow the [bundled $grill-me skill](../grill-me/SKILL.md) before creating or cloning a repository, planning, designing or building. Resolve the link from this skill's real location, including when installed through a symlink. Use that version even if another skill has the same name.

Ask one question at a time, recommend an answer with a brief reason and wait for the user's reply. If the linked skill is unavailable, follow this same format to clarify the audience, primary action, scope, constraints and success criteria.

Carry forward decisions from the conversation or project brief. Skip the interview for setup-only work or when the user asks to skip it. After discovery, continue the original request here without restarting the interview. For discussion only, stop before setup.

## Choose the destination

- Use the agreed project name and destination. For any missing material choice, ask one question with a recommendation and wait for the answer. Honor requests for local-only work or a specific owner, visibility or stack.
- For a new GitHub project, default to a private repository under the signed-in personal account. Verify the login with `gh api user --jq .login`. Never infer the owner from an unrelated checkout or use an organization unless requested.
- If the user already created the intended project from the template, use that checkout or clone that repository and continue with setup. If a name or directory collides with unrelated work, preserve it and choose a new destination with the user.

## Create and clone

For an authorized new GitHub project, check the [template branches](https://github.com/dnlbui/vanilla-web-starter/compare/main...demo) first. Demo should include main and only add files under `demo/`. If a sync is pending, let it finish before copying so the first sync can join the new branch histories.

From the chosen parent directory outside existing repositories, set `owner` and `name` to the verified account and project name. Create the default private project with this command.

```sh
gh repo create "$owner/$name" --template dnlbui/vanilla-web-starter --include-all-branches --private --clone
```

Use `--public` only when requested. The GitHub equivalent is **Use this template → Create a new repository → Include all branches**. If creation succeeds but cloning fails, verify the new repository and retry only the clone. For local-only work, copy the starter files into a fresh directory without carrying over the template's Git remote.

## Work in the new project

Assume browser-only unless the request or project confirms a [React Native WebView target](../../../AGENTS.md#optional-react-native-webview). For a confirmed target, record the browser and supported hosts in the new project's `CONTEXT.md` and consult its WebView guide before design. Skip native setup and questions for ordinary websites.

1. Enter the new checkout. Verify the root and, for GitHub projects, confirm that `origin` points to the intended owner and repository. Read the new project's `AGENTS.md` and `CONTEXT.md`. Continue here if those instructions point back to this skill.
2. For GitHub projects, follow `docs/decisions/demo.md` for the first sync. Confirm both remote branches, check for an automatic run and verify that demo includes main with changes limited to `demo/`. Recheck after the first authorized ordinary push or merge. Keep GitHub Actions enabled. Avoid test-only pushes, manual dispatches and permission changes during setup.
3. For design or implementation, use the new checkout's `.agents/skills/product-design/SKILL.md`. Research current competitors, recommend a visual direction and record project decisions before building. Respect setup-only requests.
4. Build shared UI on main or a topic based on main. Use distinct desktop and mobile layouts with shared state. Keep the app and demo free of runtime dependencies unless the user explicitly requests an exception. Keep explorer changes on demo under `demo/` and reuse the real UI.
5. When building, identify which views fetch data and which actions submit it. Follow the new project's [loading rules](../../../AGENTS.md#loading-states) to decide where to reuse skeletons or show inline feedback. Verify fast and slow responses and include relevant states in Flowboard when available.
6. Run the relevant checks from the project's README. Report the repository URL, location, branch status, what was verified and any pending automatic run. A new project request alone does not authorize deploying the site.
