export type UserRole = 'admin' | 'operator' | 'viewer'

export type LicenseType = 'basic' | 'pro' | 'enterprise'

export interface User {
  id: string
  name: string
  email: string
  phone: string
  company: string
  role: UserRole
  avatarUrl: string | null
  createdAt: Date
}

export interface License {
  id: string
  userId: string
  type: LicenseType
  startDate: Date
  expiryDate: Date
  hardwareSerial: string
  isActive: boolean
  zonesAllowed: number
  devicesAllowed: number
  features: string[]
}

export interface SupportTicket {
  id: string
  userId: string
  subject: string
  description: string
  priority: 'low' | 'medium' | 'high'
  status: 'open' | 'in_progress' | 'resolved'
  createdAt: Date
}

export interface Device {
  id: string
  serialNumber: string
  model: string
  type: string
  zoneId: string
  zoneName: string
  installedAt: Date
  warrantyExpiry: Date
  isOnline: boolean
  firmwareVersion: string
}
