import { create } from 'zustand'
import type { SensorReading, SensorType } from '@/types'
import { sensorSimulator } from '@/services/SensorSimulator'

type ZoneReadings = Record<SensorType, SensorReading>

interface SensorStore {
  readings: Map<string, ZoneReadings>
  isSimulating: boolean
  startSimulation: () => void
  stopSimulation: () => void
  getZoneReadings: (zoneId: string) => ZoneReadings | undefined
}

export const useSensorStore = create<SensorStore>((set, get) => ({
  readings: new Map(),
  isSimulating: false,

  startSimulation: () => {
    if (get().isSimulating) return
    set({ isSimulating: true })
    sensorSimulator.startSimulation((readings) => {
      set({ readings: new Map(readings) })
    })
  },

  stopSimulation: () => {
    sensorSimulator.stopSimulation()
    set({ isSimulating: false })
  },

  getZoneReadings: (zoneId: string) => {
    return get().readings.get(zoneId)
  },
}))
