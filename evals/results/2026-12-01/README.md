# Evidence recorded December 1, 2026

## Compatibility

The isolated Payload/UI **3.94.2** and **4.0.0-beta.12** projects both passed:

- Strict TypeScript checks of controlled inputs, document-bound fields/drawers, shared public exports and version-specific feedback/search/theme APIs.
- Negative type checks rejecting incompatible major-specific APIs. A missing expected error also fails compilation.
- Resolution of each major's public styling entry point, with the other major's unavailable entry rejected.
- Execution of the real public `formatAdminURL` utility with `/studio` and `/content-api` routes.

Reports: [v3](compatibility-v3.json), [v4](compatibility-v4.json). They record Node 24.22.3, Next 16.4.6, React 19.3.1, TypeScript 6.0.3 and the exact lockfile/fixture hashes. The dependency installations were completed with pnpm 10.10.0; both lockfiles are committed under `validation/`.

These are API/type and limited utility-runtime checks. No Admin providers were mounted and no UI was rendered. Production bundling, visual layout, themes/contrast, actual document form isolation, keyboard/focus, browser accessibility scans and assistive technology were **not tested** by this suite.

## Initial paired agent evaluation

Two independent agent contexts received the same three tasks in the same order: v3 inspector review, v4 no-form view review, then v4 independent inspector build. One context received only the pinned official Payload skill; the other received that same skill plus Make It Payload's core instructions and references. Both inherited the same parent model/settings with no overrides; the exact model identifier was not exposed. The agents were explicitly restricted to the supplied skills, fixtures and installed package sources. No model-provider runner or automatic global-skill isolation is claimed.

The official baseline is `payloadcms/skills@832d5bc4258ae784f08cb7f03a3a674d6b2fa5f1`, with source checksums in [official-source.json](../../official-source.json). The candidate core instructions match Make It Payload metadata 0.1.2 at source commit c2da9a43fd2c350ce44197f3de25aa2d2c207592. Context and input file hashes are retained in each result. These evaluations do not include subsequently added evidence documentation.

The rubric was written before the runs. A third agent graded anonymized answers and implementations against the same rubric without being told the skill variant. The compiler was run independently for all six outputs and again by the result recorder for both builds. Both review runs preserved their source; both builds type-checked successfully.

- **Independent inspector review:** official-only met 5 of 6 criteria; combined met 6 of 6. Both found state-ownership and read-only issues and retained valid v3/custom UI. The difference was an explicit content-width action recommendation. Full-width actions are not inherently defects; this is a narrow rubric-completeness difference.
- **No-form view review:** official-only met 5 of 6 criteria; combined met 6 of 6. Both found route, data, save/error and view integration issues. The combined answer additionally specified native notification/provider integration required by the rubric.
- **Independent inspector build:** both met all 6 criteria. Both used suitable native controlled inputs and passed strict compilation. This case does not show a build-quality advantage for either variant.

Some criteria bundle related requirements, so a small omission can produce a full criterion failure. The numbers describe this rubric and these outputs; they are not a percentage improvement, statistical result, general reliability claim or proof that the official skill cannot perform this work. The official-only outputs were strong. No new behavioral rule was added to the skill based on this run.

The view fixture initially lacked an ambient declaration for its CSS import. The evaluator supplied `src/styles.d.ts` to both copies before final grading; no feature code or task changed. Both original agents reran the compiler and updated only their verification notes. The correction is recorded in the saved run metadata.

## Retained artifacts

- Inspector reviews: [official result](official-inspector.json), [official answer](artifacts/official-inspector/answer.md); [combined result](combined-inspector.json), [combined answer](artifacts/combined-inspector/answer.md).
- View reviews: [official result](official-view.json), [official answer](artifacts/official-view/answer.md); [combined result](combined-view.json), [combined answer](artifacts/combined-view/answer.md).
- Builds: [official result](official-build.json), [official answer](artifacts/official-build/answer.md), [implementation](artifacts/official-build/project/src/Inspector.tsx); [combined result](combined-build.json), [combined answer](artifacts/combined-build/answer.md), [implementation](artifacts/combined-build/project/src/Inspector.tsx).

Each artifact directory retains original grading judgments and run metadata. Generated dependency directories are omitted. Build implementations are archived outputs, not application code or recommended universal layouts. To recompile an archived implementation, prepare its case against the pinned project and copy the archived `Inspector.tsx` into that prepared project's `src/` directory.

The combined build agent also wrote a [stubbed callback check](artifacts/combined-build/verify-inspector.cjs). It was reported as passing by that agent; it was not available in the blinded grader's project-only input. It can be rerun beside a prepared `project/` with the archived component and installed dependencies. Its mocked elements do not establish real component, provider or browser behavior, and it was not used to award an advantage over the other build.

## Next evidence to collect

Repeat both variants with fresh contexts and atomic criteria, including a v3 build and a real host integration run. In a real Admin, verify form dirty/submission isolation, document drawer save/refresh, non-default routes, restricted users, view switching, responsive layouts, supported themes, keyboard/focus and relevant WCAG 2.2 A/AA outcomes. Use actual browser and assistive-technology evidence before claiming those properties.
