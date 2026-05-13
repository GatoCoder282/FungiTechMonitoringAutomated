import type { Alert, AlertSeverity } from '@/types'

export interface IAlertService {
  getActiveAlerts(): Alert[]
  getAlertHistory(): Alert[]
  resolveAlert(alertId: string): void
  getUnresolvedCount(): number
  filterAlerts(filters: { severity?: AlertSeverity; zoneId?: string; resolved?: boolean }): Alert[]
}
