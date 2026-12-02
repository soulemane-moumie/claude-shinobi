interface BadgeProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  onRemove?: () => void
  className?: string
}

function Badge({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  onRemove,
  className = ''
}: BadgeProps) {
  const baseClasses = 'inline-flex items-center gap-1.5 rounded-full font-semibold border transition-opacity duration-200 select-none'

  const variantClasses = {
    primary: 'bg-primary text-white border-primary',
    secondary: 'bg-secondary text-background border-secondary',
    success: 'bg-success text-white border-success',
    danger: 'bg-danger text-white border-danger',
    warning: 'bg-warning text-gray-900 border-warning'
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base'
  }

  const badgeClass = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    disabled ? 'opacity-50 cursor-not-allowed' : '',
    className
  ].filter(Boolean).join(' ')

  return (
    <span className={badgeClass} aria-disabled={disabled || undefined}>
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label="Remove"
          className="-mr-1 inline-flex items-center justify-center rounded-full w-4 h-4 leading-none cursor-pointer hover:bg-black/20 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          ×
        </button>
      )}
    </span>
  )
}

export default Badge
