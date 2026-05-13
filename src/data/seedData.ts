import type { Cultivation, HarvestRecord, Actuator, SensorDevice, User, License, Device } from '@/types'

const now = new Date()
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000)
const daysFrom = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000)

export const CULTIVATIONS: Cultivation[] = [
  {
    id: 'cult-1',
    zoneId: 'zone-1',
    species: 'pleurotus_ostreatus',
    stage: 'incubation',
    startDate: daysAgo(12),
    expectedHarvestDate: daysFrom(18),
    actualHarvestDate: null,
    substrateKg: 50,
    expectedYieldKg: 15,
    actualYieldKg: null,
    progressPercent: 40,
    healthScore: 87,
    notes: 'Inoculación con cepa P-07. Colonización uniforme en proceso.',
  },
  {
    id: 'cult-2',
    zoneId: 'zone-2',
    species: 'pleurotus_ostreatus',
    stage: 'fruiting',
    startDate: daysAgo(28),
    expectedHarvestDate: daysFrom(7),
    actualHarvestDate: null,
    substrateKg: 80,
    expectedYieldKg: 24,
    actualYieldKg: null,
    progressPercent: 78,
    healthScore: 92,
    notes: 'Primordios formados, cuerpos fructíferos en desarrollo activo.',
  },
  {
    id: 'cult-3',
    zoneId: 'zone-3',
    species: 'agaricus_bisporus',
    stage: 'fruiting',
    startDate: daysAgo(35),
    expectedHarvestDate: daysFrom(5),
    actualHarvestDate: null,
    substrateKg: 60,
    expectedYieldKg: 18,
    actualYieldKg: null,
    progressPercent: 85,
    healthScore: 89,
    notes: 'Segunda ola de producción. Rendimiento esperado superior al ciclo anterior.',
  },
]

export const HARVEST_RECORDS: HarvestRecord[] = [
  {
    id: 'harv-1',
    cultivationId: 'cult-prev-1',
    zoneId: 'zone-2',
    harvestDate: daysAgo(42),
    yieldKg: 22.5,
    qualityScore: 88,
    notes: 'Excelente tamaño y color. Sin contaminantes.',
  },
  {
    id: 'harv-2',
    cultivationId: 'cult-prev-2',
    zoneId: 'zone-3',
    harvestDate: daysAgo(38),
    yieldKg: 16.8,
    qualityScore: 82,
    notes: 'Humedad ligeramente baja en la última semana afectó el tamaño.',
  },
  {
    id: 'harv-3',
    cultivationId: 'cult-prev-3',
    zoneId: 'zone-2',
    harvestDate: daysAgo(14),
    yieldKg: 25.2,
    qualityScore: 94,
    notes: 'Mejor cosecha del año. Condiciones óptimas mantenidas todo el ciclo.',
  },
]

export const ACTUATORS: Actuator[] = [
  // Zone 1
  { id: 'act-1-hum', zoneId: 'zone-1', name: 'Humidificador', type: 'humidifier', status: 'auto', intensity: 60, isAutoControlled: true, lastActivated: new Date(now.getTime() - 8 * 60 * 1000), powerConsumptionW: 45 },
  { id: 'act-1-fan', zoneId: 'zone-1', name: 'Ventilador', type: 'fan', status: 'on', intensity: 40, isAutoControlled: true, lastActivated: new Date(now.getTime() - 120 * 60 * 1000), powerConsumptionW: 60 },
  { id: 'act-1-light', zoneId: 'zone-1', name: 'Barras de Iluminación', type: 'lighting', status: 'off', intensity: 0, isAutoControlled: true, lastActivated: null, powerConsumptionW: 80 },
  // Zone 2
  { id: 'act-2-hum', zoneId: 'zone-2', name: 'Humidificador', type: 'humidifier', status: 'auto', intensity: 75, isAutoControlled: true, lastActivated: new Date(now.getTime() - 5 * 60 * 1000), powerConsumptionW: 45 },
  { id: 'act-2-fan', zoneId: 'zone-2', name: 'Ventilador', type: 'fan', status: 'on', intensity: 55, isAutoControlled: true, lastActivated: new Date(now.getTime() - 30 * 60 * 1000), powerConsumptionW: 60 },
  { id: 'act-2-light', zoneId: 'zone-2', name: 'Barras de Iluminación', type: 'lighting', status: 'on', intensity: 70, isAutoControlled: true, lastActivated: new Date(now.getTime() - 6 * 60 * 60 * 1000), powerConsumptionW: 80 },
  // Zone 3
  { id: 'act-3-hum', zoneId: 'zone-3', name: 'Humidificador', type: 'humidifier', status: 'auto', intensity: 65, isAutoControlled: true, lastActivated: new Date(now.getTime() - 15 * 60 * 1000), powerConsumptionW: 45 },
  { id: 'act-3-fan', zoneId: 'zone-3', name: 'Ventilador', type: 'fan', status: 'on', intensity: 50, isAutoControlled: true, lastActivated: new Date(now.getTime() - 45 * 60 * 1000), powerConsumptionW: 60 },
  { id: 'act-3-light', zoneId: 'zone-3', name: 'Barras de Iluminación', type: 'lighting', status: 'on', intensity: 50, isAutoControlled: true, lastActivated: new Date(now.getTime() - 6 * 60 * 60 * 1000), powerConsumptionW: 80 },
]

