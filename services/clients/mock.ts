import type { Client, CreateClientDTO, UpdateClientDTO } from './types'
import type { ClientAdapter } from './adapter'

let clients: Client[] = [
  {
    id: 'c1',
    name: 'Petrobrás S.A.',
    cnpj: '33.000.167/0001-01',
    email: 'contato@petrobras.com.br',
    phone: '(21) 3224-0000',
    address: 'Av. República do Chile 65, Rio de Janeiro - RJ',
  },
  {
    id: 'c2',
    name: 'Vale S.A.',
    cnpj: '33.592.510/0001-54',
    email: 'contato@vale.com',
    phone: '(31) 3230-0000',
    address: 'Av. Graça Aranha 26, Belo Horizonte - MG',
  },
]

let nextId = 3

export const mockClientAdapter: ClientAdapter = {
  async list(): Promise<Client[]> {
    return [...clients]
  },

  async get(id: string): Promise<Client> {
    const client = clients.find((c) => c.id === id)
    if (!client) throw new Error('Cliente não encontrado')
    return { ...client }
  },

  async create(data: CreateClientDTO): Promise<Client> {
    const client: Client = {
      id: `c${nextId++}`,
      ...data,
    }
    clients.unshift(client)
    return { ...client }
  },

  async update(id: string, data: UpdateClientDTO): Promise<Client> {
    const index = clients.findIndex((c) => c.id === id)
    if (index === -1) throw new Error('Cliente não encontrado')

    clients[index] = { ...clients[index], ...data }
    return { ...clients[index] }
  },

  async delete(id: string): Promise<void> {
    const index = clients.findIndex((c) => c.id === id)
    if (index === -1) throw new Error('Cliente não encontrado')
    clients.splice(index, 1)
  },
}
