import { get, post, put, del } from '@/services/api'
import type { Client, CreateClientDTO, UpdateClientDTO } from './types'
import type { ClientAdapter } from './adapter'

export const apiClientAdapter: ClientAdapter = {
  async list(): Promise<Client[]> {
    return await get<Client[]>('/clients')
  },

  async get(id: string): Promise<Client> {
    return await get<Client>(`/clients/${id}`)
  },

  async create(data: CreateClientDTO): Promise<Client> {
    return await post<Client, CreateClientDTO>('/clients', data)
  },

  async update(id: string, data: UpdateClientDTO): Promise<Client> {
    return await put<Client, UpdateClientDTO>(`/clients/${id}`, data)
  },

  async delete(id: string): Promise<void> {
    await del(`/clients/${id}`)
  },
}
