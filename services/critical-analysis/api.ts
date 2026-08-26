import { get, post } from '@/services/api'
import type { CriticalAnalysis, CreateCriticalAnalysisDTO } from './types'
import type { CriticalAnalysisAdapter } from './adapter'

export const apiCriticalAnalysisAdapter: CriticalAnalysisAdapter = {
  async list(): Promise<CriticalAnalysis[]> {
    return await get<CriticalAnalysis[]>('/criticalanalyses')
  },

  async create(data: CreateCriticalAnalysisDTO): Promise<CriticalAnalysis> {
    return await post<CriticalAnalysis, CreateCriticalAnalysisDTO>('/criticalanalyses', data)
  },
}
