// ========== Equipment ==========

export interface EquipmentPhoto {
  id: string
  uri: string
  isPrimary: boolean
  order: number
}

export interface Equipment {
  id: string
  name: string
  manufacturerId: string
  manufacturer?: Manufacturer
  model: string
  technology: string
  requirement: string
  scope: string
  criticalAnalysisId: string
  criticalAnalysis?: CriticalAnalysis
  photos: EquipmentPhoto[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type CreateEquipmentDTO = Omit<
  Equipment,
  'id' | 'manufacturer' | 'criticalAnalysis' | 'photos' | 'isActive' | 'createdAt' | 'updatedAt'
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
  price: number
  deadlineDays: number
  type: 'Interno' | 'Externo'
  createdAt: string
  updatedAt: string
}

export type CreateServiceDTO = Omit<Service, 'id' | 'createdAt' | 'updatedAt' | 'equipmentId'>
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
}

export type CreateCriticalAnalysisDTO = Omit<CriticalAnalysis, 'id'>

// ========== Pagination ==========

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
