import type { SensorType } from '@/types'

interface HistoricalPoint {
  timestamp: Date
  zoneId: string
  type: SensorType
  value: number
}

interface ZoneBaseValues {
  temperature: number
  humidity: number
  co2: number
  illumination: number
}

const ZONE_BASE_VALUES: Record<string, ZoneBaseValues> = {
  'zone-1': { temperature: 24, humidity: 85, co2: 1200, illumination: 0 },
  'zone-2': { temperature: 19, humidity: 90, co2: 700, illumination: 350 },
  'zone-3': { temperature: 18, humidity: 87, co2: 600, illumination: 200 },
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function fluctuate(base: number, amplitude: number, seed: number): number {
  return base + (seededRandom(seed) - 0.5) * 2 * amplitude
}

export function generateHistoricalData(days = 30): HistoricalPoint[] {
  const points: HistoricalPoint[] = []
  const now = new Date()
  const intervalHours = 1
  const totalIntervals = days * 24

  const zones = ['zone-1', 'zone-2', 'zone-3']
  const types: SensorType[] = ['temperature', 'humidity', 'co2', 'illumination']

  zones.forEach((zoneId) => {
    const base = ZONE_BASE_VALUES[zoneId]
    types.forEach((type) => {
      for (let i = totalIntervals; i >= 0; i--) {
        const timestamp = new Date(now.getTime() - i * intervalHours * 60 * 60 * 1000)
        const seed = i * 100 + zoneId.charCodeAt(5) + types.indexOf(type) * 31

        let value: number
        const hourOfDay = timestamp.getHours()

        switch (type) {
          case 'temperature':
            value = fluctuate(base.temperature, 1.5, seed)
            if (hourOfDay >= 12 && hourOfDay <= 16) value += 0.8
            break
          case 'humidity':
            value = fluctuate(base.humidity, 3, seed)
            break
          case 'co2':
            value = fluctuate(base.co2, 150, seed)
            if (hourOfDay >= 6 && hourOfDay <= 22) value += 100
            break
          case 'illumination':
            if (zoneId === 'zone-1') {
              value = fluctuate(2, 2, seed)
            } else {
              const isLightOn = hourOfDay >= 6 && hourOfDay < 22
              value = isLightOn ? fluctuate(base.illumination, 30, seed) : fluctuate(5, 3, seed)
            }
            break
          default:
            value = 0
        }

        points.push({ timestamp, zoneId, type, value: Math.round(value * 10) / 10 })
      }
    })
  })

  return points
}

export function getHistoricalForZone(
  zoneId: string,
  type: SensorType,
  days = 7
): { time: string; value: number }[] {
  const data = generateHistoricalData(days)
  return data
    .filter((p) => p.zoneId === zoneId && p.type === type)
    .map((p) => ({
      time: p.timestamp.toISOString(),
      value: p.value,
    }))
}

export function getMultiZoneHistorical(
  type: SensorType,
  days = 7
): { time: string; zone1: number; zone2: number; zone3: number }[] {
  const data = generateHistoricalData(days)
  const byTime: Record<string, { zone1?: number; zone2?: number; zone3?: number }> = {}

  data
    .filter((p) => p.type === type)
    .forEach((p) => {
      const key = p.timestamp.toISOString()
      if (!byTime[key]) byTime[key] = {}
      if (p.zoneId === 'zone-1') byTime[key].zone1 = p.value
      if (p.zoneId === 'zone-2') byTime[key].zone2 = p.value
      if (p.zoneId === 'zone-3') byTime[key].zone3 = p.value
    })

  return Object.entries(byTime)
    .filter(([, v]) => v.zone1 !== undefined && v.zone2 !== undefined && v.zone3 !== undefined)
    .map(([time, v]) => ({ time, zone1: v.zone1!, zone2: v.zone2!, zone3: v.zone3! }))
    .slice(-days * 24)
}

export const HARVEST_PERFORMANCE = [
  { month: 'Nov 24', pleurotus: 22.5, agaricus: 16.8 },
  { month: 'Dic 24', pleurotus: 24.1, agaricus: 17.2 },
  { month: 'Ene 25', pleurotus: 21.8, agaricus: 15.9 },
  { month: 'Feb 25', pleurotus: 25.2, agaricus: 18.1 },
  { month: 'Mar 25', pleurotus: 23.7, agaricus: 17.8 },
  { month: 'Abr 25', pleurotus: 26.0, agaricus: 19.2 },
]

export const ALERT_HISTORY_STATS = [
  { month: 'Nov 24', auto: 12, manual: 3 },
  { month: 'Dic 24', auto: 8, manual: 1 },
  { month: 'Ene 25', auto: 14, manual: 4 },
  { month: 'Feb 25', auto: 9, manual: 2 },
  { month: 'Mar 25', auto: 7, manual: 1 },
  { month: 'Abr 25', auto: 6, manual: 0 },
]
