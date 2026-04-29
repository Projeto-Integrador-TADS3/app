export interface Client {
  id: string
  name: string
  cnpj: string
  email: string
  phone: string
  address: string
}

export type CreateClientDTO = Omit<Client, 'id'>
export type UpdateClientDTO = Partial<CreateClientDTO>
