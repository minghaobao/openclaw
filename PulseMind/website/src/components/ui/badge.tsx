interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'primary' | 'blue'
}

const variantStyles = {
  default: 'border-border bg-surface text-text-secondary',
  primary: 'border-primary/30 bg-primary/10 text-primary',
  blue: 'border-accent-blue/30 bg-accent-blue/10 text-accent-blue',
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${variantStyles[variant]}`}
    >
      {children}
    </span>
  )
}
