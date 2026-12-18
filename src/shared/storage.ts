import type { Screenshot, Status } from './types'

/**
 * Persistent data (survives browser restarts) lives in `chrome.storage.local`.
 * The current status is transient and lives in `chrome.storage.session`.
 * Both the popup and the background worker read and write these keys, and the
 * popup re-renders from `chrome.storage.onChanged`, so storage is the single
 * source of truth.
 */
export type LocalState = {
  screenshot?: Screenshot
  opacity?: number
}

export type SessionState = {
  status?: Status
}

export const DEFAULT_OPACITY = 50
export const IDLE: Status = { state: 'idle' }

export async function getLocalState(): Promise<LocalState> {
  return (await chrome.storage.local.get(['screenshot', 'opacity'])) as LocalState
}

export async function getStatus(): Promise<Status> {
  const { status } = (await chrome.storage.session.get('status')) as SessionState
  return status ?? IDLE
}

export function setStatus(status: Status): Promise<void> {
  return chrome.storage.session.set({ status } satisfies SessionState)
}

export function saveScreenshot(screenshot: Screenshot): Promise<void> {
  return chrome.storage.local.set({ screenshot, opacity: DEFAULT_OPACITY } satisfies LocalState)
}

export function saveOpacity(opacity: number): Promise<void> {
  return chrome.storage.local.set({ opacity } satisfies LocalState)
}

export async function clearAll(): Promise<void> {
  await chrome.storage.local.remove(['screenshot', 'opacity'])
}
