import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'

const buttonVariants = {
  primary:
    'bg-indigo-600 text-white shadow-sm enabled:hover:bg-indigo-500 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:enabled:hover:bg-indigo-400',
  secondary:
    'bg-white text-zinc-800 shadow-sm ring-1 ring-inset ring-zinc-300 enabled:hover:bg-zinc-50 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:enabled:hover:bg-zinc-700',
  ghost:
    'text-zinc-600 enabled:hover:bg-zinc-100 enabled:hover:text-zinc-900 dark:text-zinc-400 dark:enabled:hover:bg-zinc-800 dark:enabled:hover:text-zinc-100',
  danger:
    'text-zinc-500 enabled:hover:bg-red-50 enabled:hover:text-red-600 dark:text-zinc-400 dark:enabled:hover:bg-red-950 dark:enabled:hover:text-red-400',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof buttonVariants }

export function Button({ variant = 'secondary', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={twMerge(
        'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-40',
        buttonVariants[variant],
        className,
      )}
      {...props}
    />
  )
}

export function Card({
  step,
  title,
  children,
  disabled,
}: {
  step: number
  title: string
  children: ReactNode
  disabled?: boolean
}) {
  return (
    <section
      aria-disabled={disabled || undefined}
      className={twMerge(
        'rounded-xl bg-white p-3.5 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800',
        disabled && 'opacity-50',
      )}
    >
      <h2 className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
        <span className="grid size-5 place-items-center rounded-full bg-indigo-100 text-[11px] text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

type SwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
  small?: boolean
}

export function Switch({ checked, onChange, label, disabled, small }: SwitchProps) {
  return (
    <label
      className={twMerge(
        'flex items-center justify-between gap-3',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        small ? 'text-xs text-zinc-500 dark:text-zinc-400' : 'text-sm font-medium text-zinc-900 dark:text-zinc-100',
      )}
    >
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={twMerge(
          'relative inline-flex shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-40',
          small ? 'h-4 w-7' : 'h-6 w-11',
          checked ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-zinc-300 dark:bg-zinc-700',
        )}
      >
        <span
          aria-hidden="true"
          className={twMerge(
            'absolute top-0.5 left-0.5 rounded-full bg-white shadow transition-transform',
            small ? 'size-3' : 'size-5',
            checked && (small ? 'translate-x-3' : 'translate-x-5'),
          )}
        />
      </button>
    </label>
  )
}

type SegmentedProps<T extends string> = {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  disabled?: boolean
}

export function Segmented<T extends string>({ label, value, options, onChange, disabled }: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-flow-col gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={twMerge(
            'rounded-md px-2 py-1 text-xs font-medium text-zinc-600 transition-colors enabled:cursor-pointer enabled:hover:text-zinc-900 disabled:cursor-not-allowed dark:text-zinc-400 dark:enabled:hover:text-zinc-100',
            value === option.value && 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-white',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/** The extension's mark: a reference layer offset under an outlined build layer. Same drawing as public/icon.svg. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#9333ea" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="28" fill="url(#logo-bg)" />
      <rect x="24" y="24" width="58" height="58" rx="10" fill="#fff" fillOpacity="0.4" />
      <rect x="46" y="46" width="58" height="58" rx="10" fill="none" stroke="#fff" strokeWidth="9" />
    </svg>
  )
}
