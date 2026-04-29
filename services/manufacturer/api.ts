import { get, post } from '@/services/api'
import type { Manufacturer, CreateManufacturerDTO } from './types'
import type { ManufacturerAdapter } from './adapter'

export const apiManufacturerAdapter: ManufacturerAdapter = {
  async list(): Promise<Manufacturer[]> {
    return await get<Manufacturer[]>('/manufacturers')
  },

  async create(data: CreateManufacturerDTO): Promise<Manufacturer> {
    return await post<Manufacturer, CreateManufacturerDTO>('/manufacturers', data)
  },
}
