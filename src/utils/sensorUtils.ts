import type { SensorStatus, SensorType, ZoneThresholds } from '@/types'

export function getSensorStatus(
  value: number,
  type: SensorType,
  thresholds: ZoneThresholds
): SensorStatus {
  const t = thresholds[type]
  if (value < t.min || value > t.max) return 'critical'
  if (value < t.warningMin || value > t.warningMax) return 'warning'
  return 'optimal'
}

export function getSensorUnit(type: SensorType): string {
  const units: Record<SensorType, string> = {
    temperature: '°C',
    humidity: '%',
    co2: 'ppm',
    illumination: 'lux',
  }
  return units[type]
}

export function getSensorLabel(type: SensorType): string {
  const labels: Record<SensorType, string> = {
    temperature: 'Temperatura',
    humidity: 'Humedad',
    co2: 'CO₂',
    illumination: 'Iluminación',
  }
  return labels[type]
}

export function getSensorIcon(type: SensorType): string {
  const icons: Record<SensorType, string> = {
    temperature: 'thermometer',
    humidity: 'droplets',
    co2: 'wind',
    illumination: 'sun',
  }
  return icons[type]
}

export function getStatusColor(status: SensorStatus): string {
  const colors: Record<SensorStatus, string> = {
    optimal: 'text-success',
    warning: 'text-warning',
    critical: 'text-danger',
    offline: 'text-gray-400',
  }
  return colors[status]
}

export function getStatusBgColor(status: SensorStatus): string {
  const colors: Record<SensorStatus, string> = {
    optimal: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    critical: 'bg-red-50 border-red-200',
    offline: 'bg-gray-50 border-gray-200',
  }
  return colors[status]
}

export function getStatusLabel(status: SensorStatus): string {
  const labels: Record<SensorStatus, string> = {
    optimal: 'Óptimo',
    warning: 'Advertencia',
    critical: 'Crítico',
    offline: 'Sin conexión',
  }
  return labels[status]
}

export function computeHealthScore(statuses: SensorStatus[]): number {
  if (statuses.length === 0) return 100
  const weights: Record<SensorStatus, number> = {
    optimal: 100,
    warning: 60,
    critical: 10,
    offline: 0,
  }
  const sum = statuses.reduce((acc, s) => acc + weights[s], 0)
  return Math.round(sum / statuses.length)
}

export function getHealthScoreColor(score: number): string {
  if (score >= 80) return 'text-success'
  if (score >= 50) return 'text-warning'
  return 'text-danger'
}
