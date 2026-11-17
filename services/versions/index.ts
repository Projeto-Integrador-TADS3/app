import type { VersionAdapter } from './adapter'
import { mockVersionAdapter } from './mock'
import { apiVersionAdapter } from './api'

const USE_MOCK = false

export const versionAdapter: VersionAdapter = USE_MOCK
  ? mockVersionAdapter
  : apiVersionAdapter

export * from './types'
