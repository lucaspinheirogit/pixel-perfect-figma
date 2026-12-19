import type { BlendMode, Screenshot, Status } from './types'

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
  mode?: BlendMode
  /** Show the meme pictures in status messages. Off by default. */
  funMode?: boolean
}

export type SessionState = {
  status?: Status
}

export const DEFAULT_OPACITY = 50
export const DEFAULT_MODE: BlendMode = 'normal'
export const IDLE: Status = { state: 'idle' }

const LOCAL_KEYS = ['screenshot', 'opacity', 'mode', 'funMode'] as const

export async function getLocalState(): Promise<LocalState> {
  return (await chrome.storage.local.get([...LOCAL_KEYS])) as LocalState
}

export async function getStatus(): Promise<Status> {
  const { status } = (await chrome.storage.session.get('status')) as SessionState
  return status ?? IDLE
}

export function setStatus(status: Status): Promise<void> {
  return chrome.storage.session.set({ status } satisfies SessionState)
}

export function saveScreenshot(screenshot: Screenshot): Promise<void> {
  return chrome.storage.local.set({ screenshot } satisfies LocalState)
}

export function saveSettings(settings: Pick<LocalState, 'opacity' | 'mode' | 'funMode'>): Promise<void> {
  return chrome.storage.local.set(settings)
}

/** Deletes the screenshot but keeps the user's settings. */
export async function clearScreenshot(): Promise<void> {
  await chrome.storage.local.remove('screenshot')
}
