import type { Session } from '@/contexts/auth-context'
import type { SignInRequest } from '@/services/api/auth'

// Mock users database
const MOCK_USERS = [
  {
    cpf: '123.456.789-09',
    cleanCpf: '12345678909',
    password: '123456',
    user: { id: '1', name: 'Carlos Engenheiro', cpf: '123.456.789-09' },
  },
  {
    cpf: '987.654.321-00',
    cleanCpf: '98765432100',
    password: '123456',
    user: { id: '2', name: 'Admin Sistema', cpf: '987.654.321-00' },
  },
]

function cleanCPF(cpf: string): string {
  return cpf.replace(/\D/g, '')
}

export const mockAuth = {
  async signIn(credentials: SignInRequest): Promise<Session> {
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 500))

    const inputCpf = cleanCPF(credentials.cpf)

    const found = MOCK_USERS.find(
      (u) => u.cleanCpf === inputCpf && u.password === credentials.password,
    )

    if (!found) {
      throw new Error('CPF ou senha inválidos')
    }

    return {
      user: found.user,
      token: `mock-token-${Date.now()}`,
      refreshToken: `mock-refresh-${Date.now()}`,
    }
  },

  async signOut(): Promise<void> {
    await new Promise((r) => setTimeout(r, 200))
  },
}
