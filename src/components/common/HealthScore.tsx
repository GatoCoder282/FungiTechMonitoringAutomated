import { cn } from '@/utils/cn'

interface HealthScoreProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

function getScoreColor(score: number) {
  if (score >= 80) return { ring: 'stroke-success', text: 'text-success', bg: 'bg-green-50' }
  if (score >= 50) return { ring: 'stroke-warning', text: 'text-warning', bg: 'bg-yellow-50' }
  return { ring: 'stroke-danger', text: 'text-danger', bg: 'bg-red-50' }
}

export function HealthScore({ score, size = 'md', showLabel = true, className }: HealthScoreProps) {
  const { ring, text, bg } = getScoreColor(score)
  const radius = 20
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const sizes = { sm: 56, md: 72, lg: 96 }
  const dim = sizes[size]

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className={cn('relative rounded-full p-1', bg)}>
        <svg width={dim} height={dim} viewBox="0 0 52 52">
          <circle cx="26" cy="26" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="4" />
          <circle
            cx="26" cy="26" r={radius}
            fill="none"
            className={ring}
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 26 26)"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
          <text
            x="26" y="26"
            textAnchor="middle"
            dominantBaseline="central"
            className={cn('font-bold', text)}
            style={{ fontSize: size === 'sm' ? '10px' : size === 'md' ? '12px' : '16px', fill: 'currentColor' }}
          >
            {score}
          </text>
        </svg>
      </div>
      {showLabel && (
        <span className={cn('text-xs font-medium mt-1', text)}>
          {score >= 80 ? 'Excelente' : score >= 50 ? 'Regular' : 'Crítico'}
        </span>
      )}
    </div>
  )
}
