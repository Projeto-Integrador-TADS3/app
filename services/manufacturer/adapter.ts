import type { Manufacturer, CreateManufacturerDTO } from './types'

export interface ManufacturerAdapter {
  list(): Promise<Manufacturer[]>
  create(data: CreateManufacturerDTO): Promise<Manufacturer>
}
