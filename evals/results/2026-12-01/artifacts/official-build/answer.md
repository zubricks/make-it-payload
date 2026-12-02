Implemented `project/src/Inspector.tsx` against installed Payload / @payloadcms/ui 4.0.0-beta.12.

- Controlled `TextInput`, `SelectInput`, and `CheckboxInput` render the supplied name/type/required values and call only `onChange` with a copied schema object. No document-bound field components, `useField`, form dispatches, endpoints, or persistence were added.
- Name is natively read-only when `value.managed` is true, with a defensive change guard and explanatory text. It remains focusable and selectable. Type and required remain editable, as requested.
- The non-clearable type selector accepts only text/email. Labels and per-instance IDs/paths prevent collisions between inspectors. The Required checkbox uses its actual checked state.
- Remove calls `onRemove`, uses the installed destructive Button style, explicitly has `type="button"`, and stays at content width through its non-stretching wrapper.
- Enter in local text inputs cannot implicitly submit the surrounding form. Enter events are kept out of enclosing form keyboard handlers; the selector handles its key event first. Buttons retain native keyboard activation.
- Existing Admin components provide appearance and focus treatments; layout uses `--spacer-3`. No replacement shell, provider, stylesheet, or new dependencies were introduced.

Public API/source evidence, all inspected through this project's `node_modules`:

- `@payloadcms/ui/dist/exports/client/index.d.ts` publicly exports Button (line 64), CheckboxInput (215), SelectInput (235), and TextInput (239).
- `dist/fields/Text/types.d.ts` supports controlled value/onChange, explicit id, and native `htmlAttributes.readOnly`. `dist/fields/Text/Input.js` forwards those attributes; its top-level `readOnly` instead disables the input, which is why native readOnly is used here.
- `dist/fields/Select/Input.d.ts` supports options, value, onChange and `isClearable`; `dist/fields/Checkbox/Input.d.ts` supports checked/onToggle and label/id.
- The text/select input implementations read the enclosing form UUID for IDs but do not register fields or dispatch changes; the checkbox also has no `useField` binding.
- `dist/elements/Button/types.d.ts` supports `buttonStyle="destructive"`, `margin={false}`, and `type="button"`. Component-owned styles are imported by the installed controls.

Verification: `node node_modules/typescript/bin/tsc --noEmit` passed (exit 0) after implementation. An initial check exposed missing contextual typing for TextInput's union; explicit `hasMany={false}` resolved it. Static review assessed WCAG 1.3.1 / 3.3.2 (labels), 2.1.1 (keyboard), 2.4.7 (preserved component focus styling), and 4.1.2 (native states). No browser, keyboard session, screen reader, measured contrast/reflow, surrounding-form dirty-state observation, or production build was run. Those remain host integration checks, including focus placement after the host removes the selected field. No network, database, install, commit, or push operations were performed.
