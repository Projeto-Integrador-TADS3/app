# Exemplos de Uso da API Layer

## 1. Autenticação

### Login com credenciais (sign-in.tsx)

```typescript
import { useSession } from '@/contexts/auth-context';

export default function SignInScreen() {
  const { signInWithCredentials, isAuthenticating, error } = useSession();

  const handleLogin = async () => {
    try {
      await signInWithCredentials({
        cpf: '123.456.789-00',
        password: 'password123',
      });
      // Sucesso - o AuthContext salva o token e navega para a home
    } catch (error) {
      if (error instanceof ApiError) {
        console.error(error.message);
      }
    }
  };

  return (
    <Button onPress={handleLogin} isLoading={isAuthenticating}>
      Entrar
    </Button>
  );
}
```

### Logout

```typescript
import { useSession } from '@/contexts/auth-context';

export function LogoutButton() {
  const { signOut } = useSession();

  return <Button onPress={signOut}>Sair</Button>;
}
```

## 2. Rotas Autenticadas (Token automático)

### Uso direto da API

```typescript
import { get, post, patch, del } from '@/services/api';

// GET com JWT automático
const users = await get<User[]>('/users');

// POST com JWT automático
const newUser = await post<User, CreateUserRequest>(
  '/users',
  { name: 'John', email: 'john@example.com' }
);

// PATCH com JWT automático
const updated = await patch<User, UpdateRequest>(
  '/users/123',
  { name: 'Updated Name' }
);

// DELETE com JWT automático
await del('/users/123');
```

### Com service específico

```typescript
import { usersApi } from '@/services/users';

// Listar usuários
const users = await usersApi.list({ page: 1, pageSize: 20 });

// Buscar usuário específico
const user = await usersApi.get('123');

// Buscar meu perfil
const me = await usersApi.getMe();

// Criar usuário (público)
const created = await usersApi.create({
  name: 'John Doe',
  email: 'john@example.com',
  cpf: '123.456.789-00',
  password: 'password123',
});

// Atualizar usuário
const updated = await usersApi.update('123', { name: 'New Name' });

// Deletar usuário
await usersApi.delete('123');
```

### Com TanStack Query

```typescript
import { useMe, useUpdateMe } from '@/hooks/use-users';

export function ProfileScreen() {
  const { data: user, isLoading } = useMe();
  const updateMe = useUpdateMe();

  const handleUpdateName = (newName: string) => {
    updateMe.mutate({ name: newName });
  };

  if (isLoading) return <LoadingSpinner />;
  if (!user) return null;

  return (
    <View>
      <Text>Bem-vindo, {user.name}</Text>
      <TextInput
        value={user.name}
        onChangeText={handleUpdateName}
      />
    </View>
  );
}
```

## 3. Rotas Públicas (Sem token)

```typescript
import { post } from '@/services/api';

// Login endpoint (público)
const response = await post('/auth/signin', credentials, { skipAuth: true });

// Signup endpoint (público)
const response = await post('/auth/signup', userData, { skipAuth: true });
```

## 4. Tratamento de Erros

```typescript
import { ApiError } from '@/services/api';
import { useSession } from '@/contexts/auth-context';

export function MyComponent() {
  const { signInWithCredentials } = useSession();

  const handleSubmit = async () => {
    try {
      await signInWithCredentials(credentials);
    } catch (error) {
      if (ApiError.isNetworkError(error)) {
        Alert.alert('Erro', 'Sem conexão com a internet');
      } else if (ApiError.isTimeoutError(error)) {
        Alert.alert('Erro', 'Tempo de conexão esgotado');
      } else if (error instanceof ApiError) {
        if (error.isUnauthorized()) {
          Alert.alert('Erro', 'Credenciais inválidas');
        } else if (error.isValidationError()) {
          Alert.alert('Erro', error.message);
        } else if (error.isServerError()) {
          Alert.alert('Erro', 'Erro no servidor. Tente novamente.');
        }
      }
    }
  };
}
```

## 5. Abortar Requisições

```typescript
import { get } from '@/services/api';

function MyComponent() {
  const abortController = useRef(new AbortController());

  useEffect(() => {
    return () => {
      // Cancela a requisição ao desmontar o componente
      abortController.current.abort();
    };
  }, []);

  const fetchData = async () => {
    try {
      const data = await get('/users', undefined, {
        signal: abortController.current.signal,
      });
      console.log(data);
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Requisição cancelada');
      }
    }
  };

  return <Button onPress={fetchData}>Buscar</Button>;
}
```

## 6. Requisições em Paralelo

```typescript
import { get } from '@/services/api';

const fetchDashboardData = async () => {
  const [users, posts, notifications] = await Promise.all([
    get<User[]>('/users'),
    get<Post[]>('/posts'),
    get<Notification[]>('/notifications'),
  ]);

  return { users, posts, notifications };
};
```

## 7. Refresh de Token Automático

O refresh de token é totalmente automático! Você não precisa fazer nada.

1. Quando uma requisição retorna 401 (Unauthorized)
2. O interceptor tenta fazer refresh com o refresh token
3. Se o refresh funciona, a requisição original é retried automaticamente
4. Se o refresh falha, os tokens são limpos e o usuário é redirecionado para login

```typescript
// Você só faz a requisição normal
const data = await get('/protected/data');
// O Axios intercepter lida com tudo automaticamente!
```

## 8. Criando Novos Services

```typescript
// services/products.ts
import { get, post, patch, del } from '@/services/api';

export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface CreateProductRequest {
  name: string;
  price: number;
}

export const productsApi = {
  list: () => get<Product[]>('/products'),
  get: (id: string) => get<Product>(`/products/${id}`),
  create: (data: CreateProductRequest) =>
    post<Product, CreateProductRequest>('/products', data),
  update: (id: string, data: Partial<Product>) =>
    patch<Product, Partial<Product>>(`/products/${id}`, data),
  delete: (id: string) => del(`/products/${id}`),
};
```

## 9. Integração com React Hook Form

```typescript
import { useForm } from 'react-hook-form';
import { useCreateUser } from '@/hooks/use-users';

export function CreateUserForm() {
  const { mutate: createUser, isPending } = useCreateUser();
  const { control, handleSubmit } = useForm<CreateUserRequest>({
    defaultValues: {
      name: '',
      email: '',
      cpf: '',
      password: '',
    },
  });

  const onSubmit = (data: CreateUserRequest) => {
    createUser.mutate(data, {
      onSuccess: () => {
        Alert.alert('Sucesso', 'Usuário criado!');
      },
      onError: (error) => {
        if (error instanceof ApiError) {
          Alert.alert('Erro', error.message);
        }
      },
    });
  };

  return (
    <Form control={control} onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="name"
        control={control}
        render={({ field }) => <Input {...field} placeholder="Nome" />}
      />
      {/* ... outros campos */}
      <Button isLoading={isPending} onPress={handleSubmit(onSubmit)}>
        Criar Usuário
      </Button>
    </Form>
  );
}
```

## Resumo

| Ação | Método | Token |
|-------|---------|--------|
| Login | `signInWithCredentials()` | - |
| Logout | `signOut()` | ✅ |
| GET autenticado | `get(url)` ou `usersApi.get()` | ✅ |
| POST autenticado | `post(url, data)` | ✅ |
| GET público | `get(url, params, { skipAuth: true })` | ❌ |
| POST público | `post(url, data, { skipAuth: true })` | ❌ |

O token é gerenciado automaticamente pelo interceptor do Axios. Você só precisa usar as funções da API!
