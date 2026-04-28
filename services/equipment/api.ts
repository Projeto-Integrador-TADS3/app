import { get, post, put, patch } from '@/services/api'
import type {
  Equipment,
  CreateEquipmentDTO,
  UpdateEquipmentDTO,
  EquipmentFilters,
  PaginatedResponse,
} from './types'
import type { EquipmentAdapter } from './adapter'

export const apiEquipmentAdapter: EquipmentAdapter = {
  async list(filters: EquipmentFilters): Promise<PaginatedResponse<Equipment>> {
    const params: Record<string, string | boolean | number | undefined> = {}
    if (filters.search) params.search = filters.search
    if (filters.manufacturerId) params.manufacturerId = filters.manufacturerId
    if (filters.includeInactive) params.includeInactive = true

    const data = await get<
      { id: string; name: string; manufacturerId: string; model: string; requirement: string; scope: string; isActive: boolean }[]
    >('/equipment', params)

    const equipments: Equipment[] = data.map((eq) => ({
      id: eq.id,
      name: eq.name,
      manufacturerId: eq.manufacturerId,
      model: eq.model,
      requirement: eq.requirement,
      scope: eq.scope,
      isActive: eq.isActive,
      photos: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))

    const page = filters.page ?? 1
    const pageSize = filters.pageSize ?? 20
    const total = equipments.length

    return {
      data: equipments,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    }
  },

  async get(id: string): Promise<Equipment> {
    const data = await get<{
      id: string; name: string; manufacturerId: string; model: string; requirement: string; scope: string; isActive: boolean
    }>(`/equipment/${id}`)

    return {
      id: data.id,
      name: data.name,
      manufacturerId: data.manufacturerId,
      model: data.model,
      requirement: data.requirement,
      scope: data.scope,
      isActive: data.isActive,
      photos: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },

  async create(data: CreateEquipmentDTO): Promise<Equipment> {
    const response = await post<{
      id: string; name: string; manufacturerId: string; model: string; requirement: string; scope: string; isActive: boolean
    }>('/equipment', {
      name: data.name,
      manufacturerId: data.manufacturerId,
      model: data.model,
      requirement: data.requirement,
      scope: data.scope,
      isActive: true,
    })

    return {
      id: response.id,
      name: response.name,
      manufacturerId: response.manufacturerId,
      model: response.model,
      requirement: response.requirement,
      scope: response.scope,
      isActive: response.isActive,
      photos: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },

  async update(id: string, data: UpdateEquipmentDTO): Promise<Equipment> {
    const response = await put<{
      id: string; name: string; manufacturerId: string; model: string; requirement: string; scope: string; isActive: boolean
    }>(`/equipment/${id}`, {
      name: data.name,
      manufacturerId: data.manufacturerId,
      model: data.model,
      requirement: data.requirement,
      scope: data.scope,
    })

    return {
      id: response.id,
      name: response.name,
      manufacturerId: response.manufacturerId,
      model: response.model,
      requirement: response.requirement,
      scope: response.scope,
      isActive: response.isActive,
      photos: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },

  async toggle(id: string): Promise<Equipment> {
    const response = await patch<{
      id: string; name: string; manufacturerId: string; model: string; requirement: string; scope: string; isActive: boolean
    }>(`/equipment/${id}/toggle`)

    return {
      id: response.id,
      name: response.name,
      manufacturerId: response.manufacturerId,
      model: response.model,
      requirement: response.requirement,
      scope: response.scope,
      isActive: response.isActive,
      photos: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },
}
