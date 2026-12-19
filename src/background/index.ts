import { capturePage, hasOverlay, OVERLAY_ID, removeOverlay, showOverlay, styleOverlay } from '../content/page'
import {
  clearScreenshot,
  DEFAULT_MODE,
  DEFAULT_OPACITY,
  getLocalState,
  saveScreenshot,
  setStatus,
} from '../shared/storage'
import type { Command, CommandResponse, OverlayStyle, PageState } from '../shared/types'

/** Built by the `html2canvasVendor` plugin in vite.config.ts. */
const HTML2CANVAS_FILE = 'vendor/html2canvas.js'

type Tab = chrome.tabs.Tab & { id: number }

async function getActiveTab(): Promise<Tab> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab?.id === undefined) throw new Error('No active tab found')
  return tab as Tab
}

async function run<Args extends unknown[], Result>(
  tab: Tab,
  func: (...args: Args) => Result,
  ...args: Args
): Promise<Awaited<Result>> {
  const [injection] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func, args })
  return injection?.result as Awaited<Result>
}

async function capture(): Promise<void> {
  const tab = await getActiveTab()
  await setStatus({ state: 'capturing' })

  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: [HTML2CANVAS_FILE] })
  const result = await run(tab, capturePage, OVERLAY_ID)
  if (!result) throw new Error('The page did not return a screenshot')

  await saveScreenshot({ ...result, sourceUrl: tab.url ?? '', capturedAt: Date.now() })
  await setStatus({ state: 'captured' })
}

/** `quiet` skips the status updates, for the keyboard shortcut, which has no popup to show them in. */
async function applyOverlay(tab: Tab, style: OverlayStyle, { quiet = false } = {}): Promise<void> {
  const { screenshot } = await getLocalState()
  if (!screenshot) throw new Error('Capture a reference page first')

  if (!quiet) await setStatus({ state: 'applying' })
  await run(tab, showOverlay, OVERLAY_ID, screenshot.dataUrl, screenshot.width, style)
  if (!quiet) await setStatus({ state: 'applied' })
}

async function pageState(): Promise<PageState> {
  try {
    const tab = await getActiveTab()
    return { available: true, overlayVisible: Boolean(await run(tab, hasOverlay, OVERLAY_ID)) }
  } catch (error) {
    return { available: false, reason: describeError(error) }
  }
}

async function clear(): Promise<void> {
  // The active tab may be a page we cannot script (chrome://, the Web Store…); clearing must still work.
  await getActiveTab()
    .then((tab) => run(tab, removeOverlay, OVERLAY_ID))
    .catch(() => undefined)
  await clearScreenshot()
  await setStatus({ state: 'cleared' })
}

async function handle(command: Command): Promise<PageState | undefined> {
  switch (command.type) {
    case 'capture':
      await capture()
      return
    case 'overlay/show':
      await applyOverlay(await getActiveTab(), command.style)
      return
    case 'overlay/style':
      await run(await getActiveTab(), styleOverlay, OVERLAY_ID, command.style)
      return
    case 'overlay/remove':
      await run(await getActiveTab(), removeOverlay, OVERLAY_ID)
      return
    case 'page/state':
      return pageState()
    case 'clear':
      await clear()
      return
  }
}

function describeError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  if (/cannot access|cannot be scripted|chrome:\/\/|extensions gallery/i.test(message)) {
    return 'Chrome doesn’t allow extensions on this page. Open a regular website.'
  }
  if (/file:\/\//i.test(message)) {
    return 'Turn on “Allow access to file URLs” for this extension, or serve the page over http.'
  }
  return message
}

chrome.runtime.onMessage.addListener((command: Command, _sender, sendResponse: (r: CommandResponse) => void) => {
  handle(command).then(
    (page) => sendResponse({ ok: true, page }),
    async (error: unknown) => {
      const message = describeError(error)
      console.error('[Pixel Perfect Overlay]', command.type, error)
      await setStatus({ state: 'error', message })
      sendResponse({ ok: false, error: message })
    },
  )
  // Keep the message channel open for the async response.
  return true
})

/** Keyboard shortcut (manifest `commands`): show or hide the overlay on the active tab. */
chrome.commands.onCommand.addListener(async (name) => {
  if (name !== 'toggle-overlay') return
  try {
    const tab = await getActiveTab()
    if (await run(tab, removeOverlay, OVERLAY_ID)) return
    const { opacity = DEFAULT_OPACITY, mode = DEFAULT_MODE } = await getLocalState()
    await applyOverlay(tab, { opacity, mode }, { quiet: true })
  } catch (error) {
    console.error('[Pixel Perfect Overlay]', name, error)
  }
})
