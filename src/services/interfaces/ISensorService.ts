import type { SensorReading, SensorType } from '@/types'

export interface ISensorService {
  getLatestReading(zoneId: string, type: SensorType): SensorReading
  getAllReadings(zoneId: string): Record<SensorType, SensorReading>
  startSimulation(onUpdate: (readings: Map<string, Record<SensorType, SensorReading>>) => void): void
  stopSimulation(): void
}
