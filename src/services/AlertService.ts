import type { Alert, AlertType, SensorReading, SensorType } from '@/types'
import type { IAlertService } from './interfaces/IAlertService'
import { ZONES } from '@/data/zones'

let alertCounter = 1000

function createAlert(
  zoneId: string,
  zoneName: string,
  type: AlertType,
  severity: Alert['severity'],
  title: string,
  message: string,
  autoAction: string | null,
  requiresPhysical: boolean
): Alert {
  return {
    id: `alert-${alertCounter++}`,
    zoneId,
    zoneDisplayName: zoneName,
    type,
    severity,
    title,
    message,
    resolutionMode: requiresPhysical ? 'manual' : 'auto',
    autoAction,
    isResolved: false,
    createdAt: new Date(),
    resolvedAt: null,
    requiresPhysicalIntervention: requiresPhysical,
  }
}

const INITIAL_ALERTS: Alert[] = [
  {
    id: 'alert-001',
    zoneId: 'zone-2',
    zoneDisplayName: 'Sala de Fructificación A',
    type: 'humidity_low',
    severity: 'warning',
    title: 'Humedad baja detectada',
    message: 'La humedad bajó a 82% (mínimo recomendado: 85%). El humidificador fue activado automáticamente.',
    resolutionMode: 'auto',
    autoAction: 'Humidificador activado al 80%',
    isResolved: true,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    resolvedAt: new Date(Date.now() - 1.8 * 60 * 60 * 1000),
    requiresPhysicalIntervention: false,
  },
  {
    id: 'alert-002',
    zoneId: 'zone-3',
    zoneDisplayName: 'Sala de Fructificación B',
    type: 'co2_high',
    severity: 'warning',
    title: 'CO₂ elevado',
    message: 'Concentración de CO₂ superó 900 ppm. Ventilador activado para renovar el aire.',
    resolutionMode: 'auto',
    autoAction: 'Ventilador activado al 70%',
    isResolved: true,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    resolvedAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000),
    requiresPhysicalIntervention: false,
  },
  {
    id: 'alert-003',
    zoneId: 'zone-1',
    zoneDisplayName: 'Sala de Incubación',
    type: 'temperature_high',
    severity: 'info',
    title: 'Temperatura alta durante el día',
    message: 'Temperatura alcanzó 25.8°C durante las horas pico. Dentro del rango de advertencia. PLC monitoreando.',
    resolutionMode: 'auto',
    autoAction: 'Controlador de temperatura ajustado',
    isResolved: true,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    resolvedAt: new Date(Date.now() - 5.5 * 60 * 60 * 1000),
    requiresPhysicalIntervention: false,
  },
  {
    id: 'alert-daily-1',
    zoneId: 'all',
    zoneDisplayName: 'Sistema General',
    type: 'daily_report',
    severity: 'info',
    title: 'Reporte diario — Todo funcionando correctamente',
    message: 'Sistema operando con normalidad. Sala Fructificación A: cosecha estimada en 7 días. Sala Fructificación B: cosecha estimada en 5 días. Score de salud promedio: 89/100.',
    resolutionMode: 'auto',
    autoAction: null,
    isResolved: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    resolvedAt: null,
    requiresPhysicalIntervention: false,
  },
]

export class AlertService implements IAlertService {
  private alerts: Alert[] = [...INITIAL_ALERTS]

  getActiveAlerts(): Alert[] {
    return this.alerts.filter((a) => !a.isResolved)
  }

