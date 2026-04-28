import type { ServiceAdapter } from './adapter'
import { mockServiceAdapter } from './mock'

const USE_MOCK = true

export const serviceAdapter: ServiceAdapter = USE_MOCK
  ? mockServiceAdapter
  : mockServiceAdapter // swap with apiAdapter when ready

export type { Service, CreateServiceDTO, UpdateServiceDTO } from '../equipment/types'
