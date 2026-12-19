import { CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/20/solid'
import { twMerge } from 'tailwind-merge'
import type { Status } from '../shared/types'
import capturingImage from './assets/screenshot1.jpeg'
import capturedImage from './assets/screenshot2.jpeg'
import applyingImage from './assets/screenshot3.jpeg'
import appliedImage from './assets/screenshot4.jpeg'
import clearedImage from './assets/screenshot5.png'

type Tone = 'busy' | 'success' | 'danger'
type Content = { text: string; tone: Tone; meme?: string }

function contentFor(status: Status): Content | null {
  switch (status.state) {
    case 'idle':
      return null
    case 'capturing':
      return { text: 'Capturing the whole page…', tone: 'busy', meme: capturingImage }
    case 'captured':
      return { text: 'Reference captured', tone: 'success', meme: capturedImage }
    case 'applying':
      return { text: 'Applying overlay…', tone: 'busy', meme: applyingImage }
    case 'applied':
      return { text: 'Overlay applied', tone: 'success', meme: appliedImage }
    case 'cleared':
      return { text: 'Reference deleted', tone: 'success', meme: clearedImage }
    case 'error':
      return { text: status.message, tone: 'danger' }
  }
}

const tones: Record<Tone, string> = {
  busy: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900',
  success: 'bg-emerald-600 text-white',
  danger: 'bg-red-600 text-white',
}

/** One-line status at the bottom of the popup. With fun mode on, success and busy states also show a meme. */
export function StatusToast({ status, funMode }: { status: Status; funMode: boolean }) {
  const content = contentFor(status)
  if (!content) return null

  return (
    <div
      role={content.tone === 'danger' ? 'alert' : 'status'}
      className={twMerge('overflow-hidden rounded-lg text-sm shadow-lg', tones[content.tone])}
    >
      {funMode && content.meme && <img src={content.meme} alt="" className="h-32 w-full object-cover" />}
      <p className="flex items-center gap-2 px-3 py-2 font-medium">
        {content.tone === 'busy' && (
          <span
            aria-hidden="true"
            className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {content.tone === 'success' && <CheckCircleIcon className="size-4 shrink-0" aria-hidden="true" />}
        {content.tone === 'danger' && <ExclamationTriangleIcon className="size-4 shrink-0" aria-hidden="true" />}
        {content.text}
      </p>
    </div>
  )
}
