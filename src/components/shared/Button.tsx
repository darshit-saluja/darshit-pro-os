import { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger'
  children: ReactNode
}

export default function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
  const base = 'px-4 py-2 rounded-btn text-sm font-medium transition-all active:scale-95 disabled:opacity-50'
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent/90',
    ghost: 'bg-black/[0.06] text-text-primary hover:bg-black/[0.10]',
    danger: 'bg-red-500 text-white hover:bg-red-600',
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
