import type { CriticalAnalysisAdapter } from './adapter'
import { mockCriticalAnalysisAdapter } from './mock'
import { apiCriticalAnalysisAdapter } from './api'

const USE_MOCK = false

export const criticalAnalysisAdapter: CriticalAnalysisAdapter = USE_MOCK
  ? mockCriticalAnalysisAdapter
  : apiCriticalAnalysisAdapter

export type { CriticalAnalysis, CreateCriticalAnalysisDTO } from '../equipment/types'
