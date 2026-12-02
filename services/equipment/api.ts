import { apiClient, get, post, put, patch, del } from '@/services/api'
import type {
  Equipment,
  CreateEquipmentDTO,
  UpdateEquipmentDTO,
  EquipmentFilters,
  PaginatedResponse,
  EquipmentPhoto,
  EquipmentTechnology,
  EquipmentType,
} from './types'
import type { EquipmentAdapter } from './adapter'

type RawEquipmentTechnology = {
  id: string
  technologyId?: string | null
  name: string
  scope?: string | null
}

type RawEquipment = {
  id: string
  name: string
  manufacturerId: string
  manufacturerName?: string
  model: string
  type?: number | string
  isAccredited?: boolean
  sourceEquipmentId?: string | null
  technologies?: RawEquipmentTechnology[]
  isActive: boolean
  version?: number
  createdAt?: string
  updatedAt?: string | null
}

type RawEquipmentPhoto = {
  id: string
  url: string
  isPrimary: boolean
  order: number
}

function adaptPhoto(raw: RawEquipmentPhoto): EquipmentPhoto {
  return {
    id: raw.id,
    uri: raw.url,
    isPrimary: raw.isPrimary,
    order: raw.order,
  }
}

function adaptTechnologies(raw: RawEquipment): EquipmentTechnology[] {
  return (raw.technologies ?? []).map((t) => ({
    id: t.id,
    technologyId: t.technologyId ?? null,
    name: t.name,
    scope: t.scope ?? '',
  }))
}

const EQUIPMENT_TYPE_MAP = { Ensaio: 1, Calibracao: 2 } as const

function adaptType(type: number | string | undefined): EquipmentType {
  return type === 'Calibracao' || Number(type) === 2 ? 'Calibracao' : 'Ensaio'
}

function adaptEquipment(raw: RawEquipment & { photos?: RawEquipmentPhoto[] }): Equipment {
  const now = new Date().toISOString()
  return {
    id: raw.id,
    name: raw.name,
    manufacturerId: raw.manufacturerId,
    manufacturer: raw.manufacturerName
      ? { id: raw.manufacturerId, name: raw.manufacturerName }
      : undefined,
    model: raw.model,
    type: adaptType(raw.type),
    isAccredited: Boolean(raw.isAccredited),
    sourceEquipmentId: raw.sourceEquipmentId ?? null,
    technologies: adaptTechnologies(raw),
    isActive: raw.isActive,
    version: raw.version,
    photos: (raw.photos ?? []).map(adaptPhoto),
    createdAt: raw.createdAt ?? now,
    updatedAt: raw.updatedAt ?? raw.createdAt ?? now,
  }
}

function toTechnologiesPayload(technologies: EquipmentTechnology[] = []) {
  return technologies.map((t) => ({
    technologyId: t.technologyId ?? null,
    name: t.name.trim(),
    scope: t.scope,
  }))
}

async function uploadPhotoRaw(
  equipmentId: string,
  uri: string,
  isPrimary: boolean,
): Promise<RawEquipmentPhoto> {
  const filename = uri.split('/').pop() || 'photo.jpg'
  const ext = filename.split('.').pop()?.toLowerCase()
  const type =
    ext === 'png' ? 'image/png'
    : ext === 'webp' ? 'image/webp'
    : 'image/jpeg'

  const formData = new FormData()
  formData.append('file', { uri, name: filename, type } as any)
  formData.append('isPrimary', String(isPrimary))

  const res = await apiClient.post<RawEquipmentPhoto>(
    `/equipment/${equipmentId}/photos`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  )
  return res.data
}

export const apiEquipmentAdapter: EquipmentAdapter = {
  async list(filters: EquipmentFilters): Promise<PaginatedResponse<Equipment>> {
    const params: Record<string, string | boolean | number | undefined> = {}
    if (filters.search) params.search = filters.search
    if (filters.manufacturerId) params.manufacturerId = filters.manufacturerId
    if (filters.includeInactive) params.includeInactive = true

    const data = await get<RawEquipment[]>('/equipment', params)
    const equipments = data.map(adaptEquipment)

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
    const data = await get<RawEquipment & { photos?: RawEquipmentPhoto[] }>(`/equipment/${id}`)
    return adaptEquipment(data)
  },

  async create(data: CreateEquipmentDTO): Promise<Equipment> {
    const eq = await post<RawEquipment>('/equipment', {
      name: data.name,
      manufacturerId: data.manufacturerId,
      model: data.model,
      type: EQUIPMENT_TYPE_MAP[data.type],
      isAccredited: data.isAccredited,
      technologies: toTechnologiesPayload(data.technologies),
      isActive: true,
    })

    for (let i = 0; i < data.photos.length; i++) {
      const p = data.photos[i]
      await uploadPhotoRaw(eq.id, p.uri, p.isPrimary)
    }

    return this.get(eq.id)
  },

  async update(id: string, data: UpdateEquipmentDTO): Promise<Equipment> {
    const current = await this.get(id)
    const desired = data.photos ?? []
    const desiredUrls = new Set(desired.map((p) => p.uri))

    // 1. DELETE photos that are no longer desired.
    for (const c of current.photos) {
      if (!desiredUrls.has(c.uri)) {
        await del(`/equipment/${id}/photos/${c.id}`)
      }
    }

    // 2. PUT/JSON fields update. Tecnologia sem `technologyId` é procurada pelo nome
    // no catálogo (e criada se não existir); as que não forem enviadas são removidas.
    // `isActive` é enviado explicitamente para não reativar um equipamento inativo.
    await put<RawEquipment>(`/equipment/${id}`, {
      name: data.name ?? current.name,
      manufacturerId: data.manufacturerId ?? current.manufacturerId,
      model: data.model ?? current.model,
      type: EQUIPMENT_TYPE_MAP[data.type ?? current.type],
      isAccredited: data.isAccredited ?? current.isAccredited,
      technologies: toTechnologiesPayload(data.technologies ?? current.technologies),
      isActive: current.isActive,
    })

    // 3. POST local-URI photos (file:// or content://) that aren't yet uploaded.
    for (let i = 0; i < desired.length; i++) {
      const d = desired[i]
      if (d.uri.startsWith('file://') || d.uri.startsWith('content://')) {
        await uploadPhotoRaw(id, d.uri, d.isPrimary)
      } else {
        // Existing server photo — apply promote/reorder diffs.
        const existing = current.photos.find((c) => c.uri === d.uri)
        if (!existing) continue
        if (d.isPrimary && !existing.isPrimary) {
          await patch(`/equipment/${id}/photos/${existing.id}/promote`)
        }
        if (d.order !== existing.order) {
          await patch(`/equipment/${id}/photos/${existing.id}/reorder`, { order: d.order })
        }
      }
    }

    return this.get(id)
  },

  async toggle(id: string): Promise<Equipment> {
    const response = await patch<RawEquipment & { photos?: RawEquipmentPhoto[] }>(
      `/equipment/${id}/toggle`
    )
    return adaptEquipment(response)
  },
}
