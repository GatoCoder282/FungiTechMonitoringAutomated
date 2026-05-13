import { Thermometer, Droplets, Wind, Sun, WifiOff } from 'lucide-react'
import type { SensorReading, SensorType } from '@/types'
import { getSensorLabel, getSensorUnit, getStatusLabel } from '@/utils/sensorUtils'
import { cn } from '@/utils/cn'
import { StatusDot } from '@/components/common/StatusDot'

interface SensorCardProps {
  reading: SensorReading
  className?: string
}

const ICONS: Record<SensorType, React.ElementType> = {
  temperature: Thermometer,
  humidity: Droplets,
  co2: Wind,
  illumination: Sun,
}

const STATUS_CLASSES = {
  optimal: { card: 'border-green-200 bg-green-50/40', icon: 'bg-green-100 text-green-700', value: 'text-green-800' },
  warning: { card: 'border-yellow-200 bg-yellow-50/40', icon: 'bg-yellow-100 text-yellow-700', value: 'text-yellow-800' },
  critical: { card: 'border-red-200 bg-red-50/40 animate-pulse-slow', icon: 'bg-red-100 text-red-700', value: 'text-red-800' },
  offline: { card: 'border-gray-200 bg-gray-50', icon: 'bg-gray-100 text-gray-400', value: 'text-gray-400' },
}

export function SensorCard({ reading, className }: SensorCardProps) {
  const Icon = ICONS[reading.type]
  const classes = STATUS_CLASSES[reading.status]
  const unit = getSensorUnit(reading.type)
  const label = getSensorLabel(reading.type)

  return (
    <div
      className={cn(
        'rounded-xl border p-3 sm:p-4 transition-all duration-300',
        classes.card,
        className
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={cn('p-2 rounded-lg', classes.icon)}>
          {reading.status === 'offline' ? <WifiOff size={18} /> : <Icon size={18} />}
        </div>
        <div className="flex items-center gap-1.5">
          <StatusDot status={reading.status} pulse={reading.status === 'optimal'} />
          <span className="text-xs text-gray-500">{getStatusLabel(reading.status)}</span>
        </div>
      </div>

      <p className="text-xs text-gray-500 font-medium mb-0.5">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className={cn('text-2xl font-bold leading-none', classes.value)}>
          {reading.status === 'offline' ? '—' : reading.value.toFixed(reading.type === 'co2' ? 0 : 1)}
        </span>
        <span className="text-sm text-gray-400">{unit}</span>
      </div>
    </div>
  )
}
