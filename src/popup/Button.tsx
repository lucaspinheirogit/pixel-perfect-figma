import type { ButtonHTMLAttributes } from 'react'
import { twMerge } from 'tailwind-merge'

const variants = {
  purple: 'border-purple-500 text-purple-700 enabled:hover:bg-purple-500',
  green: 'border-green-500 text-green-700 enabled:hover:bg-green-500',
  gray: 'border-gray-400 text-gray-700 enabled:hover:bg-gray-500',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant: keyof typeof variants }

export function Button({ variant, className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={twMerge(
        'flex items-center gap-2 whitespace-nowrap rounded-md border bg-transparent px-3 py-2 font-semibold enabled:cursor-pointer enabled:hover:border-transparent enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-25',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}
