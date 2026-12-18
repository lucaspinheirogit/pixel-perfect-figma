import { CameraIcon, EyeSlashIcon, PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useEffect } from 'react'
import { IDLE, saveOpacity, setStatus } from '../shared/storage'
import type { Command, CommandResponse } from '../shared/types'
import { Button } from './Button'
import { StatusBanner } from './StatusBanner'
import { useExtensionState } from './useExtensionState'

/** How long success/cleared banners stay up before returning to idle. */
const BANNER_DURATION_MS = 3000

function send(command: Command): Promise<CommandResponse> {
  return chrome.runtime.sendMessage<Command, CommandResponse>(command)
}

export function App() {
  const { loaded, screenshot, opacity, status } = useExtensionState()
  const busy = status.state === 'capturing' || status.state === 'applying'

  useEffect(() => {
    if (!['captured', 'applied', 'cleared'].includes(status.state)) return
    const timer = setTimeout(() => setStatus(IDLE), BANNER_DURATION_MS)
    return () => clearTimeout(timer)
  }, [status])

  function changeOpacity(value: number) {
    saveOpacity(value)
    send({ type: 'overlay/opacity', opacity: value })
  }

  if (!loaded) return null

  return (
    <main className="w-[400px] p-4">
      <h1 className="mb-4 text-center text-5xl font-extrabold">
        📸 <span className="bg-gradient-to-r from-blue-700 to-red-700 bg-clip-text text-transparent">Pic &amp; Go</span>
      </h1>

      <p className="text-center text-sm text-gray-600">
        Capture the design page, open the page you are building, then apply the screenshot on top of it.
      </p>

      <div className="my-6 flex items-center justify-center gap-2">
        <Button variant="purple" onClick={() => send({ type: 'capture' })} disabled={busy}>
          Take screenshot <CameraIcon className="h-6 w-6" aria-hidden="true" />
        </Button>
        <Button variant="green" onClick={() => send({ type: 'overlay/show', opacity })} disabled={!screenshot || busy}>
          Apply screenshot <PhotoIcon className="h-6 w-6" aria-hidden="true" />
        </Button>
      </div>

      <StatusBanner status={status} />

      {screenshot && (
        <>
          <div className="my-4">
            <label htmlFor="opacity-slider" className="block text-sm font-medium text-gray-900">
              Opacity: {opacity}%
            </label>
            <input
              id="opacity-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={opacity}
              onChange={(event) => changeOpacity(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200"
            />
          </div>

          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm text-gray-700">Preview</p>
            <div className="flex gap-1">
              <Button
                variant="gray"
                className="px-2 py-1 text-xs"
                onClick={() => send({ type: 'overlay/remove' })}
                disabled={busy}
                title="Remove the overlay from the current page"
              >
                Hide overlay <EyeSlashIcon className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="gray"
                className="px-2 py-1 text-xs"
                onClick={() => send({ type: 'clear' })}
                disabled={busy}
                title="Delete the stored screenshot"
              >
                Clear <XMarkIcon className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
          <img alt="Screenshot preview" className="w-96 border shadow-lg" src={screenshot.dataUrl} />
          {screenshot.sourceUrl && (
            <p className="mt-1 truncate text-xs text-gray-500" title={screenshot.sourceUrl}>
              From {screenshot.sourceUrl}
            </p>
          )}
        </>
      )}
    </main>
  )
}
