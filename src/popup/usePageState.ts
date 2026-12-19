import { useCallback, useEffect, useState } from 'react'
import type { PageState } from '../shared/types'
import { send } from './messaging'

/** Asks the background worker whether the active tab can be scripted and whether the overlay is on it. */
export function usePageState() {
  const [page, setPage] = useState<PageState | null>(null)

  const refresh = useCallback(async () => {
    const response = await send({ type: 'page/state' })
    if (response.ok && response.page) setPage(response.page)
  }, [])

  useEffect(() => {
    // Async on purpose: the state is set once the background worker answers.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh()
  }, [refresh])

  const setOverlayVisible = useCallback((overlayVisible: boolean) => {
    setPage((prev) => (prev?.available ? { ...prev, overlayVisible } : prev))
  }, [])

  return { page, refresh, setOverlayVisible }
}
