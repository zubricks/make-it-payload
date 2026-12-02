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

const typeOptions = [
  { label: 'Text', value: 'text' },
  { label: 'Email', value: 'email' },
]

export function Inspector({ value, onChange, onRemove }: InspectorProps) {
  const id = useId()
  const namePath = `schema-inspector-${id}-name`
  const typePath = `schema-inspector-${id}-type`

  return (
    <section
      aria-labelledby={`${id}-heading`}
      onKeyDown={(event) => {
        // Keep Enter in these local controls out of the document form.
        if (event.key === 'Enter') {
          event.stopPropagation()
          if (event.target instanceof HTMLInputElement && event.target.type === 'text') {
            event.preventDefault()
          }
        }
      }}
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacer-3)' }}
    >
      <h2 id={`${id}-heading`}>Field settings</h2>
      <TextInput
        hasMany={false}
        className={value.managed ? 'read-only' : undefined}
        description={value.managed ? 'This name is managed and cannot be changed.' : undefined}
        htmlAttributes={{ readOnly: Boolean(value.managed) }}
        id={`${id}-name`}
        label="Name"
        onChange={(event) => {
          if (!value.managed) {
            onChange({ ...value, name: event.target.value })
          }
        }}
        path={namePath}
        value={value.name}
      />
      <SelectInput
        isClearable={false}
        isSortable={false}
        label="Type"
        name={typePath}
        onChange={(option) => {
          if (option && !Array.isArray(option) && (option.value === 'text' || option.value === 'email')) {
            onChange({ ...value, type: option.value })
          }
        }}
        options={typeOptions}
        path={typePath}
        value={value.type}
      />
      <CheckboxInput
        checked={value.required}
        id={`${id}-required`}
        label="Required"
        onToggle={(event) => onChange({ ...value, required: event.target.checked })}
      />
      <div style={{ alignSelf: 'flex-start' }}>
        <Button buttonStyle="destructive" margin={false} onClick={onRemove} type="button">
          Remove
        </Button>
      </div>
    </section>
  )
}
