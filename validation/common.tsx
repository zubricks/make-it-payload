'use client'

import { Button, CheckboxInput, ConfirmationModal, Drawer, Gutter, Pagination, Popup, PopupList, ReactSelect, SelectInput, SetStepNav, Table, TextareaInput, TextInput, TextField, toast, useDocumentDrawer, useField } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'
import { useState } from 'react'

// Public discovery leads mentioned in the compatibility reference must remain exported.
export type SharedSurface = [typeof ConfirmationModal, typeof Drawer, typeof Gutter, typeof Pagination, typeof Popup, typeof PopupList, typeof ReactSelect, typeof SetStepNav, typeof Table, typeof TextareaInput, typeof toast]

// Independent state: these primitives must not register document fields.
export function IndependentInspector() {
  const [name, setName] = useState('title')
  const [required, setRequired] = useState(false)
  const [kind, setKind] = useState('text')
  return <section>
    <TextInput hasMany={false} label="Name" path="schema-name" value={name} onChange={event => setName(event.target.value)} />
    <TextInput hasMany={false} label="Managed name" path="managed-name" value="managed" readOnly />
    <CheckboxInput label="Required" checked={required} onToggle={event => setRequired(event.target.checked)} />
    <SelectInput label="Type" name="schema-type" path="schema-type" value={kind} options={[{ label: 'Text', value: 'text' }, { label: 'Email', value: 'email' }]} onChange={option => {
      if (option && !Array.isArray(option) && 'value' in option) setKind(String(option.value))
    }} />
    <Button type="button" onClick={() => setName('')}>Reset</Button>
  </section>
}

// Form-bound fields belong in a real Payload document form, not in the inspector above.
export function DocumentField() {
  return <TextField field={{ name: 'title', type: 'text', label: 'Title' }} path="title" />
}

export function CustomDocumentField() {
  const { value, setValue } = useField<string>({ path: 'title' })
  return <TextInput hasMany={false} label="Title" path="title" value={value ?? ''} onChange={event => setValue(event.target.value)} />
}

// Runtime requires the host Admin providers and a real collection/document.
export function OpenDocument({ id, onSaved }: { id: string; onSaved: () => void }) {
  const [DocumentDrawer, , { openDrawer }] = useDocumentDrawer({ collectionSlug: 'posts', id })
  return <><Button type="button" onClick={openDrawer}>Edit post</Button><DocumentDrawer onSave={onSaved} /></>
}

export const customRoutes = {
  admin: formatAdminURL({ adminRoute: '/studio', path: '/collections/posts' }),
  api: formatAdminURL({ apiRoute: '/content-api', path: '/posts' }),
}
