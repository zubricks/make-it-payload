'use client'

import { Button, CheckboxInput, SelectInput, TextInput } from '@payloadcms/ui'
import { useId } from 'react'

export type SchemaField = {
  name: string
  type: 'text' | 'email'
  required: boolean
  managed?: boolean
}

export type InspectorProps = {
  value: SchemaField
  onChange: (value: SchemaField) => void
  onRemove: () => void
}

const fieldTypes = [
  { label: 'Text', value: 'text' },
  { label: 'Email', value: 'email' },
]

export function Inspector({ value, onChange, onRemove }: InspectorProps) {
  const inspectorID = useId()
  const namePath = `${inspectorID}-name`
  const typePath = `${inspectorID}-type`

  return (
    <section
      aria-labelledby={`${inspectorID}-heading`}
      onChange={event => event.stopPropagation()}
      onKeyDown={event => {
        // Keep Enter in these local inputs from submitting the host document.
        // Select handles option selection before this bubbling handler runs.
        if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
          event.preventDefault()
          event.stopPropagation()
        }
      }}
      style={{ display: 'grid', gap: 'var(--spacer-4)', minWidth: 0 }}
    >
      <h2 id={`${inspectorID}-heading`} style={{ margin: 0 }}>Field settings</h2>
      <TextInput
        hasMany={false}
        description={value.managed ? 'This name is managed and cannot be changed.' : undefined}
        htmlAttributes={{ readOnly: Boolean(value.managed) }}
        label="Name"
        onChange={event => {
          if (!value.managed) {
            onChange({ ...value, name: event.target.value })
          }
        }}
        path={namePath}
        value={value.name}
      />
      <SelectInput
        hasMany={false}
        isClearable={false}
        isSortable={false}
        label="Type"
        name={typePath}
        onChange={option => {
          if (!Array.isArray(option) && (option?.value === 'text' || option?.value === 'email')) {
            onChange({ ...value, type: option.value })
          }
        }}
        options={fieldTypes}
        path={typePath}
        value={value.type}
      />
      <CheckboxInput
        checked={value.required}
        id={`${inspectorID}-required`}
        label="Required"
        onToggle={event => onChange({ ...value, required: event.target.checked })}
      />
      <div style={{ justifySelf: 'start' }}>
        <Button buttonStyle="destructive" margin={false} onClick={onRemove} type="button">
          Remove field
        </Button>
      </div>
    </section>
  )
}
