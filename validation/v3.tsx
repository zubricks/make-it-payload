'use client'

import { Banner, Button, SearchFilter, useTheme } from '@payloadcms/ui'
import type { ComponentProps } from 'react'

export function Feedback() {
  const { theme, setTheme, autoMode } = useTheme()
  return <><Banner type="info">Saved</Banner><Banner type="error">Try again</Banner><Button type="button" buttonStyle="error" size="small" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{autoMode ? 'Automatic theme' : 'Change theme'}</Button></>
}

export function Search(props: ComponentProps<typeof SearchFilter>) { return <SearchFilter {...props} /> }

// These must be rejected in this v3 release; otherwise the check fails as an unused expectation.
// @ts-expect-error standalone v4 tabs are not a public v3 export
import { Tabs } from '@payloadcms/ui'
// @ts-expect-error v4 SearchInput is not a public v3 export
import { SearchInput } from '@payloadcms/ui'
// @ts-expect-error v4 destructive variant is unavailable
const wrongButton = <Button buttonStyle="destructive">Remove</Button>
// @ts-expect-error v4 loading prop is unavailable
const wrongLoading = <Button loading>Save</Button>
// @ts-expect-error v4 Banner variant is unavailable
const wrongBanner = <Banner type="danger">Failed</Banner>
type Theme = ReturnType<typeof useTheme>
// @ts-expect-error enhanced contrast context is unavailable in v3
type UnsupportedContrast = Theme['highContrastMode']
