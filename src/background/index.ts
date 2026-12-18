import { capturePage, OVERLAY_ID, removeOverlay, setOverlayOpacity, showOverlay } from '../content/page'
import { clearAll, getLocalState, saveScreenshot, setStatus } from '../shared/storage'
import type { Command, CommandResponse } from '../shared/types'

/** Built by the `html2canvasVendor` plugin in vite.config.ts. */
const HTML2CANVAS_FILE = 'vendor/html2canvas.js'

async function getActiveTab(): Promise<chrome.tabs.Tab & { id: number }> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab?.id === undefined) throw new Error('No active tab found')
  return tab as chrome.tabs.Tab & { id: number }
}

async function capture(): Promise<void> {
  const tab = await getActiveTab()
  await setStatus({ state: 'capturing' })

  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: [HTML2CANVAS_FILE] })
  const [injection] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: capturePage,
    args: [OVERLAY_ID],
  })
  if (!injection?.result) throw new Error('The page did not return a screenshot')

  await saveScreenshot({ ...injection.result, sourceUrl: tab.url ?? '', capturedAt: Date.now() })
  await setStatus({ state: 'captured' })
}

async function applyOverlay(opacity: number): Promise<void> {
  const tab = await getActiveTab()
  const { screenshot } = await getLocalState()
  if (!screenshot) throw new Error('Take a screenshot first')

  await setStatus({ state: 'applying' })
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: showOverlay,
    args: [OVERLAY_ID, screenshot.dataUrl, screenshot.width, opacity],
  })
  await setStatus({ state: 'applied' })
}

async function changeOpacity(opacity: number): Promise<void> {
  const tab = await getActiveTab()
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: setOverlayOpacity,
    args: [OVERLAY_ID, opacity],
  })
}

async function removeFromActiveTab(): Promise<void> {
  const tab = await getActiveTab()
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: removeOverlay, args: [OVERLAY_ID] })
}

async function clear(): Promise<void> {
  // The active tab may be a page we cannot script (chrome://, the Web Store…); clearing must still work.
  await removeFromActiveTab().catch(() => undefined)
  await clearAll()
  await setStatus({ state: 'cleared' })
}

async function handle(command: Command): Promise<void> {
  switch (command.type) {
    case 'capture':
      return capture()
    case 'overlay/show':
      return applyOverlay(command.opacity)
    case 'overlay/opacity':
      return changeOpacity(command.opacity)
    case 'overlay/remove':
      return removeFromActiveTab()
    case 'clear':
      return clear()
  }
}

function describeError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  if (/cannot access|cannot be scripted|chrome:\/\/|extensions gallery/i.test(message)) {
    return 'Chrome does not allow extensions on this page. Try a regular website.'
  }
  if (/file:\/\//i.test(message)) {
    return 'Enable "Allow access to file URLs" for Pic & Go, or serve the page over http.'
  }
  return message
}

chrome.runtime.onMessage.addListener((command: Command, _sender, sendResponse: (r: CommandResponse) => void) => {
  handle(command).then(
    () => sendResponse({ ok: true }),
    async (error: unknown) => {
      const message = describeError(error)
      console.error('[Pic & Go]', command.type, error)
      await setStatus({ state: 'error', message })
      sendResponse({ ok: false, error: message })
    },
  )
  // Keep the message channel open for the async response.
  return true
})
