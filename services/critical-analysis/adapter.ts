import type { CriticalAnalysis, CreateCriticalAnalysisDTO } from './types'

export interface CriticalAnalysisAdapter {
  list(): Promise<CriticalAnalysis[]>
  create(data: CreateCriticalAnalysisDTO): Promise<CriticalAnalysis>
}
