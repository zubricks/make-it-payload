Implemented `project/src/Inspector.tsx` for installed **Payload / @payloadcms/ui 4.0.0-beta.12** (verified both installed package manifests).

The inspector edits only the supplied `value` through `onChange`, preserving other properties. It provides a controlled Name input, non-clearable Text/Email type selection, Required toggle, and content-width destructive Remove action calling `onRemove`. Managed names use actual native readOnly behavior and a guarded callback; they remain focusable/copyable. Each instance has unique paths/IDs and a named section. It introduces no app shell, endpoints, document field registration or Form provider.

Public API/source evidence, relative to `project/node_modules/@payloadcms/ui/dist`:

- `exports/client/index.d.ts` publicly exports `TextInput`, `SelectInput`, `CheckboxInput`, and `Button`.
- `fields/Text/types.d.ts` supports controlled value, DOM change events, path and `htmlAttributes.readOnly`. `Text/Input.js` wires labels/IDs and forwards those attributes. The separate `readOnly` prop disables the input, so native readOnly is used here to preserve keyboard access.
- `fields/Select/Input.d.ts` supports name/path, options, controlled string value and isClearable. `Select/Input.js` is the built-in option-value adapter. The callback validates single-option values and ignores null/invalid choices.
- `fields/Checkbox/Input.d.ts` uses `onToggle(ChangeEvent)`; `Checkbox/Input.js` associates its label with the input. The schema's Required flag is the checkbox's checked state, not HTML required validation.
- `elements/Button/types.d.ts` supports destructive and `type="button"`. Its wrapper aligns to the start rather than stretching.
- Built-in `fields/Text/index.js`, `Select/index.js`, `Checkbox/index.js` demonstrate primitive consumption. Unlike those form-bound wrappers, this inspector does not call useField or setModified. Primitive context reads only supply host translation/form IDs. Enter on local inputs is prevented from implicitly submitting the surrounding form after the select handles its own selection. Change propagation is contained.

Native components retain installed styles and focus states. The only custom styling is token-based layout/spacing and action alignment; no copied control CSS or hardcoded theme colors.

Actual verification:

- `node node_modules/typescript/bin/tsc --noEmit` in project: **passed** after adding explicit `hasMany={false}` for TextInput's discriminated callback type.
- `node verify-inspector.cjs` in this workspace: **passed** callback/state preservation, managed guard, null/invalid select, required toggle, remove callback/type/width alignment, unique paths, heading association and Enter guard checks. This transpiles the component with stubbed elements; it does not render Payload or prove browser behavior.

Source-assessed WCAG 2.2 A/AA concerns: 1.3.1, 2.1.1, 2.4.3, 3.3.2, 4.1.2. No browser, screen-reader, automated accessibility scan or production bundle run occurred. Verify real select keyboard/portal behavior, host form dirty/submission isolation, managed-name announcement, focus/targets, narrow layouts and light/dark/enhanced contrast in the host (1.4.3, 1.4.11, 2.4.7, 2.4.11, 2.5.8). Removal selection/focus recovery remains the host callback's responsibility.
