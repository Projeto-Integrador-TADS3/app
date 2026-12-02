// ========== Equipment ==========

export interface EquipmentPhoto {
  id: string
  uri: string
  isPrimary: boolean
  order: number
}

export interface EquipmentTechnology {
  id?: string
  /** Tecnologia do catálogo. */
  technologyId?: string | null
  name: string
  /** Escopo desta tecnologia no equipamento (HTML). */
  scope: string
}

/** Todo equipamento é de Ensaio ou de Calibração. */
export type EquipmentType = 'Ensaio' | 'Calibracao'

export interface Equipment {
  id: string
  name: string
  manufacturerId: string
  manufacturer?: Manufacturer
  model: string
  type: EquipmentType
  /** Acreditado: a proposta recebe o selo Anatel automaticamente. */
  isAccredited: boolean
  /** Equipamento de origem, quando esta instância nasceu de uma alteração feita no serviço. */
  sourceEquipmentId?: string | null
  /** Mínimo 1. Cada tecnologia vem do catálogo e tem o seu escopo. */
  technologies: EquipmentTechnology[]
  photos: EquipmentPhoto[]
  isActive: boolean
  version?: number
  createdAt: string
  updatedAt: string
}

export type CreateEquipmentDTO = Omit<
  Equipment,
  'id' | 'manufacturer' | 'sourceEquipmentId' | 'photos' | 'isActive' | 'version' | 'createdAt' | 'updatedAt'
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
  equipmentName: string
  /** Identificação do serviço: "Ensaio de {tecnologia} — {equipamento}". */
  label: string
  technologyId: string | null
  technologyName: string
  /** Equipamento acreditado: selo Anatel. */
  isAccredited: boolean
  engineerHours: number
  technicianHours: number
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
export type CreateServiceDTO = Pick<
  Service,
  'technologyName' | 'deadlineDays' | 'type' | 'engineerHours' | 'technicianHours'
>
export type UpdateServiceDTO = Partial<CreateServiceDTO>

// ========== Manufacturer ==========

export interface Manufacturer {
  id: string
  name: string
}

export type CreateManufacturerDTO = Omit<Manufacturer, 'id'>

// ========== Pagination ==========

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
