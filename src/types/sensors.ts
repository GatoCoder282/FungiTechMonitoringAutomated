export type SensorType = 'temperature' | 'humidity' | 'co2' | 'illumination'

export type SensorStatus = 'optimal' | 'warning' | 'critical' | 'offline'

export interface SensorReading {
  id: string
  deviceId: string
  zoneId: string
  type: SensorType
  value: number
  unit: string
  timestamp: Date
  status: SensorStatus
}

export interface SensorDevice {
  id: string
  zoneId: string
  name: string
  type: SensorType
  model: string
  isOnline: boolean
  lastReading: SensorReading | null
  installedAt: Date
}

export interface SensorThresholds {
  min: number
  max: number
  warningMin: number
  warningMax: number
}

export type ActuatorType = 'humidifier' | 'fan' | 'lighting' | 'heater'

export type ActuatorStatus = 'on' | 'off' | 'auto' | 'fault'

export interface Actuator {
  id: string
  zoneId: string
  name: string
  type: ActuatorType
  status: ActuatorStatus
  intensity: number
  isAutoControlled: boolean
  lastActivated: Date | null
  powerConsumptionW: number
}
