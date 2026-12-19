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

/**
 * How the overlay is blended with the page.
 * - `normal`: semi-transparent image on top.
 * - `difference`: CSS `mix-blend-mode: difference`; pixels that match turn black, mismatches stand out.
 */
export type BlendMode = 'normal' | 'difference'

export type OverlayStyle = { opacity: number; mode: BlendMode }

/** What the extension is doing right now. Lives in `chrome.storage.session`. */
export type Status =
  | { state: 'idle' }
  | { state: 'capturing' }
  | { state: 'captured' }
  | { state: 'applying' }
  | { state: 'applied' }
  | { state: 'cleared' }
  | { state: 'error'; message: string }

/** Whether the active tab can be scripted, and whether our overlay is on it. */
export type PageState = { available: true; overlayVisible: boolean } | { available: false; reason: string }

/** Messages the popup sends to the background service worker. */
export type Command =
  | { type: 'capture' }
  | { type: 'overlay/show'; style: OverlayStyle }
  | { type: 'overlay/style'; style: OverlayStyle }
  | { type: 'overlay/remove' }
  | { type: 'page/state' }
  | { type: 'clear' }

export type CommandResponse = { ok: true; page?: PageState } | { ok: false; error: string }
