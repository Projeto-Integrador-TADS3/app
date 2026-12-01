import type { Session } from '@/contexts/auth-context'
import type { SignInRequest } from '@/services/api/auth'

// Mock users database
const MOCK_USERS = [
  {
    password: '123456',
    user: { id: '1', name: 'Carlos Engenheiro', email: 'carlos@teste.com', cpf: '12345678909', role: 'Engenheiro' },
  },
  {
    password: '123456',
    user: { id: '2', name: 'Admin Sistema', email: 'admin@teste.com', cpf: '98765432100', role: 'Admin' },
  },
]

export const mockAuth = {
  async signIn(credentials: SignInRequest): Promise<Session> {
    await new Promise((r) => setTimeout(r, 500))

    const inputEmail = credentials.email.trim().toLowerCase()

    const found = MOCK_USERS.find(
      (u) => u.user.email === inputEmail && u.password === credentials.password,
    )

    if (!found) {
      throw new Error('E-mail ou senha inválidos')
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
