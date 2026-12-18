import { useEffect, useState } from 'react'
import { DEFAULT_OPACITY, getLocalState, getStatus, IDLE, type LocalState } from '../shared/storage'
import type { Screenshot, Status } from '../shared/types'

type ExtensionState = {
  loaded: boolean
  screenshot?: Screenshot
  opacity: number
  status: Status
}

/** Mirrors the extension's storage into React state and keeps it in sync. */
export function useExtensionState(): ExtensionState {
  const [state, setState] = useState<ExtensionState>({ loaded: false, opacity: DEFAULT_OPACITY, status: IDLE })

  useEffect(() => {
    let active = true

    Promise.all([getLocalState(), getStatus()]).then(([local, status]) => {
      if (!active) return
      setState({ loaded: true, screenshot: local.screenshot, opacity: local.opacity ?? DEFAULT_OPACITY, status })
    })

    const onChanged = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      setState((prev) => {
        const next = { ...prev }
        if (area === 'local') {
          if ('screenshot' in changes) next.screenshot = changes.screenshot.newValue as LocalState['screenshot']
          if ('opacity' in changes) next.opacity = (changes.opacity.newValue as number | undefined) ?? DEFAULT_OPACITY
        }
        if (area === 'session' && 'status' in changes) next.status = (changes.status.newValue as Status) ?? IDLE
        return next
      })
    }

    chrome.storage.onChanged.addListener(onChanged)
    return () => {
      active = false
      chrome.storage.onChanged.removeListener(onChanged)
    }
  }, [])

  return state
}
