import { ArrowPathIcon, CameraIcon, ExclamationTriangleIcon, PhotoIcon, TrashIcon } from '@heroicons/react/20/solid'
import { useEffect, useState } from 'react'
import { IDLE, saveSettings, setStatus } from '../shared/storage'
import type { BlendMode, OverlayStyle } from '../shared/types'
import { shortUrl, timeAgo } from './format'
import { send } from './messaging'
import { StatusToast } from './StatusToast'
import { Button, Card, Logo, Segmented, Switch } from './ui'
import { usePageState } from './usePageState'
import { useExtensionState } from './useExtensionState'

/** How long success messages stay up before returning to idle. */
const TOAST_DURATION_MS = 2500
const OPACITY_PRESETS = [25, 50, 75, 100]
const MODES: { value: BlendMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'difference', label: 'Difference' },
]

export function App() {
  const { loaded, screenshot, opacity, mode, funMode, status } = useExtensionState()
  const { page, setOverlayVisible } = usePageState()
  const [now, setNow] = useState(() => Date.now())

  const busy = status.state === 'capturing' || status.state === 'applying'
  const pageBlocked = page !== null && !page.available
  const overlayVisible = page?.available === true && page.overlayVisible

  useEffect(() => {
    if (!['captured', 'applied', 'cleared'].includes(status.state)) return
    const timer = setTimeout(() => setStatus(IDLE), TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [status])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])

  async function capture() {
    const response = await send({ type: 'capture' })
    if (response.ok) setNow(Date.now())
  }

  async function toggleOverlay(show: boolean) {
    const response = await send(show ? { type: 'overlay/show', style: { opacity, mode } } : { type: 'overlay/remove' })
    if (response.ok) setOverlayVisible(show)
  }

  function updateStyle(style: Partial<OverlayStyle>) {
    const next = { opacity, mode, ...style }
    saveSettings(next)
    if (overlayVisible) send({ type: 'overlay/style', style: next })
  }

  async function deleteReference() {
    const response = await send({ type: 'clear' })
    if (response.ok) setOverlayVisible(false)
  }

  if (!loaded) return null

  return (
    <main className="flex w-[360px] flex-col gap-2.5 bg-zinc-50 p-3 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="flex items-center gap-3">
        <Logo className="size-9 shrink-0" />
        <div className="min-w-0">
          <h1 className="text-base leading-tight font-bold">Pixel Perfect Overlay</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Check your build against the design.</p>
        </div>
      </header>

      {pageBlocked && (
        <p
          role="note"
          className="flex gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:ring-amber-900"
        >
          <ExclamationTriangleIcon className="size-4 shrink-0 text-amber-500" aria-hidden="true" />
          {page.reason}
        </p>
      )}

      <Card step={1} title="Reference">
        {screenshot ? (
          <div className="flex gap-3">
            <img
              src={screenshot.dataUrl}
              alt="Captured reference page"
              className="h-24 w-24 shrink-0 rounded-md object-cover object-top ring-1 ring-zinc-200 dark:ring-zinc-700"
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-sm font-medium" title={screenshot.sourceUrl}>
                {shortUrl(screenshot.sourceUrl) || 'Captured page'}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {screenshot.width} × {screenshot.height}px · {timeAgo(screenshot.capturedAt, now)}
              </p>
              <div className="mt-auto flex gap-1">
                <Button onClick={capture} disabled={busy || pageBlocked} className="px-2.5 py-1.5 text-xs">
                  <ArrowPathIcon className="size-4" aria-hidden="true" />
                  Recapture this page
                </Button>
                <Button
                  variant="danger"
                  onClick={deleteReference}
                  disabled={busy}
                  className="px-2 py-1.5"
                  aria-label="Delete reference"
                  title="Delete reference"
                >
                  <TrashIcon className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2.5 rounded-lg border border-dashed border-zinc-300 px-4 py-4 text-center dark:border-zinc-700">
            <PhotoIcon className="size-6 text-zinc-400" aria-hidden="true" />
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Open the design page in this tab and capture it. The whole page is saved, not just what’s on screen.
            </p>
            <Button variant="primary" onClick={capture} disabled={busy || pageBlocked}>
              <CameraIcon className="size-4" aria-hidden="true" />
              Capture this page
            </Button>
          </div>
        )}
      </Card>

      <Card step={2} title="Compare" disabled={!screenshot}>
        <div className="flex flex-col gap-3.5">
          <Switch
            label="Show overlay on this page"
            checked={overlayVisible}
            onChange={toggleOverlay}
            disabled={!screenshot || busy || pageBlocked}
          />

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="opacity" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Opacity <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">{opacity}%</span>
              </label>
              <div className="flex gap-0.5" role="group" aria-label="Opacity presets">
                {OPACITY_PRESETS.map((preset) => (
                  <Button
                    key={preset}
                    variant="ghost"
                    disabled={!screenshot}
                    onClick={() => updateStyle({ opacity: preset })}
                    aria-pressed={opacity === preset}
                    className="px-1.5 py-0.5 text-[11px] font-medium aria-pressed:bg-indigo-50 aria-pressed:text-indigo-700 dark:aria-pressed:bg-indigo-950 dark:aria-pressed:text-indigo-300"
                  >
                    {preset}
                  </Button>
                ))}
              </div>
            </div>
            <input
              id="opacity"
              type="range"
              min={0}
              max={100}
              step={5}
              value={opacity}
              disabled={!screenshot}
              onChange={(event) => updateStyle({ opacity: Number(event.target.value) })}
              className="w-full cursor-pointer accent-indigo-600 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Blend mode</p>
              <div className="w-48">
                <Segmented
                  label="Blend mode"
                  value={mode}
                  options={MODES}
                  onChange={(value) => updateStyle({ mode: value })}
                  disabled={!screenshot}
                />
              </div>
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
              {mode === 'difference'
                ? 'Matching pixels turn black; anything that differs lights up. Works best at 100%.'
                : 'The overlay ignores clicks, so you can keep using the page.'}
            </p>
          </div>
        </div>
      </Card>

      <div className="pointer-events-none fixed inset-x-3 bottom-3 z-10">
        <StatusToast status={status} funMode={funMode} />
      </div>

      <footer className="flex items-center justify-between px-1">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Toggle: <kbd className="font-sans font-semibold">Alt+Shift+O</kbd>
        </p>
        <div className="w-24">
          <Switch small label="Fun mode" checked={funMode} onChange={(value) => saveSettings({ funMode: value })} />
        </div>
      </footer>
    </main>
  )
}
