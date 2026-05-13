import type { SensorStatus } from '@/types'
import { cn } from '@/utils/cn'

interface StatusDotProps {
  status: SensorStatus
  pulse?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const STATUS_COLORS: Record<SensorStatus, string> = {
  optimal: 'bg-success',
  warning: 'bg-warning',
  critical: 'bg-danger',
  offline: 'bg-gray-400',
}

const STATUS_SIZES = { sm: 'w-2 h-2', md: 'w-2.5 h-2.5', lg: 'w-3 h-3' }

export function StatusDot({ status, pulse = false, size = 'md', className }: StatusDotProps) {
  return (
    <span className={cn('relative inline-flex', STATUS_SIZES[size], className)}>
      {pulse && status !== 'offline' && (
        <span
          className={cn(
            'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
            STATUS_COLORS[status]
          )}
        />
      )}
      <span className={cn('relative inline-flex rounded-full', STATUS_SIZES[size], STATUS_COLORS[status])} />
    </span>
  )
}
