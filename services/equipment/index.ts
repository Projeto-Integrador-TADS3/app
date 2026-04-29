import type { EquipmentAdapter } from './adapter'
import { mockEquipmentAdapter } from './mock'
import { apiEquipmentAdapter } from './api'

const USE_MOCK = false

export const equipmentAdapter: EquipmentAdapter = USE_MOCK
  ? mockEquipmentAdapter
  : apiEquipmentAdapter

export * from './types'
