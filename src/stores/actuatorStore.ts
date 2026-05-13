import { create } from 'zustand'
import type { Actuator, ActuatorStatus } from '@/types'
import { ACTUATORS } from '@/data/seedData'

interface ActuatorStore {
  actuators: Actuator[]
  toggleActuator: (actuatorId: string) => void
  setIntensity: (actuatorId: string, intensity: number) => void
  setAutoControl: (actuatorId: string, auto: boolean) => void
  getZoneActuators: (zoneId: string) => Actuator[]
}

export const useActuatorStore = create<ActuatorStore>((set, get) => ({
  actuators: ACTUATORS,

  toggleActuator: (actuatorId) => {
    set((state) => ({
      actuators: state.actuators.map((a) => {
        if (a.id !== actuatorId) return a
        const newStatus: ActuatorStatus = a.status === 'on' || a.status === 'auto' ? 'off' : 'on'
        return { ...a, status: newStatus, lastActivated: newStatus === 'on' ? new Date() : a.lastActivated }
      }),
    }))
  },

  setIntensity: (actuatorId, intensity) => {
    set((state) => ({
      actuators: state.actuators.map((a) =>
        a.id === actuatorId ? { ...a, intensity } : a
      ),
    }))
  },

  setAutoControl: (actuatorId, auto) => {
    set((state) => ({
      actuators: state.actuators.map((a) =>
        a.id === actuatorId ? { ...a, isAutoControlled: auto, status: auto ? 'auto' : 'off' } : a
      ),
    }))
  },

  getZoneActuators: (zoneId) => get().actuators.filter((a) => a.zoneId === zoneId),
}))
