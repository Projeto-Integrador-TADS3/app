import type { ServiceAdapter } from './adapter'
import { mockServiceAdapter } from './mock'
import { apiServiceAdapter } from './api'

const USE_MOCK = false

export const serviceAdapter: ServiceAdapter = USE_MOCK
  ? mockServiceAdapter
  : apiServiceAdapter

export type { Service, CreateServiceDTO, UpdateServiceDTO } from '../equipment/types'
