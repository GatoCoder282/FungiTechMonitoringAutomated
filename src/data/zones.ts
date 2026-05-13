import type { Zone } from '@/types'

export const ZONES: Zone[] = [
  {
    id: 'zone-1',
    name: 'Sala de Incubación',
    description: 'Sala dedicada a la etapa de incubación del micelio de Pleurotus ostreatus',
    species: 'pleurotus_ostreatus',
    stage: 'incubation',
    areaM2: 12,
    isActive: true,
    thresholds: {
      temperature: { min: 22, max: 26, warningMin: 21, warningMax: 27 },
      humidity: { min: 80, max: 90, warningMin: 75, warningMax: 92 },
      co2: { min: 500, max: 2000, warningMin: 400, warningMax: 2500 },
      illumination: { min: 0, max: 10, warningMin: 0, warningMax: 50 },
    },
  },
  {
    id: 'zone-2',
    name: 'Sala de Fructificación A',
    description: 'Sala de fructificación para Pleurotus ostreatus en etapa de producción',
    species: 'pleurotus_ostreatus',
    stage: 'fruiting',
    areaM2: 18,
    isActive: true,
    thresholds: {
      temperature: { min: 15, max: 22, warningMin: 14, warningMax: 23 },
      humidity: { min: 85, max: 95, warningMin: 80, warningMax: 97 },
      co2: { min: 400, max: 1000, warningMin: 300, warningMax: 1200 },
      illumination: { min: 200, max: 500, warningMin: 150, warningMax: 600 },
    },
  },
  {
    id: 'zone-3',
    name: 'Sala de Fructificación B',
    description: 'Sala de fructificación para Agaricus bisporus (champiñón)',
    species: 'agaricus_bisporus',
    stage: 'fruiting',
    areaM2: 15,
    isActive: true,
    thresholds: {
      temperature: { min: 16, max: 20, warningMin: 15, warningMax: 21 },
      humidity: { min: 85, max: 90, warningMin: 80, warningMax: 92 },
      co2: { min: 400, max: 800, warningMin: 300, warningMax: 1000 },
      illumination: { min: 100, max: 300, warningMin: 80, warningMax: 400 },
    },
  },
]

export const SPECIES_LABELS: Record<string, string> = {
  pleurotus_ostreatus: 'Pleurotus ostreatus',
  agaricus_bisporus: 'Agaricus bisporus',
}

export const STAGE_LABELS: Record<string, string> = {
  incubation: 'Incubación',
  fruiting: 'Fructificación',
  harvest: 'Cosecha',
  cleaning: 'Limpieza',
}
