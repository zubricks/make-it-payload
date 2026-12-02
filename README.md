<img width="1200" height="375" alt="make-it-payload-header (1)" src="https://github.com/user-attachments/assets/de9176aa-3c80-485c-9b6e-247c9697bdce" />

# Make It Payload

An Agent Skill for **Payload 3 and 4** that helps agents build with the components, patterns, and behavior Payload already provides. Use it while building new features, extending a project, or reviewing and cleaning up existing work.

## Install

From the project where you want to use the skill:

```sh
npx skills add zubricks/make-it-payload
```

The [Skills CLI](https://github.com/vercel-labs/skills) lets you select a supported agent. To install specifically for Codex:

```sh
npx skills add zubricks/make-it-payload --agent codex
```

Add `--global` to install for your user rather than the current project. No npm package, build step, or Payload config change is needed for this skill.

## Use

In Codex, use it from the start of a build:

```text
$make-it-payload build an Admin dashboard for reviewing submissions
```

Or extend an existing feature:

```text
$make-it-payload add a settings drawer to this feature
```

To review without implementation changes:

```text
$make-it-payload check src/plugins/my-plugin
```

Or ask the agent to review, fix, and verify the integration:

```text
$make-it-payload src/plugins/my-plugin
```

You can scope it to another project, a feature, or a diff. With another skill-capable agent, use its skill invocation syntax or ask it to use make-it-payload to build, extend, review, or align the feature.

**Build mode** checks what Payload provides before implementation and uses suitable native components and integration patterns throughout the work. **Review mode** reports findings with source locations, verified Payload alternatives, and integration requirements. **Remediation mode** makes local changes while preserving existing behavior and reports the verification performed. The skill does not independently authorize commits, publishing, framework upgrades, or unrelated changes.

## What it guides and checks

- **Layout and navigation:** Admin shell integration, headers, breadcrumbs, spacing, responsive behavior, and navigation state.
- **Actions and overlays:** toolbars, action hierarchy, icons, menus, tabs, drawers, dialogs, and confirmations
- **Data displays:** lists, tables, cards, search, filtering, sorting, pagination, selection, and bulk actions
- **Feedback:** loading, progress, empty, success, error, retry, permission, and unsaved-change states
- **Forms and editors:** native primitives, form-state ownership, validation, disabled/read-only states, and focus behavior
- **Styling and accessibility:** tokens, typography, themes, focus treatment, keyboard interaction, and supported contrast modes
- **Payload integration:** public exports, providers, translations, routes, access control, client/server boundaries, and production verification needs

## Compatibility and requirements

- Supports building, extending, and reviewing **Payload 3.x and 4.x** projects using their installed APIs and design systems
- Includes [version-specific guidance](references/version-compatibility.md) for styling, themes, buttons, tabs, search, and input primitives. Valid v3 theme variables and SCSS are preserved; unavailable v4 components are not treated as v3 defects
- Includes reproducible API/type checks against **3.94.2** and **4.0.0-beta.12**, plus paired build/review evaluation cases. See the [evaluation suite](evals/README.md) and [recorded results](evals/results/2026-12-01/README.md). These checks do not establish browser behavior, accessibility conformance, or support for every historical minor version.

## License

[MIT](LICENSE). Maintained independently; this project is not an official Payload package.
