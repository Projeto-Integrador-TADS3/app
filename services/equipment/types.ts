// ========== Equipment ==========

export interface EquipmentPhoto {
  id: string
  uri: string
  isPrimary: boolean
  order: number
}

export interface EquipmentTechnology {
  id?: string
  name: string
  description: string
}

export interface Equipment {
  id: string
  name: string
  manufacturerId: string
  manufacturer?: Manufacturer
  model: string
  /** Mínimo 1. Substitui o antigo campo `technology` (texto rico). */
  technologies: EquipmentTechnology[]
  requirement: string
  scope: string
  criticalAnalysisId: string
  criticalAnalysis?: CriticalAnalysis
  photos: EquipmentPhoto[]
  isActive: boolean
  version?: number
  createdAt: string
  updatedAt: string
}

export type CreateEquipmentDTO = Omit<
  Equipment,
  'id' | 'manufacturer' | 'criticalAnalysis' | 'photos' | 'isActive' | 'version' | 'createdAt' | 'updatedAt'
> & {
  photos: Omit<EquipmentPhoto, 'id'>[]
}

export type UpdateEquipmentDTO = Partial<CreateEquipmentDTO>

export interface EquipmentFilters {
  search?: string
  manufacturerId?: string
  includeInactive?: boolean
  page?: number
  pageSize?: number
}

// ========== Service ==========

export interface Service {
  id: string
  equipmentId: string
  description: string
  /** Campos de valor: omitidos pelo backend para Engenheiro. O app nunca os exibe. */
  price?: number
  basePrice?: number
  financialPrice?: number
  commercialPrice?: number
  commercialWeight?: number
  deadlineDays: number
  type: 'Interno' | 'Externo'
  version?: number
  createdAt: string
  updatedAt: string
}

/** O app não envia campos de valor ao criar/editar serviços. */
export type CreateServiceDTO = Pick<Service, 'description' | 'deadlineDays' | 'type'>
export type UpdateServiceDTO = Partial<CreateServiceDTO>

// ========== Manufacturer ==========

export interface Manufacturer {
  id: string
  name: string
}

export type CreateManufacturerDTO = Omit<Manufacturer, 'id'>

// ========== Critical Analysis ==========

export interface CriticalAnalysis {
  id: string
  title: string
  content: string
  engineerHours: number
  technicianHours: number
  version?: number
  createdAt?: string
  updatedAt?: string | null
}

export type CreateCriticalAnalysisDTO = Pick<
  CriticalAnalysis,
  'title' | 'content' | 'engineerHours' | 'technicianHours'
>

// ========== Pagination ==========

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
