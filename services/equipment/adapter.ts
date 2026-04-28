import type {
  Equipment,
  CreateEquipmentDTO,
  UpdateEquipmentDTO,
  EquipmentFilters,
  PaginatedResponse,
} from './types'

export interface EquipmentAdapter {
  list(filters: EquipmentFilters): Promise<PaginatedResponse<Equipment>>
  get(id: string): Promise<Equipment>
  create(data: CreateEquipmentDTO): Promise<Equipment>
  update(id: string, data: UpdateEquipmentDTO): Promise<Equipment>
  toggle(id: string): Promise<Equipment>
}
