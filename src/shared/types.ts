/** A full-page capture of the reference ("design") page. */
export type Screenshot = {
  /** PNG data URL produced by html2canvas. */
  dataUrl: string
  /** Page size in CSS pixels at capture time. The overlay is drawn at this size. */
  width: number
  height: number
  /** URL of the page that was captured, shown in the popup. */
  sourceUrl: string
  capturedAt: number
}

/** What the extension is doing right now. Lives in `chrome.storage.session`. */
export type Status =
  | { state: 'idle' }
  | { state: 'capturing' }
  | { state: 'captured' }
  | { state: 'applying' }
  | { state: 'applied' }
  | { state: 'cleared' }
  | { state: 'error'; message: string }

/** Messages the popup sends to the background service worker. */
export type Command =
  | { type: 'capture' }
  | { type: 'overlay/show'; opacity: number }
  | { type: 'overlay/opacity'; opacity: number }
  | { type: 'overlay/remove' }
  | { type: 'clear' }

export type CommandResponse = { ok: true } | { ok: false; error: string }
