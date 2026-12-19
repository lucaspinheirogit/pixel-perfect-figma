/**
 * Functions injected into the inspected page with `chrome.scripting.executeScript({ func })`.
 *
 * Chrome serialises each function to a string and runs it in the page's isolated
 * world, so they MUST be self-contained: no imports, no closures over module
 * variables, and only JSON-serialisable arguments and return values.
 */
import type { OverlayStyle } from '../shared/types'

export const OVERLAY_ID = 'pixel-perfect-overlay'

type Html2Canvas = (element: HTMLElement, options?: Record<string, unknown>) => Promise<HTMLCanvasElement>

export type PageCapture = { dataUrl: string; width: number; height: number }

/** Renders the whole document (not just the viewport) to a PNG data URL. Needs vendor/html2canvas.js injected first. */
export async function capturePage(overlayId: string): Promise<PageCapture> {
  const global = globalThis as unknown as { html2canvas?: Html2Canvas | { default: Html2Canvas } }
  const html2canvas = typeof global.html2canvas === 'function' ? global.html2canvas : global.html2canvas?.default
  if (!html2canvas) throw new Error('html2canvas failed to load in this page')

  const root = document.documentElement
  const width = Math.max(root.scrollWidth, document.body.scrollWidth)
  const height = Math.max(root.scrollHeight, document.body.scrollHeight)

  const canvas = await html2canvas(root, {
    // Never capture our own overlay if it is currently shown on this page.
    ignoreElements: (element: Element) => element.id === overlayId,
    // Capture from the top-left of the document, whatever the scroll position.
    x: 0,
    y: 0,
    scrollX: 0,
    scrollY: 0,
    width,
    height,
    windowWidth: root.clientWidth,
    windowHeight: window.innerHeight,
    useCORS: true,
    logging: false,
  })

  return { dataUrl: canvas.toDataURL('image/png'), width, height }
}

/** Shows (or updates) the screenshot as a click-through overlay anchored to the top-left of the document. */
export function showOverlay(overlayId: string, dataUrl: string, width: number, style: OverlayStyle): void {
  let img = document.getElementById(overlayId) as HTMLImageElement | null

  if (!img) {
    img = document.createElement('img')
    img.id = overlayId
    img.alt = ''
    img.setAttribute('aria-hidden', 'true')
    // Appended to <html> rather than <body> so a positioned or margined body cannot shift it.
    document.documentElement.appendChild(img)
  }

  if (img.src !== dataUrl) img.src = dataUrl
  img.style.cssText = [
    'position: absolute',
    'top: 0',
    'left: 0',
    `width: ${width}px`,
    'max-width: none',
    'height: auto',
    'margin: 0',
    'padding: 0',
    'border: 0',
    'pointer-events: none',
    'z-index: 2147483647',
    `opacity: ${style.opacity / 100}`,
    `mix-blend-mode: ${style.mode === 'difference' ? 'difference' : 'normal'}`,
  ].join(';')
}

/** Updates the overlay's opacity and blend mode. Returns false when there is no overlay on this page. */
export function styleOverlay(overlayId: string, style: OverlayStyle): boolean {
  const img = document.getElementById(overlayId)
  if (!img) return false
  img.style.opacity = String(style.opacity / 100)
  img.style.mixBlendMode = style.mode === 'difference' ? 'difference' : 'normal'
  return true
}

export function removeOverlay(overlayId: string): boolean {
  const img = document.getElementById(overlayId)
  img?.remove()
  return Boolean(img)
}

export function hasOverlay(overlayId: string): boolean {
  return document.getElementById(overlayId) !== null
}