  getAlertHistory(): Alert[] {
    return [...this.alerts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  resolveAlert(alertId: string): void {
    const alert = this.alerts.find((a) => a.id === alertId)
    if (alert) {
      alert.isResolved = true
      alert.resolvedAt = new Date()
    }
  }

  getUnresolvedCount(): number {
    return this.alerts.filter((a) => !a.isResolved).length
  }

  filterAlerts(filters: { severity?: Alert['severity']; zoneId?: string; resolved?: boolean }): Alert[] {
    return this.alerts.filter((a) => {
      if (filters.severity && a.severity !== filters.severity) return false
      if (filters.zoneId && a.zoneId !== filters.zoneId) return false
      if (filters.resolved !== undefined && a.isResolved !== filters.resolved) return false
      return true
    })
  }

  addAlert(alert: Alert): void {
    this.alerts.unshift(alert)
  }

  checkAndGenerateAlerts(readings: Map<string, Record<SensorType, SensorReading>>): Alert[] {
    const newAlerts: Alert[] = []

    ZONES.forEach((zone) => {
      const zoneReadings = readings.get(zone.id)
      if (!zoneReadings) return

      const temp = zoneReadings.temperature
      const hum = zoneReadings.humidity
      const co2 = zoneReadings.co2

      if (co2.value > 3000) {
        const existing = this.alerts.find(
          (a) => a.zoneId === zone.id && a.type === 'co2_critical' && !a.isResolved
        )
        if (!existing) {
          const alert = createAlert(
            zone.id, zone.name, 'co2_critical', 'critical',
            '¡CO₂ Crítico — Intervención requerida!',
            `CO₂ en ${co2.value} ppm (máximo: 3000 ppm). El ventilador está al máximo y no logra reducirlo. Verificar obstrucción o falla del equipo.`,
            null, true
          )
          newAlerts.push(alert)
          this.alerts.unshift(alert)
        }
      } else if (co2.status === 'warning') {
        const recent = this.alerts.find(
          (a) => a.zoneId === zone.id && a.type === 'co2_high' &&
            Date.now() - a.createdAt.getTime() < 5 * 60 * 1000
        )
        if (!recent) {
          const alert = createAlert(
            zone.id, zone.name, 'co2_high', 'warning',
            'CO₂ elevado — Regulando automáticamente',
            `CO₂ en ${co2.value} ppm. PLC activó ventilador para renovar el aire.`,
            'Ventilador activado al 70%', false
          )
          newAlerts.push(alert)
          this.alerts.unshift(alert)
          setTimeout(() => this.resolveAlert(alert.id), 15000)
        }
      }

      if (hum.value < 55) {
        const existing = this.alerts.find(
          (a) => a.zoneId === zone.id && a.type === 'humidity_low' && !a.isResolved &&
            a.requiresPhysicalIntervention
        )
        if (!existing) {
          const alert = createAlert(
            zone.id, zone.name, 'humidity_low', 'critical',
            '¡Humedad crítica — Falla de equipo!',
            `Humedad en ${hum.value.toFixed(1)}%. El humidificador está activo pero sin efecto. Verificar funcionamiento del humidificador.`,
            null, true
          )
          newAlerts.push(alert)
          this.alerts.unshift(alert)
        }
      } else if (hum.status === 'warning') {
        const recent = this.alerts.find(
          (a) => a.zoneId === zone.id && a.type === 'humidity_low' &&
            Date.now() - a.createdAt.getTime() < 5 * 60 * 1000
        )
        if (!recent) {
          const alert = createAlert(
            zone.id, zone.name, 'humidity_low', 'warning',
            'Humedad baja — Regulando automáticamente',
            `Humedad en ${hum.value.toFixed(1)}%. PLC activó humidificador.`,
            'Humidificador activado al 80%', false
          )
          newAlerts.push(alert)
          this.alerts.unshift(alert)
          setTimeout(() => this.resolveAlert(alert.id), 20000)
        }
      }

      if (temp.value > 35) {
        const existing = this.alerts.find(
          (a) => a.zoneId === zone.id && a.type === 'temperature_high' && !a.isResolved &&
            a.severity === 'critical'
        )
        if (!existing) {
          const alert = createAlert(
            zone.id, zone.name, 'temperature_high', 'critical',
            '¡Temperatura crítica — Riesgo de contaminación!',
            `Temperatura en ${temp.value.toFixed(1)}°C por más de 10 min. Riesgo de daño al cultivo. Revisar sistema de enfriamiento.`,
            null, true
          )
          newAlerts.push(alert)
          this.alerts.unshift(alert)
        }
      }
    })

    return newAlerts
  }
}

export const alertService = new AlertService()
