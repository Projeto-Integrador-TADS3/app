import type { Client, CreateClientDTO, UpdateClientDTO } from './types'

export interface ClientAdapter {
  list(): Promise<Client[]>
  get(id: string): Promise<Client>
  create(data: CreateClientDTO): Promise<Client>
  update(id: string, data: UpdateClientDTO): Promise<Client>
  delete(id: string): Promise<void>
}
