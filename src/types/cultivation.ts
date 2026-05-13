export type MushroomSpecies = 'pleurotus_ostreatus' | 'agaricus_bisporus'

export type CultivationStage = 'incubation' | 'fruiting' | 'harvest' | 'cleaning'

export interface ZoneThresholds {
  temperature: { min: number; max: number; warningMin: number; warningMax: number }
  humidity: { min: number; max: number; warningMin: number; warningMax: number }
  co2: { min: number; max: number; warningMin: number; warningMax: number }
  illumination: { min: number; max: number; warningMin: number; warningMax: number }
}

export interface Zone {
  id: string
  name: string
  description: string
  species: MushroomSpecies
  stage: CultivationStage
  thresholds: ZoneThresholds
  areaM2: number
  isActive: boolean
}

export interface Cultivation {
  id: string
  zoneId: string
  species: MushroomSpecies
  stage: CultivationStage
  startDate: Date
  expectedHarvestDate: Date
  actualHarvestDate: Date | null
  substrateKg: number
  expectedYieldKg: number
  actualYieldKg: number | null
  progressPercent: number
  healthScore: number
  notes: string
}

export interface HarvestRecord {
  id: string
  cultivationId: string
  zoneId: string
  harvestDate: Date
  yieldKg: number
  qualityScore: number
  notes: string
}
