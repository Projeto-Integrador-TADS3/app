import type { CriticalAnalysis, CreateCriticalAnalysisDTO } from './types'
import type { CriticalAnalysisAdapter } from './adapter'

export const mockCriticalAnalyses: CriticalAnalysis[] = [
  {
    id: '1',
    title: 'Risco elétrico padrão',
    content: '<p>Risco baixo de uso indevido, com necessidade de inspeção antes de cada calibração.</p>',
    engineerHours: 4,
    technicianHours: 2,
    version: 1,
  },
  {
    id: '2',
    title: 'Risco de sobrepressão',
    content: '<p>Risco moderado por sobrepressão; manter dentro da faixa nominal e inspecionar conexões.</p>',
    engineerHours: 6,
    technicianHours: 3.5,
    version: 1,
  },
  {
    id: '3',
    title: 'Risco de manuseio elétrico',
    content: '<p>Risco baixo, restrito a manuseio elétrico e validação de pontas de prova antes do uso.</p>',
    engineerHours: 2,
    technicianHours: 1,
    version: 1,
  },
]

let nextId = 4

export const mockCriticalAnalysisAdapter: CriticalAnalysisAdapter = {
  async list(): Promise<CriticalAnalysis[]> {
    return [...mockCriticalAnalyses].sort((a, b) => a.title.localeCompare(b.title))
  },

  async create(data: CreateCriticalAnalysisDTO): Promise<CriticalAnalysis> {
    const analysis: CriticalAnalysis = {
      id: String(nextId++),
      title: data.title.trim(),
      content: data.content.trim(),
      engineerHours: data.engineerHours,
      technicianHours: data.technicianHours,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
    mockCriticalAnalyses.push(analysis)
    return { ...analysis }
  },
}
