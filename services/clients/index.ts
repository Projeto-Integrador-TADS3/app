import type { ClientAdapter } from './adapter'
import { mockClientAdapter } from './mock'
import { apiClientAdapter } from './api'

const USE_MOCK = false

export const clientAdapter: ClientAdapter = USE_MOCK
  ? mockClientAdapter
  : apiClientAdapter

export type { Client, CreateClientDTO, UpdateClientDTO } from './types'
