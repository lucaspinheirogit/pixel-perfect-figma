import { useEffect, useState } from 'react'
import { DEFAULT_MODE, DEFAULT_OPACITY, getLocalState, getStatus, IDLE, type LocalState } from '../shared/storage'
import type { BlendMode, Screenshot, Status } from '../shared/types'

type ExtensionState = {
  loaded: boolean
  screenshot?: Screenshot
  opacity: number
  mode: BlendMode
  funMode: boolean
  status: Status
}

const INITIAL: ExtensionState = {
  loaded: false,
  opacity: DEFAULT_OPACITY,
  mode: DEFAULT_MODE,
  funMode: false,
  status: IDLE,
}

function fromLocal(local: LocalState): Partial<ExtensionState> {
  return {
    screenshot: local.screenshot,
    opacity: local.opacity ?? DEFAULT_OPACITY,
    mode: local.mode ?? DEFAULT_MODE,
    funMode: local.funMode ?? false,
  }
}

/** Mirrors the extension's storage into React state and keeps it in sync. */
export function useExtensionState(): ExtensionState {
  const [state, setState] = useState<ExtensionState>(INITIAL)

  useEffect(() => {
    let active = true

    Promise.all([getLocalState(), getStatus()]).then(([local, status]) => {
      if (active) setState({ ...INITIAL, ...fromLocal(local), loaded: true, status })
    })

    const onChanged = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      setState((prev) => {
        if (area === 'session') {
          return 'status' in changes ? { ...prev, status: (changes.status.newValue as Status) ?? IDLE } : prev
        }
        if (area !== 'local') return prev
        const patch: LocalState = {
          screenshot: prev.screenshot,
          opacity: prev.opacity,
          mode: prev.mode,
          funMode: prev.funMode,
        }
        for (const [key, change] of Object.entries(changes)) {
          ;(patch as Record<string, unknown>)[key] = change.newValue
        }
        return { ...prev, ...fromLocal(patch) }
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
