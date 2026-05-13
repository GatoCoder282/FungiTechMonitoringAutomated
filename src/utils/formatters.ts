import { format, formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export function formatDateTime(date: Date): string {
  return format(date, "dd/MM/yyyy HH:mm", { locale: es })
}

export function formatDate(date: Date): string {
  return format(date, "dd/MM/yyyy", { locale: es })
}

export function formatTime(date: Date): string {
  return format(date, "HH:mm:ss", { locale: es })
}

export function formatTimeShort(date: Date): string {
  return format(date, "HH:mm", { locale: es })
}

export function formatRelative(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true, locale: es })
}

export function formatSensorValue(value: number, unit: string): string {
  if (unit === 'ppm') return `${Math.round(value)} ${unit}`
  if (unit === 'lux') return `${Math.round(value)} ${unit}`
  return `${value.toFixed(1)} ${unit}`
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`
}

export function formatKg(value: number): string {
  return `${value.toFixed(1)} kg`
}
