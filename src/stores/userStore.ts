import { create } from 'zustand'
import type { User, License, Device } from '@/types'
import { CURRENT_USER, USER_LICENSE, REGISTERED_DEVICES } from '@/data/seedData'

interface UserStore {
  user: User
  license: License
  devices: Device[]
  updateUser: (updates: Partial<User>) => void
}

export const useUserStore = create<UserStore>((set) => ({
  user: CURRENT_USER,
  license: USER_LICENSE,
  devices: REGISTERED_DEVICES,
  updateUser: (updates) => set((state) => ({ user: { ...state.user, ...updates } })),
}))
