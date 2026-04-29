import { get, post, put } from '@/services/api'
import type { Service, CreateServiceDTO, UpdateServiceDTO } from './types'
import type { ServiceAdapter } from './adapter'

const SERVICE_TYPE_MAP = { Interno: 1, Externo: 2 } as const
const SERVICE_TYPE_REVERSE = { 1: 'Interno', 2: 'Externo' } as const

type ServiceResponse = {
  id: string
  equipmentId: string
  description: string
  price: number
  deadlineDays: number
  type: number
}

function mapService(svc: ServiceResponse): Service {
  return {
    id: svc.id,
    equipmentId: svc.equipmentId,
    description: svc.description,
    price: svc.price,
    deadlineDays: svc.deadlineDays,
    type: SERVICE_TYPE_REVERSE[svc.type as keyof typeof SERVICE_TYPE_REVERSE] as 'Interno' | 'Externo',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export const apiServiceAdapter: ServiceAdapter = {
  async list(equipmentId: string): Promise<Service[]> {
    const data = await get<ServiceResponse[]>('/services', { equipmentId })
    return data.map(mapService)
  },

  async get(id: string): Promise<Service> {
    const data = await get<ServiceResponse>(`/services/${id}`)
    return mapService(data)
  },

  async create(equipmentId: string, data: CreateServiceDTO): Promise<Service> {
    const response = await post<ServiceResponse>('/services', {
      equipmentId,
      description: data.description,
      price: data.price,
      deadlineDays: data.deadlineDays,
      type: SERVICE_TYPE_MAP[data.type],
    })
    return mapService(response)
  },

  async update(id: string, data: UpdateServiceDTO): Promise<Service> {
    const body: Record<string, unknown> = { ...data }
    if (data.type) body.type = SERVICE_TYPE_MAP[data.type]
    const response = await put<ServiceResponse>(`/services/${id}`, body)
    return mapService(response)
  },
}
