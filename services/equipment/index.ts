import type { EquipmentAdapter } from './adapter'
import { mockEquipmentAdapter } from './mock'

const USE_MOCK = true

export const equipmentAdapter: EquipmentAdapter = USE_MOCK
  ? mockEquipmentAdapter
  : mockEquipmentAdapter // swap with apiAdapter when ready

export * from './types'
