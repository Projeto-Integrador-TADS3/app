import { get, post } from '@/services/api'
import type { CriticalAnalysis, CreateCriticalAnalysisDTO } from './types'
import type { CriticalAnalysisAdapter } from './adapter'

type RawCriticalAnalysis = {
  id: string
  title: string
  content: string
  engineerHours?: number | string | null
  technicianHours?: number | string | null
  version?: number
  createdAt?: string
  updatedAt?: string | null
}

function toHours(value: number | string | null | undefined): number {
  const n = typeof value === 'string' ? parseFloat(value) : value
  return typeof n === 'number' && Number.isFinite(n) ? n : 0
}

function adaptCriticalAnalysis(raw: RawCriticalAnalysis): CriticalAnalysis {
  return {
    id: raw.id,
    title: raw.title,
    content: raw.content,
    engineerHours: toHours(raw.engineerHours),
    technicianHours: toHours(raw.technicianHours),
    version: raw.version,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

export const apiCriticalAnalysisAdapter: CriticalAnalysisAdapter = {
  async list(): Promise<CriticalAnalysis[]> {
    const data = await get<RawCriticalAnalysis[]>('/criticalanalyses')
    return data.map(adaptCriticalAnalysis)
  },

  async create(data: CreateCriticalAnalysisDTO): Promise<CriticalAnalysis> {
    const response = await post<RawCriticalAnalysis, CreateCriticalAnalysisDTO>('/criticalanalyses', {
      title: data.title,
      content: data.content,
      engineerHours: data.engineerHours,
      technicianHours: data.technicianHours,
    })
    return adaptCriticalAnalysis(response)
  },
}
