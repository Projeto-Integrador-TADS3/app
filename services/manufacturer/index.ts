import type { ManufacturerAdapter } from './adapter'
import { mockManufacturerAdapter } from './mock'
import { apiManufacturerAdapter } from './api'

const USE_MOCK = false

export const manufacturerAdapter: ManufacturerAdapter = USE_MOCK
  ? mockManufacturerAdapter
  : apiManufacturerAdapter

export type { Manufacturer, CreateManufacturerDTO } from '../equipment/types'
