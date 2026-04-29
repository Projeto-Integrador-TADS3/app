import type { Manufacturer, CreateManufacturerDTO } from './types'
import type { ManufacturerAdapter } from './adapter'

export const mockManufacturers: Manufacturer[] = [
  { id: '1', name: ' Instrutemp' },
  { id: '2', name: 'WIKA' },
  { id: '3', name: 'Fluke' },
  { id: '4', name: 'Omega Engineering' },
  { id: '5', name: 'Amprobe' },
]

let nextId = 6

export const mockManufacturerAdapter: ManufacturerAdapter = {
  async list(): Promise<Manufacturer[]> {
    return [...mockManufacturers].sort((a, b) =>
      a.name.localeCompare(b.name),
    )
  },

  async create(data: CreateManufacturerDTO): Promise<Manufacturer> {
    const exists = mockManufacturers.some(
      (m) => m.name.toLowerCase() === data.name.toLowerCase().trim(),
    )
    if (exists) throw new Error('Fabricante já cadastrado')

    const manufacturer: Manufacturer = {
      id: String(nextId++),
      name: data.name.trim(),
    }
    mockManufacturers.push(manufacturer)
    return { ...manufacturer }
  },
}
