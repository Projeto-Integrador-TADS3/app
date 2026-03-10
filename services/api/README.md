# API Layer Documentation

Esta camada de API foi projetada seguindo as melhores práticas do mercado para integração de Axios com Expo/React Native.

## Estrutura

```
services/api/
├── index.ts          # Exportações principais
├── types.ts          # Tipos TypeScript para requisições/respostas
├── storage.ts        # Gerenciamento seguro de tokens
├── client.ts         # Cliente Axios com interceptors
└── auth.ts          # Endpoints de autenticação
```

## Recursos

### ✅ Autenticação Automática
- Headers `Authorization` são adicionados automaticamente
- Refresh token automático em 401
- Fila de requisições durante refresh

### ✅ Tratamento de Erros Padronizado
- Classe `ApiError` com métodos utilitários
- Detecção de erros de rede e timeout
- Mensagens de erro claras

### ✅ Storage Seguro
- `expo-secure-store` em plataformas nativas
- `localStorage` na web
- Integração com `use-storage-state`

### ✅ TypeScript Completo
- Tipos para todas as requisições/respostas
- Autocomplete em IDEs
- Refatoração segura

## Uso Básico

### Rotas Públicas

```typescript
import { get, post } from '@/services/api';

// GET request
const users = await get<User[]>('/users');

// POST request
const newUser = await post<User, CreateUserRequest>('/users', userData);
```

### Rotas Autenticadas

```typescript
import { get, post, patch, del } from '@/services/api';

// Automação com JWT
const profile = await get<User>('/me/profile');

// POST com autenticação
const result = await post<Result, Data>('/protected/endpoint', data);

// PATCH com autenticação
const updated = await patch<User, UpdateRequest>('/users/123', updateData);

// DELETE com autenticação
await del<void>('/users/123');
```

### Autenticação

```typescript
import { signIn, signOut, signUp, forgotPassword } from '@/services/api';
import { useSession } from '@/contexts/auth-context';

function MyComponent() {
  const { signInWithCredentials, signOut } = useSession();

  const handleLogin = async () => {
    try {
      await signInWithCredentials({ cpf: '...', password: '...' });
      // Sucesso - usuário autenticado
    } catch (error) {
      // Tratar erro
    }
  };

  const handleLogout = async () => {
    await signOut();
  };
}
```

## Tratamento de Erros

```typescript
import { ApiError } from '@/services/api';

try {
  const data = await get('/endpoint');
} catch (error) {
  if (ApiError.isNetworkError(error)) {
    // Erro de conexão
  } else if (ApiError.isTimeoutError(error)) {
    // Timeout
  } else {
    const apiError = ApiError.fromAxiosError(error);

    if (apiError.isUnauthorized()) {
      // 401 - Não autorizado
    } else if (apiError.isForbidden()) {
      // 403 - Proibido
    } else if (apiError.isNotFound()) {
      // 404 - Não encontrado
    } else if (apiError.isServerError()) {
      // 5xx - Erro do servidor
    }

    console.error(apiError.message);
  }
}
```

## Opções de Requisição

```typescript
import { get } from '@/services/api';

// Pular autenticação para endpoint público
const data = await get('/public/data', undefined, { skipAuth: true });

// Pular tratamento de erro personalizado
const data = await get('/endpoint', undefined, { skipErrorHandler: true });

// Usar signal para abortar requisição
const controller = new AbortController();
const data = await get('/endpoint', undefined, { signal: controller.signal });
```

## Configuração

### Variáveis de Ambiente

Adicione ao seu arquivo `.env`:

```env
EXPO_PUBLIC_API_BASE_URL=https://api.yourapp.com/api
```

Se não definido, usará:
- Desenvolvimento: `http://localhost:3000/api`
- Produção: `https://api.yourapp.com/api`

## Boas Práticas

### 1. Usar TanStack Query

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { get, post } from '@/services/api';

// GET com useQuery
function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => get<User>('/me/profile'),
  });
}

// POST com useMutation
function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileData) =>
      patch<User, UpdateProfileData>('/me/profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}
```

### 2. Criar Services Específicos

```typescript
// services/users.ts
import { get, post, patch, del } from '@/services/api';

export const usersApi = {
  list: (params?: ListUsersParams) =>
    get<PaginatedResponse<User>>('/users', params),

  get: (id: string) =>
    get<User>(`/users/${id}`),

  create: (data: CreateUserRequest) =>
    post<User, CreateUserRequest>('/users', data),

  update: (id: string, data: UpdateUserRequest) =>
    patch<User, UpdateUserRequest>(`/users/${id}`, data),

  delete: (id: string) =>
    del<void>(`/users/${id}`),
};
```

### 3. Tipar Requisições e Respostas

```typescript
interface User {
  id: string;
  name: string;
  email: string;
}

interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
}

const newUser = await post<User, CreateUserRequest>('/users', userData);
```

## Referências

- [Axios Documentation](https://axios-http.com/docs/intro)
- [Expo Secure Store](https://docs.expo.dev/versions/latest/sdk/securestore/)
- [TanStack Query](https://tanstack.com/query/latest)
