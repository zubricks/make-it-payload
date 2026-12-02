const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const ts = require('./project/node_modules/typescript')
const source = fs.readFileSync('./project/src/Inspector.tsx', 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText
let nextID = 0
class Input {}
const moduleStub = { exports: {} }
vm.runInNewContext(compiled, {
  module: moduleStub, exports: moduleStub.exports, HTMLInputElement: Input,
  require(name) {
    if (name === 'react') return { useId: () => `inspector-${++nextID}` }
    if (name === '@payloadcms/ui') return { Button: 'Button', TextInput: 'TextInput', SelectInput: 'SelectInput', CheckboxInput: 'CheckboxInput' }
    if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) }
    throw Error(name)
  },
})
const { Inspector } = moduleStub.exports
const value = { name: 'title', type: 'text', required: false, managed: false }
const updates = []
let removed = 0
const tree = Inspector({ value, onChange: value => updates.push(value), onRemove: () => removed++ })
const [heading, name, type, checkbox, actions] = tree.props.children
name.props.onChange({ target: { value: 'subject' } })
assert.equal(updates.at(-1).name, 'subject')
assert.equal(value.name, 'title')
type.props.onChange({ value: 'email' })
assert.equal(updates.at(-1).type, 'email')
const count = updates.length
type.props.onChange(null)
type.props.onChange({ value: 'number' })
assert.equal(updates.length, count)
checkbox.props.onToggle({ target: { checked: true } })
assert.equal(updates.at(-1).required, true)
assert.equal(updates.at(-1).name, value.name)
const button = actions.props.children
assert.equal(button.props.type, 'button')
assert.equal(actions.props.style.justifySelf, 'start')
button.props.onClick()
assert.equal(removed, 1)
const managed = Inspector({ value: { ...value, managed: true }, onChange: () => assert.fail('Managed name changed'), onRemove() {} })
const managedName = managed.props.children[1]
assert.equal(managedName.props.htmlAttributes.readOnly, true)
managedName.props.onChange({ target: { value: 'changed' } })
assert.notEqual(name.props.path, managedName.props.path)
let prevented = false
let stopped = false
tree.props.onKeyDown({ key: 'Enter', target: new Input(), preventDefault() { prevented = true }, stopPropagation() { stopped = true } })
assert.ok(prevented && stopped)
assert.equal(tree.props['aria-labelledby'], heading.props.id)
console.log('Passed callback, managed-name guard, unique path, action and Enter-isolation checks (stubbed elements; not DOM/browser evidence).')
