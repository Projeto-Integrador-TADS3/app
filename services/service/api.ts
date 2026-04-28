import { get, post, put } from '@/services/api'
import type { Service, CreateServiceDTO, UpdateServiceDTO } from './types'
import type { ServiceAdapter } from './adapter'

export const apiServiceAdapter: ServiceAdapter = {
  async list(equipmentId: string): Promise<Service[]> {
    const data = await get<
      { id: string; equipmentId: string; description: string; price: number; deadlineDays: number; type: string }[]
    >('/services', { equipmentId })

    return data.map((svc) => ({
      id: svc.id,
      equipmentId: svc.equipmentId,
      description: svc.description,
      price: svc.price,
      deadlineDays: svc.deadlineDays,
      type: svc.type as 'Interno' | 'Externo',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))
  },

  async get(id: string): Promise<Service> {
    const data = await get<{
      id: string; equipmentId: string; description: string; price: number; deadlineDays: number; type: string
    }>(`/services/${id}`)

    return {
      id: data.id,
      equipmentId: data.equipmentId,
      description: data.description,
      price: data.price,
      deadlineDays: data.deadlineDays,
      type: data.type as 'Interno' | 'Externo',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },

  async create(equipmentId: string, data: CreateServiceDTO): Promise<Service> {
    const response = await post<{
      id: string; equipmentId: string; description: string; price: number; deadlineDays: number; type: string
    }>('/services', {
      equipmentId,
      description: data.description,
      price: data.price,
      deadlineDays: data.deadlineDays,
      type: data.type,
    })

    return {
      id: response.id,
      equipmentId: response.equipmentId,
      description: response.description,
      price: response.price,
      deadlineDays: response.deadlineDays,
      type: response.type as 'Interno' | 'Externo',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },

  async update(id: string, data: UpdateServiceDTO): Promise<Service> {
    const response = await put<{
      id: string; equipmentId: string; description: string; price: number; deadlineDays: number; type: string
    }>(`/services/${id}`, data)

    return {
      id: response.id,
      equipmentId: response.equipmentId,
      description: response.description,
      price: response.price,
      deadlineDays: response.deadlineDays,
      type: response.type as 'Interno' | 'Externo',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },
}
