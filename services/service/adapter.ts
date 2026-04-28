import type {
  Service,
  CreateServiceDTO,
  UpdateServiceDTO,
} from './types'

export interface ServiceAdapter {
  list(equipmentId: string): Promise<Service[]>
  get(id: string): Promise<Service>
  create(equipmentId: string, data: CreateServiceDTO): Promise<Service>
  update(id: string, data: UpdateServiceDTO): Promise<Service>
}
