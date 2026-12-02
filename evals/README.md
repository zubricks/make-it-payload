# Evaluating Make It Payload

These checks serve different purposes:

- **Compatibility fixtures** verify real installed exports, prop contracts, major-specific API rejection, public styling entry points, and configured-route formatting. They do not render the Admin.
- **Agent evaluations** compare the official Payload skill alone with the same skill plus Make It Payload, using the same fixture, request, dependencies and rubric. Judgments need source/output evidence; matching a few words or import names is not a passing result.

Use Node 24.22.3 and pnpm 10.10.0 to reproduce the recorded dependency installations. The two private test projects pin Payload/UI 3.94.2 and 4.0.0-beta.12, Next 16.4.6, React 19.3.1 and TypeScript 6.0.3. No database, credentials or Payload monorepo is required.

## Compatibility checks

From the repository root:

```sh
pnpm --dir validation/v3 --ignore-workspace install --frozen-lockfile
pnpm --dir validation/v4 --ignore-workspace install --frozen-lockfile
node scripts/check-compatibility.mjs --major v3 --project validation/v3
node scripts/check-compatibility.mjs --major v4 --project validation/v4
node --test scripts/evaluate.test.mjs
```

Use `--output path/to/result.json` to retain a compatibility report. Reports include exact versions, the dependency lockfile hash, fixture hashes and explicit evidence limits. The script creates and removes its compiler workspace in the system temporary directory; it does not write to the selected application. To check another installed application, pass its path with `--project` and select its major. A failing negative API check on a later release is a reason to inspect changed availability, not automatically a host defect.

## Paired agent evaluations

1. Fetch the pinned official baseline into a new temporary directory. `official-source.json` records its commit and every source-file checksum. Fetching is the only step below that needs network access.

   ```sh
   node scripts/fetch-official.mjs --output /tmp/mip-official-skill
   ```

2. Prepare two independent copies of a case, changing only `--variant` and the output directory:

   ```sh
   node scripts/evaluate.mjs prepare --case review-independent-inspector --variant official --project validation/v3 --official /tmp/mip-official-skill --output /tmp/mip-review-official
   node scripts/evaluate.mjs prepare --case review-independent-inspector --variant combined --project validation/v3 --official /tmp/mip-official-skill --output /tmp/mip-review-combined
   ```

   Cases: `review-independent-inspector` uses v3; `review-no-form-view` and `build-independent-controls` use v4. Use `validation/v4` for the latter two. Both review fixtures include purposeful custom graph/public UI as negative controls. The build fixture starts with an empty component and a fixed public prop contract.

3. Give only the generated `task.md`, its project and its supplied context to an independent agent. Match model/settings, tools, starting snapshot and time allowance between variants. Do not give it `cases.json`, grading notes or the other variant. The prepared baseline contains no Make It Payload instructions. Run without globally available skills, or explicitly restrict the evaluator to its supplied context; a fresh chat alone does not prevent implicit skill activation. Record deviations and unavailable model/settings metadata.

4. Preserve `answer.md` and any implementation. Have a reviewer assess the criteria in `cases.json`, ideally without knowing the variant. For each criterion, supply `pass`, `fail` or `unverified` plus concrete evidence. Never turn missing browser evidence into a pass. Track additional valid findings and false positives separately. Grade a complete criterion; explain partially met requirements rather than silently giving partial credit.

   ```json
   {
     "reviewer": "reviewer name or identifier",
     "model": "actual evaluator model, or explicitly unknown",
     "criteria": [
       { "id": "state-ownership", "result": "pass", "evidence": "answer.md finding 1 identifies TextField registration and verifies the installed TextInput contract." }
     ],
     "additionalFindings": [],
     "notes": "Use all criterion IDs for the selected case, not just the one illustrated here."
   }
   ```

   ```sh
   node scripts/evaluate.mjs grade --run /tmp/mip-review-official --grades /tmp/official-grades.json --output /tmp/official-result.json
   ```

   Grading rejects incomplete judgments, changed skill context and changed review-only projects. For a build it runs the real compiler and rejects an awarded type-check pass when compilation fails. It does not automatically judge UX or accessibility from source patterns.

## Interpreting evidence

The first dated results are in [results/2026-12-01](results/2026-12-01/README.md). Treat a single paired run as a qualitative regression check. Repeat with fresh contexts before claiming consistency, and retain failures rather than selecting the most flattering output. A useful result can show both variants succeeding.

Native exports and successful compilation do not establish provider integration, correct document-form behavior, visual alignment, light/dark contrast, keyboard/focus behavior, production bundling or assistive-technology support. The recorded reports mark those checks as unperformed. Run them in a real host application before making claims about those outcomes. Fixtures intentionally contain review defects; do not copy their implementations into an application.
