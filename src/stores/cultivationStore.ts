import { create } from 'zustand'
import type { Cultivation, Zone } from '@/types'
import { ZONES } from '@/data/zones'
import { CULTIVATIONS, HARVEST_RECORDS } from '@/data/seedData'
import type { HarvestRecord } from '@/types'

interface CultivationStore {
  zones: Zone[]
  cultivations: Cultivation[]
  harvestRecords: HarvestRecord[]
  selectedZoneId: string | null
  setSelectedZone: (zoneId: string | null) => void
  getZone: (zoneId: string) => Zone | undefined
  getCultivation: (zoneId: string) => Cultivation | undefined
}

export const useCultivationStore = create<CultivationStore>((set, get) => ({
  zones: ZONES,
  cultivations: CULTIVATIONS,
  harvestRecords: HARVEST_RECORDS,
  selectedZoneId: null,

  setSelectedZone: (zoneId) => set({ selectedZoneId: zoneId }),

  getZone: (zoneId) => get().zones.find((z) => z.id === zoneId),

  getCultivation: (zoneId) => get().cultivations.find((c) => c.zoneId === zoneId),
}))
