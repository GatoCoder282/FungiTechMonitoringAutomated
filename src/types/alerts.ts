export type AlertSeverity = 'info' | 'warning' | 'critical'

export type AlertType =
  | 'temperature_high'
  | 'temperature_low'
  | 'humidity_high'
  | 'humidity_low'
  | 'co2_high'
  | 'co2_critical'
  | 'illumination_fault'
  | 'sensor_offline'
  | 'actuator_fault'
  | 'harvest_ready'
  | 'daily_report'
  | 'contamination_risk'

export type AlertResolutionMode = 'auto' | 'manual'

export interface Alert {
  id: string
  zoneId: string
  zoneDisplayName: string
  type: AlertType
  severity: AlertSeverity
  title: string
  message: string
  resolutionMode: AlertResolutionMode
  autoAction: string | null
  isResolved: boolean
  createdAt: Date
  resolvedAt: Date | null
  requiresPhysicalIntervention: boolean
}

export interface DailyReport {
  id: string
  reportDate: Date
  overallHealthScore: number
  zonesStatus: { zoneId: string; zoneName: string; healthScore: number; status: string }[]
  estimatedDaysToHarvest: { zoneId: string; zoneName: string; days: number } | null
  summary: string
  positiveHighlights: string[]
  recommendations: string[]
}
