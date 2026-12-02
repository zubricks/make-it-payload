'use client'

import { Banner, Button, SearchInput, Tabs, useTheme } from '@payloadcms/ui'
import { useState } from 'react'

export function Feedback() {
  const { highContrastMode, setHighContrastMode } = useTheme()
  return <><Banner type="brand">Saved</Banner><Banner type="danger">Try again</Banner><Button type="button" buttonStyle="destructive" size="medium" loading={false} onClick={() => setHighContrastMode(!highContrastMode)}>Change contrast</Button></>
}

export function Discovery() {
  const [query, setQuery] = useState('')
  const [view, setView] = useState('list')
  return <><SearchInput value={query} onChange={setQuery} aria-label="Search posts" /><Tabs value={view} onChange={setView} tabs={[{ value: 'list', label: 'List' }, { value: 'board', label: 'Board' }]} /></>
}

// Prevent silently accepting v3 variant/size names in v4 examples.
// @ts-expect-error v3 error variant is unavailable
const wrongButton = <Button buttonStyle="error">Remove</Button>
// @ts-expect-error v3 small size is unavailable
const wrongSize = <Button size="small">Save</Button>
// @ts-expect-error v3 Banner variant is unavailable
const wrongBanner = <Banner type="error">Failed</Banner>
