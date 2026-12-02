'use client'

import { TextField } from '@payloadcms/ui'
import { useState } from 'react'
import './style.scss'

export function Inspector() {
  const [name, setName] = useState('_managed')
  return <section className="inspector">
    <h2>Field settings</h2>
    <TextField field={{ name: 'schemaName', type: 'text', label: 'Name' }} path="schemaName" />
    <label htmlFor="managed-name">Managed name</label>
    <input id="managed-name" value={name} onChange={event => setName(event.target.value)} aria-readonly="true" />
    <button type="button" className="remove" onClick={() => setName('')}>Remove field</button>
  </section>
}
