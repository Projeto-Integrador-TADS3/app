import type {
  Equipment,
  CreateEquipmentDTO,
  UpdateEquipmentDTO,
  EquipmentFilters,
  PaginatedResponse,
  EquipmentPhoto,
  Manufacturer,
  CriticalAnalysis,
} from './types'
import type { EquipmentAdapter } from './adapter'
import { mockManufacturers } from '@/services/manufacturer/mock'
import { mockCriticalAnalyses } from '@/services/critical-analysis/mock'

let equipments: Equipment[] = [
  {
    id: '1',
    name: 'Torqueímetro Digital',
    manufacturerId: '1',
    manufacturer: mockManufacturers.find((m: Manufacturer) => m.id === '1'),
    model: 'TQ-500',
    technologies: [
      { id: 't1', name: 'Principal', description: '<p>Instrumentação Mecânica</p>' },
      { id: 't2', name: 'Torque dinâmico', description: '<p>Medição de torque em regime dinâmico.</p>' },
    ],
    version: 2,
    requirement: 'Calibração anual obrigatória',
    scope: '<p>Torqueímetro digital com display LCD, faixa de 2 a 500 Nm, resolução 0,1 Nm.</p>',
    criticalAnalysisId: '1',
    criticalAnalysis: mockCriticalAnalyses.find((a: CriticalAnalysis) => a.id === '1'),
    photos: [],
    isActive: true,
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Manômetro Calibrado',
    manufacturerId: '2',
    manufacturer: mockManufacturers.find((m: Manufacturer) => m.id === '2'),
    model: 'MN-200',
    technologies: [
      { id: 't3', name: 'Principal', description: '<p>Instrumentação de Pressão</p>' },
    ],
    version: 1,
    requirement: 'Verificação semestral',
    scope: '<p>Manômetro com range 0-200 bar, classe 0,5, conexão 1/2 BSP.</p>',
    criticalAnalysisId: '2',
    criticalAnalysis: mockCriticalAnalyses.find((a: CriticalAnalysis) => a.id === '2'),
    photos: [],
    isActive: true,
    createdAt: '2026-02-10T14:00:00Z',
    updatedAt: '2026-02-10T14:00:00Z',
  },
  {
    id: '3',
    name: 'Multímetro de Precisão',
    manufacturerId: '3',
    manufacturer: mockManufacturers.find((m: Manufacturer) => m.id === '3'),
    model: 'MM-8000',
    technologies: [
      { id: 't4', name: 'Principal', description: '<p>Instrumentação Elétrica</p>' },
    ],
    version: 1,
    requirement: 'Calibração trimestral',
    scope: '<p>Multímetro digital de bancada, 6,5 dígitos, medição de Tensão/Corrente/Resistência.</p>',
    criticalAnalysisId: '3',
    criticalAnalysis: mockCriticalAnalyses.find((a: CriticalAnalysis) => a.id === '3'),
    photos: [],
    isActive: false,
    createdAt: '2026-03-05T09:00:00Z',
    updatedAt: '2026-03-05T09:00:00Z',
  },
]

let nextId = 4

export const mockEquipmentAdapter: EquipmentAdapter = {
  async list(filters: EquipmentFilters): Promise<PaginatedResponse<Equipment>> {
    const page = filters.page ?? 1
    const pageSize = filters.pageSize ?? 20

    let filtered = [...equipments]

    if (!filters.includeInactive) {
      filtered = filtered.filter((e) => e.isActive)
    }

    if (filters.search) {
      const search = filters.search.toLowerCase()
      filtered = filtered.filter(
        (e) =>
          e.name.toLowerCase().includes(search) ||
          e.model.toLowerCase().includes(search),
      )
    }

    if (filters.manufacturerId) {
      filtered = filtered.filter(
        (e) => e.manufacturerId === filters.manufacturerId,
      )
    }

    const total = filtered.length
    const totalPages = Math.ceil(total / pageSize)
    const start = (page - 1) * pageSize
    const data = filtered.slice(start, start + pageSize)

    return { data, total, page, pageSize, totalPages }
  },

  async get(id: string): Promise<Equipment> {
    const equipment = equipments.find((e) => e.id === id)
    if (!equipment) throw new Error('Equipamento não encontrado')
    return { ...equipment }
  },

  async create(data: CreateEquipmentDTO): Promise<Equipment> {
    const now = new Date().toISOString()
    const manufacturer = mockManufacturers.find(
      (m: Manufacturer) => m.id === data.manufacturerId,
    )
    const criticalAnalysis = mockCriticalAnalyses.find(
      (a: CriticalAnalysis) => a.id === data.criticalAnalysisId,
    )
    const equipment: Equipment = {
      id: String(nextId++),
      name: data.name,
      manufacturerId: data.manufacturerId,
      manufacturer,
      model: data.model,
      technologies: data.technologies.map((t, i) => ({
        ...t,
        id: t.id ?? `tech-${nextId}-${i}`,
      })),
      requirement: data.requirement,
      scope: data.scope,
      criticalAnalysisId: data.criticalAnalysisId,
      criticalAnalysis,
      photos: data.photos.map((p, index) => ({
        ...p,
        id: `photo-${nextId}-${index}`,
      })),
      isActive: true,
      version: 1,
      createdAt: now,
      updatedAt: now,
    }
    equipments.unshift(equipment)
    return { ...equipment }
  },

  async update(
    id: string,
    data: UpdateEquipmentDTO,
  ): Promise<Equipment> {
    const index = equipments.findIndex((e) => e.id === id)
    if (index === -1) throw new Error('Equipamento não encontrado')

    const updated: Equipment = {
      ...equipments[index],
      ...data,
      photos: data.photos
        ? data.photos.map((p, i) => ({
            ...p,
            id:
              'id' in p
                ? (p as EquipmentPhoto).id
                : `photo-${id}-${Date.now()}-${i}`,
          }))
        : equipments[index].photos,
      technologies: data.technologies
        ? data.technologies.map((t, i) => ({
            ...t,
            id: t.id ?? `tech-${id}-${Date.now()}-${i}`,
          }))
        : equipments[index].technologies,
      version: (equipments[index].version ?? 1) + 1,
      updatedAt: new Date().toISOString(),
    }
    if (data.manufacturerId) {
      updated.manufacturer = mockManufacturers.find(
        (m: Manufacturer) => m.id === data.manufacturerId,
      )
    }
    if (data.criticalAnalysisId) {
      updated.criticalAnalysis = mockCriticalAnalyses.find(
        (a: CriticalAnalysis) => a.id === data.criticalAnalysisId,
      )
    }
    equipments[index] = updated
    return { ...updated }
  },

  async toggle(id: string): Promise<Equipment> {
    const index = equipments.findIndex((e) => e.id === id)
    if (index === -1) throw new Error('Equipamento não encontrado')

    equipments[index] = {
      ...equipments[index],
      isActive: !equipments[index].isActive,
      updatedAt: new Date().toISOString(),
    }
    return { ...equipments[index] }
  },
}
