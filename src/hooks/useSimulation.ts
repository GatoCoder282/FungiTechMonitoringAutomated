import { useEffect } from 'react'
import { useSensorStore } from '@/stores/sensorStore'
import { useAlertStore } from '@/stores/alertStore'

export function useSimulation() {
  const { startSimulation, stopSimulation, readings } = useSensorStore()
  const { checkAlerts } = useAlertStore()

  useEffect(() => {
    startSimulation()

    const alertInterval = setInterval(() => {
      if (readings.size > 0) {
        checkAlerts(readings)
      }
    }, 45000)

    return () => {
      stopSimulation()
      clearInterval(alertInterval)
    }
  }, [])

  return { readings }
}
