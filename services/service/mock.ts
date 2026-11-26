import type {
  Service,
  CreateServiceDTO,
  UpdateServiceDTO,
} from './types'
import type { ServiceAdapter } from './adapter'

let services: Service[] = [
  {
    id: 's1',
    equipmentId: '1',
    description: 'Calibração completa do torqueímetro',
    version: 1,
    deadlineDays: 5,
    type: 'Interno',
    createdAt: '2026-01-20T10:00:00Z',
    updatedAt: '2026-01-20T10:00:00Z',
  },
  {
    id: 's2',
    equipmentId: '1',
    description: 'Ensaio de repetitividade',
    version: 1,
    deadlineDays: 3,
    type: 'Interno',
    createdAt: '2026-01-20T10:00:00Z',
    updatedAt: '2026-01-20T10:00:00Z',
  },
  {
    id: 's3',
    equipmentId: '1',
    description: 'Certificação INMETRO',
    version: 1,
    deadlineDays: 15,
    type: 'Externo',
    createdAt: '2026-02-01T10:00:00Z',
    updatedAt: '2026-02-01T10:00:00Z',
  },
]

let nextId = 4

export const mockServiceAdapter: ServiceAdapter = {
  async list(equipmentId: string): Promise<Service[]> {
    return services.filter((s) => s.equipmentId === equipmentId)
  },

  async get(id: string): Promise<Service> {
    const service = services.find((s) => s.id === id)
    if (!service) throw new Error('Serviço não encontrado')
    return { ...service }
  },

  async create(equipmentId: string, data: CreateServiceDTO): Promise<Service> {
    const now = new Date().toISOString()
    const service: Service = {
      id: `s${nextId++}`,
      equipmentId,
      description: data.description,
      deadlineDays: data.deadlineDays,
      type: data.type,
      createdAt: now,
      updatedAt: now,
    }
    services.unshift(service)
    return { ...service }
  },

  async update(id: string, data: UpdateServiceDTO): Promise<Service> {
    const index = services.findIndex((s) => s.id === id)
    if (index === -1) throw new Error('Serviço não encontrado')

    services[index] = {
      ...services[index],
      ...data,
      version: (services[index].version ?? 1) + 1,
      updatedAt: new Date().toISOString(),
    }
    return { ...services[index] }
  },
}
