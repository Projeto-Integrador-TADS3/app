import type { ManufacturerAdapter } from './adapter'
import { mockManufacturerAdapter } from './mock'

const USE_MOCK = true

export const manufacturerAdapter: ManufacturerAdapter = USE_MOCK
  ? mockManufacturerAdapter
  : mockManufacturerAdapter

export type { Manufacturer, CreateManufacturerDTO } from '../equipment/types'
