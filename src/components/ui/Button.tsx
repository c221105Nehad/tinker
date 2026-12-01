import { clsx } from 'clsx'
import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost'
}

export function Button({ variant = 'primary', className, ...rest }: Props) {
  return (
    <button
      {...rest}
      className={clsx(
        'inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition',
        'disabled:cursor-not-allowed disabled:opacity-40',
        variant === 'primary' && 'bg-ink text-paper hover:bg-ink/90',
        variant === 'ghost' && 'bg-transparent text-ink hover:bg-ink/5',
        className,
      )}
    />
  )
}