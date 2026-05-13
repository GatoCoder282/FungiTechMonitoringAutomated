import { create } from 'zustand'
import type { Alert, SensorType, SensorReading } from '@/types'
import { alertService } from '@/services/AlertService'

interface AlertStore {
  alerts: Alert[]
  unresolvedCount: number
  resolveAlert: (alertId: string) => void
  checkAlerts: (readings: Map<string, Record<SensorType, SensorReading>>) => void
  refreshAlerts: () => void
}

export const useAlertStore = create<AlertStore>((set, get) => ({
  alerts: alertService.getAlertHistory(),
  unresolvedCount: alertService.getUnresolvedCount(),

  resolveAlert: (alertId: string) => {
    alertService.resolveAlert(alertId)
    get().refreshAlerts()
  },

  checkAlerts: (readings) => {
    alertService.checkAndGenerateAlerts(readings)
    get().refreshAlerts()
  },

  refreshAlerts: () => {
    set({
      alerts: alertService.getAlertHistory(),
      unresolvedCount: alertService.getUnresolvedCount(),
    })
  },
}))
