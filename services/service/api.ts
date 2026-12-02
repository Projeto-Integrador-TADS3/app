import { get, post, put } from '@/services/api'
import type { Service, CreateServiceDTO, UpdateServiceDTO } from './types'
import type { ServiceAdapter } from './adapter'

const SERVICE_TYPE_MAP = { Interno: 1, Externo: 2 } as const
const SERVICE_TYPE_REVERSE = { 1: 'Interno', 2: 'Externo' } as const

type ServiceResponse = {
  id: string
  equipmentId: string
  equipmentName?: string
  label?: string
  technologyId?: string | null
  technologyName?: string
  isAccredited?: boolean
  engineerHours?: number
  technicianHours?: number
  deadlineDays: number
  type: number | string
  version?: number
  createdAt?: string
  updatedAt?: string | null
  // Campos de valor (price, basePrice, ...) são omitidos para Engenheiro e
  // ignorados pelo app de propósito.
}

function mapType(type: number | string): 'Interno' | 'Externo' {
  if (type === 'Interno' || type === 'Externo') return type
  return SERVICE_TYPE_REVERSE[Number(type) as keyof typeof SERVICE_TYPE_REVERSE] ?? 'Externo'
}

function mapService(svc: ServiceResponse): Service {
  const now = new Date().toISOString()
  return {
    id: svc.id,
    equipmentId: svc.equipmentId,
    equipmentName: svc.equipmentName ?? '',
    label: svc.label ?? '',
    technologyId: svc.technologyId ?? null,
    technologyName: svc.technologyName ?? '',
    isAccredited: Boolean(svc.isAccredited),
    engineerHours: svc.engineerHours ?? 0,
    technicianHours: svc.technicianHours ?? 0,
    deadlineDays: svc.deadlineDays,
    type: mapType(svc.type),
    version: svc.version,
    createdAt: svc.createdAt ?? now,
    updatedAt: svc.updatedAt ?? svc.createdAt ?? now,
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
      technologyName: data.technologyName,
      deadlineDays: data.deadlineDays,
      type: SERVICE_TYPE_MAP[data.type],
      engineerHours: data.engineerHours,
      technicianHours: data.technicianHours,
    })
    return mapService(response)
  },

  async update(id: string, data: UpdateServiceDTO): Promise<Service> {
    // Sem campos de valor: o app nunca envia preço.
    const body: Record<string, unknown> = {}
    if (data.technologyName !== undefined) body.technologyName = data.technologyName
    if (data.engineerHours !== undefined) body.engineerHours = data.engineerHours
    if (data.technicianHours !== undefined) body.technicianHours = data.technicianHours
    if (data.deadlineDays !== undefined) body.deadlineDays = data.deadlineDays
    if (data.type) body.type = SERVICE_TYPE_MAP[data.type]
    const response = await put<ServiceResponse>(`/services/${id}`, body)
    return mapService(response)
  },
}
