import type { SensorReading, SensorType } from '@/types'
import { getSensorStatus } from '@/utils/sensorUtils'
import { ZONES } from '@/data/zones'
import type { ISensorService } from './interfaces/ISensorService'

const BASE_VALUES: Record<string, Record<SensorType, number>> = {
  'zone-1': { temperature: 24, humidity: 85, co2: 1200, illumination: 2 },
  'zone-2': { temperature: 19, humidity: 90, co2: 700, illumination: 350 },
  'zone-3': { temperature: 18, humidity: 87, co2: 600, illumination: 200 },
}

const FLUCTUATIONS: Record<SensorType, number> = {
  temperature: 0.4,
  humidity: 0.8,
  co2: 25,
  illumination: 8,
}

function fluctuate(base: number, amplitude: number): number {
  return base + (Math.random() - 0.5) * 2 * amplitude
}

type AllReadings = Map<string, Record<SensorType, SensorReading>>

export class SensorSimulatorService implements ISensorService {
  private currentReadings: AllReadings = new Map()
  private intervalId: ReturnType<typeof setInterval> | null = null
  private readingId = 0

  constructor() {
    this.initializeReadings()
  }

  private initializeReadings() {
    ZONES.forEach((zone) => {
      const base = BASE_VALUES[zone.id]
      const types: SensorType[] = ['temperature', 'humidity', 'co2', 'illumination']
      const readings: Record<SensorType, SensorReading> = {} as Record<SensorType, SensorReading>

      types.forEach((type) => {
        const value = fluctuate(base[type], FLUCTUATIONS[type])
        readings[type] = {
          id: `reading-${++this.readingId}`,
          deviceId: `dev-${zone.id.split('-')[1]}-${type === 'temperature' ? 'th' : type === 'co2' ? 'co2' : 'lux'}`,
          zoneId: zone.id,
          type,
          value: Math.round(value * 10) / 10,
          unit: this.getUnit(type),
          timestamp: new Date(),
          status: getSensorStatus(value, type, zone.thresholds),
        }
      })

      this.currentReadings.set(zone.id, readings)
    })
  }

  private updateReadings() {
    ZONES.forEach((zone) => {
      const current = this.currentReadings.get(zone.id)!
      const base = BASE_VALUES[zone.id]
      const types: SensorType[] = ['temperature', 'humidity', 'co2', 'illumination']
      const updated: Record<SensorType, SensorReading> = {} as Record<SensorType, SensorReading>

      types.forEach((type) => {
        const prevValue = current[type].value
        const baseVal = base[type]
        // Slow drift back toward base + small noise
        const drift = (baseVal - prevValue) * 0.05
        const noise = (Math.random() - 0.5) * 2 * FLUCTUATIONS[type]
        const newValue = Math.round((prevValue + drift + noise) * 10) / 10

        updated[type] = {
          id: `reading-${++this.readingId}`,
          deviceId: current[type].deviceId,
          zoneId: zone.id,
          type,
          value: newValue,
          unit: this.getUnit(type),
          timestamp: new Date(),
          status: getSensorStatus(newValue, type, zone.thresholds),
        }
      })

      this.currentReadings.set(zone.id, updated)
    })
  }

  private getUnit(type: SensorType): string {
    const units: Record<SensorType, string> = {
      temperature: '°C',
      humidity: '%',
      co2: 'ppm',
      illumination: 'lux',
    }
    return units[type]
  }

  getLatestReading(zoneId: string, type: SensorType): SensorReading {
    return this.currentReadings.get(zoneId)![type]
  }

  getAllReadings(zoneId: string): Record<SensorType, SensorReading> {
    return this.currentReadings.get(zoneId)!
  }

  getAllZoneReadings(): AllReadings {
    return new Map(this.currentReadings)
  }

  startSimulation(onUpdate: (readings: AllReadings) => void): void {
    onUpdate(this.getAllZoneReadings())
    this.intervalId = setInterval(() => {
      this.updateReadings()
      onUpdate(this.getAllZoneReadings())
    }, 3000)
  }

  stopSimulation(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }
}

export const sensorSimulator = new SensorSimulatorService()