export const SENSOR_DEVICES: SensorDevice[] = [
  // Zone 1
  { id: 'dev-1-th', zoneId: 'zone-1', name: 'Sensor Temp-Hum Z1', type: 'temperature', model: 'SHT31-D', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
  { id: 'dev-1-co2', zoneId: 'zone-1', name: 'Sensor CO₂ Z1', type: 'co2', model: 'MH-Z19B', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
  { id: 'dev-1-lux', zoneId: 'zone-1', name: 'Sensor Iluminación Z1', type: 'illumination', model: 'BH1750', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
  // Zone 2
  { id: 'dev-2-th', zoneId: 'zone-2', name: 'Sensor Temp-Hum Z2', type: 'temperature', model: 'SHT31-D', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
  { id: 'dev-2-co2', zoneId: 'zone-2', name: 'Sensor CO₂ Z2', type: 'co2', model: 'MH-Z19B', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
  { id: 'dev-2-lux', zoneId: 'zone-2', name: 'Sensor Iluminación Z2', type: 'illumination', model: 'BH1750', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
  // Zone 3
  { id: 'dev-3-th', zoneId: 'zone-3', name: 'Sensor Temp-Hum Z3', type: 'temperature', model: 'SHT31-D', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
  { id: 'dev-3-co2', zoneId: 'zone-3', name: 'Sensor CO₂ Z3', type: 'co2', model: 'MH-Z19B', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
  { id: 'dev-3-lux', zoneId: 'zone-3', name: 'Sensor Iluminación Z3', type: 'illumination', model: 'BH1750', isOnline: true, lastReading: null, installedAt: daysAgo(90) },
]

export const CURRENT_USER: User = {
  id: 'user-1',
  name: 'Carlos Mamani Quispe',
  email: 'c.mamani@agrofungi.bo',
  phone: '+591 4 452-8801',
  company: 'AgroFungi Cochabamba S.R.L.',
  role: 'admin',
  avatarUrl: null,
  createdAt: daysAgo(120),
}

export const USER_LICENSE: License = {
  id: 'lic-1',
  userId: 'user-1',
  type: 'pro',
  startDate: daysAgo(120),
  expiryDate: daysFrom(245),
  hardwareSerial: 'FT-PLC-2025-0047',
  isActive: true,
  zonesAllowed: 5,
  devicesAllowed: 20,
  features: [
    'Monitoreo en tiempo real',
    'Alertas automáticas',
    'Asistente IA',
    'Reportes diarios',
    'Histórico 12 meses',
    'Soporte prioritario',
  ],
}

export const REGISTERED_DEVICES: Device[] = [
  { id: 'rdev-1', serialNumber: 'FT-PLC-2025-0047', model: 'FungiTech PLC V2', type: 'PLC', zoneId: 'zone-1', zoneName: 'Sala de Incubación', installedAt: daysAgo(90), warrantyExpiry: daysFrom(275), isOnline: true, firmwareVersion: 'v2.1.4' },
  { id: 'rdev-2', serialNumber: 'FT-HMI-2025-0012', model: 'FungiTech HMI 7"', type: 'HMI', zoneId: 'zone-1', zoneName: 'Panel Central', installedAt: daysAgo(90), warrantyExpiry: daysFrom(275), isOnline: true, firmwareVersion: 'v1.3.2' },
  { id: 'rdev-3', serialNumber: 'SHT31-Z1-001', model: 'SHT31-D', type: 'Sensor Temp-Hum', zoneId: 'zone-1', zoneName: 'Sala de Incubación', installedAt: daysAgo(90), warrantyExpiry: daysFrom(275), isOnline: true, firmwareVersion: 'v1.0.0' },
  { id: 'rdev-4', serialNumber: 'MHZ19-Z1-001', model: 'MH-Z19B', type: 'Sensor CO₂', zoneId: 'zone-1', zoneName: 'Sala de Incubación', installedAt: daysAgo(90), warrantyExpiry: daysFrom(275), isOnline: true, firmwareVersion: 'v1.0.0' },
  { id: 'rdev-5', serialNumber: 'BH1750-Z2-001', model: 'BH1750', type: 'Sensor Iluminación', zoneId: 'zone-2', zoneName: 'Sala Fructificación A', installedAt: daysAgo(90), warrantyExpiry: daysFrom(275), isOnline: true, firmwareVersion: 'v1.0.0' },
  { id: 'rdev-6', serialNumber: 'SHT31-Z2-001', model: 'SHT31-D', type: 'Sensor Temp-Hum', zoneId: 'zone-2', zoneName: 'Sala Fructificación A', installedAt: daysAgo(90), warrantyExpiry: daysFrom(275), isOnline: true, firmwareVersion: 'v1.0.0' },
  { id: 'rdev-7', serialNumber: 'SHT31-Z3-001', model: 'SHT31-D', type: 'Sensor Temp-Hum', zoneId: 'zone-3', zoneName: 'Sala Fructificación B', installedAt: daysAgo(90), warrantyExpiry: daysFrom(275), isOnline: true, firmwareVersion: 'v1.0.0' },
]
