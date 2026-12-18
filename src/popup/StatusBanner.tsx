import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import { clsx } from 'clsx'
import type { Status } from '../shared/types'
import capturingImage from './assets/screenshot1.jpeg'
import capturedImage from './assets/screenshot2.jpeg'
import applyingImage from './assets/screenshot3.jpeg'
import appliedImage from './assets/screenshot4.jpeg'
import clearedImage from './assets/screenshot5.png'

type Tone = 'busy' | 'success' | 'danger'

type BannerContent = { text: string; tone: Tone; image?: string }

function contentFor(status: Status): BannerContent | null {
  switch (status.state) {
    case 'idle':
      return null
    case 'capturing':
      return { text: 'Taking screenshot…', tone: 'busy', image: capturingImage }
    case 'captured':
      return { text: 'Screenshot taken!', tone: 'success', image: capturedImage }
    case 'applying':
      return { text: 'Applying screenshot…', tone: 'busy', image: applyingImage }
    case 'applied':
      return { text: 'Screenshot applied!', tone: 'success', image: appliedImage }
    case 'cleared':
      return { text: 'Screenshot cleared', tone: 'danger', image: clearedImage }
    case 'error':
      return { text: status.message, tone: 'danger' }
  }
}

const toneClasses: Record<Tone, { box: string; icon: string }> = {
  busy: { box: 'bg-orange-100 border-orange-500 text-orange-900', icon: 'text-orange-500' },
  success: { box: 'bg-green-100 border-green-500 text-green-900', icon: 'text-green-500' },
  danger: { box: 'bg-red-100 border-red-500 text-red-900', icon: 'text-red-500' },
}

const toneIcons = { busy: InformationCircleIcon, success: CheckCircleIcon, danger: ExclamationTriangleIcon }

export function StatusBanner({ status }: { status: Status }) {
  const content = contentFor(status)
  if (!content) return null

  const Icon = toneIcons[content.tone]
  const classes = toneClasses[content.tone]

  return (
    <div
      className={clsx('my-4 rounded-lg border-t-4 p-4 shadow-md', classes.box)}
      role={content.tone === 'danger' ? 'alert' : 'status'}
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4">
        <p className="flex items-center gap-2 font-bold">
          <Icon className={clsx('h-6 w-6 shrink-0', classes.icon)} aria-hidden="true" />
          {content.text}
        </p>
        {content.image && <img alt="" className="w-96 border shadow-lg" src={content.image} />}
      </div>
    </div>
  )
}
