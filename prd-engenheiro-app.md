# PRD - Modulo Engenheiro (App Mobile)

**Projeto:** EASY - Sistema de Gestao de Propostas Comerciais
**Modulo:** Engenheiro - App Mobile (Expo)
**Sprint Alvo:** Sprint 2 (Catalogo Tecnico) + expansoes
**Data:** 27/04/2026
**Autor:** Equipe PI

---

## 1. Visao Geral

O modulo Engenheiro e a interface mobile para engenheiros de calibracao e ensaio registrarem e gerenciarem equipamentos e servicos tecnicos em campo. Substitui planilhas e anotacoes manuais por um fluxo digital com fotos, editor rich text e catalogo estruturado.

### 1.1 Problema

Engenheiros atualmente:
- Registram equipamentos em planilhas espalhadas
- Nao tem padronizacao de fotos dos equipamentos
- Descrevem escopos de servico em texto puro sem formatacao
- Nao conseguem consultar catalogo de servicos em campo

### 1.2 Solucao

App mobile nativo com:
- Captura de fotos direto da camera para equipamentos
- Editor rich text (Tiptap-like) para escopo e descricao de servicos
- Catalogo offline de equipamentos e servicos
- Gerenciamento de estado robusto com Zustand + TanStack Query

---

## 2. Personas

### Engenheiro de Campo (Principal)
- **Nome:** Carlos
- **Funcao:** Engenheiro de calibracao e ensaio
- **Contexto:** Visita clientes, fotografa equipamentos, define escopos tecnicos
- **Dispositivo:** Smartphone (iOS/Android)
- **Conectividade:** Intermitente (precisa funcionar offline parcialmente)

### Administrador (Secundario)
- Revisa e valida dados cadastrados pelos engenheiros via Web
- Gerencia catalogo de fabricantes e categorias

---

## 3. Escopo Funcional

### 3.1 Funcionalidades Incluidas (MVP)

| ID | Funcionalidade | Prioridade | Sprint |
|----|---------------|------------|--------|
| FE-01 | Listagem de Equipamentos | P0 | Sprint 2 |
| FE-02 | Cadastro de Equipamento com fotos | P0 | Sprint 2 |
| FE-03 | Edicao de Equipamento | P0 | Sprint 2 |
| FE-04 | Detalhe do Equipamento | P0 | Sprint 2 |
| FE-05 | Listagem de Servicos por Equipamento | P0 | Sprint 2 |
| FE-06 | Cadastro de Servico com editor rich text | P0 | Sprint 2 |
| FE-07 | Edicao de Servico | P0 | Sprint 2 |
| FE-08 | Captura de multiplas fotos (camera/galeria) | P1 | Sprint 2 |
| FE-09 | Busca e filtros no catalogo | P1 | Sprint 2 |
| FE-10 | Gerenciamento de Fabricantes | P1 | Sprint 2 |
| FE-11 | Ativar/Desativar equipamento | P1 | Sprint 2 |

### 3.2 Funcionalidades Futuras (Pos-MVP)

| ID | Funcionalidade | Prioridade |
|----|---------------|------------|
| FF-01 | Sincronizacao offline-first | P2 |
| FF-02 | Upload de fotos para S3 com presigned URLs | P2 |
| FF-03 | Historico de alteracoes no equipamento | P2 |
| FF-04 | Exportacao PDF do equipamento + servicos | P2 |
| FF-05 | Notificacoes push para validacao do admin | P3 |
| FF-06 | Scan de QR Code/etiqueta do equipamento | P3 |
| FF-07 | Assinatura digital no escopo de servico | P3 |

---

## 4. User Stories

### 4.1 Equipamentos

#### US-E01: Listar Equipamentos
**Como** engenheiro
**Eu quero** ver uma lista de todos os equipamentos cadastrados
**Para que** eu possa consultar e gerenciar o catalogo de equipamentos

**Criterios de Aceite:**
- Listar equipamentos em cards com: nome, fabricante, modelo, status (ativo/inativo)
- Exibir foto principal do equipamento no card (ou placeholder)
- Indicador visual de equipamentos ativos vs inativos
- Suporte a busca por nome e filtro por fabricante
- Paginacao com infinite scroll
- Pull-to-refresh para atualizar lista
- Empty state quando nao ha equipamentos
- Loading state com skeleton

#### US-E02: Cadastrar Equipamento
**Como** engenheiro
**Eu quero** cadastrar um novo equipamento com fotos
**Para que** o catalogo fique completo e atualizado

**Criterios de Aceite:**
- Formulario com campos:
  - Nome do equipamento (obrigatorio, texto)
  - Fabricante (selecao de lista existente + opcao de criar novo)
  - Modelo (texto livre)
  - Requisito (texto, max 40 caracteres)
  - Escopo (editor rich text - obrigatorio)
  - Fotos (multiplas, camera ou galeria)
- Validacao em tempo real dos campos obrigatorios
- Preview da foto antes de confirmar
- Botao de salvar com feedback visual (loading, sucesso, erro)
- Apos salvar, navegar para tela de detalhe do equipamento
- SeCancelar, mostrar alerta de dados nao salvos

#### US-E03: Editar Equipamento
**Como** engenheiro
**Eu quero** editar os dados de um equipamento existente
**Para que** eu possa corrigir ou atualizar informacoes

**Criterios de Aceite:**
- Carregar dados atuais no formulario
- Permitir edicao de todos os campos (exceto ID)
- Permitir adicionar/remover fotos
- Indicador visual de campos alterados
- Confirmacao antes de descartar alteracoes nao salvas

#### US-E04: Ver Detalhe do Equipamento
**Como** engenheiro
**Eu quero** ver todos os detalhes de um equipamento
**Para que** eu tenha informacoes completas para consulta

**Criterios de Aceite:**
- Exibir: nome, fabricante, modelo, requisito, escopo formatado
- Galeria de fotos com swipe e zoom
- Lista de servicos vinculados ao equipamento
- Status ativo/inativo com toggle
- Acoes: editar, adicionar servico, ativar/desativar
- Botao flutuante (FAB) para adicionar servico

#### US-E05: Capturar Fotos
**Como** engenheiro
**Eu quero** tirar fotos do equipamento pela camera ou selecionar da galeria
**Para que** o registro visual fique documentado

**Criterios de Aceite:**
- Opcao de camera ou galeria (action sheet)
- Tirar multiplas fotos em sequencia
- Preview das fotos selecionadas com opcao de remover
- Compressao automatica para otimizar armazenamento
- Indicador de foto principal (primeira foto)
- Limite de 5 fotos por equipamento

#### US-E06: Ativar/Desativar Equipamento
**Como** engenheiro
**Eu quero** ativar ou desativar um equipamento
**Para que** equipamentos obsoletos nao aparecam no catalogo ativo

**Criterios de Aceite:**
- Toggle de ativo/inativo na tela de detalhe
- Confirmacao antes de desativar (alerta: "Equipamentos inativos nao aparecem no catalogo")
- Equipamentos inativos aparecem com badge visual diferente na listagem
- Filtro para mostrar/ocultar inativos

### 4.2 Servicos

#### US-S01: Listar Servicos de um Equipamento
**Como** engenheiro
**Eu quero** ver todos os servicos vinculados a um equipamento
**Para que** eu saiba o que pode ser oferecido para aquele equipamento

**Criterios de Aceite:**
- Lista de servicos com: descricao, tipo (Interno/Externo), preco, prazo
- Indicador visual do tipo (badge colorido: Interno=azul, Externo=laranja)
- Ordenacao por tipo ou preco
- Empty state: "Nenhum servico cadastrado para este equipamento"
- Botao de adicionar servico

#### US-S02: Cadastrar Servico
**Como** engenheiro
**Eu quero** cadastrar um servico vinculado a um equipamento
**Para que** o catalogo de servicos esteja completo

**Criterios de Aceite:**
- Formulario com campos:
  - Descricao (texto, obrigatorio)
  - Tipo (selecao: Interno / Externo, obrigatorio)
  - Preco (decimal, obrigatorio, mascara monetaria R$)
  - Prazo em dias (inteiro, obrigatorio)
- Validacao de todos os campos obrigatorios
- Preco com formatacao automatica (1.234,56)
- Apos salvar, retornar a lista de servicos do equipamento

#### US-S03: Editar Servico
**Como** engenheiro
**Eu quero** editar um servico existente
**Para que** eu possa ajustar precos, prazos ou descricao

**Criterios de Aceite:**
- Carregar dados atuais no formulario
- Permitir edicao de todos os campos
- Confirmacao antes de descartar alteracoes

### 4.3 Fabricantes

#### US-F01: Gerenciar Fabricantes
**Como** engenheiro
**Eu quero** cadastrar e selecionar fabricantes
**Para que** os equipamentos tenham o fabricante correto associado

**Criterios de Aceite:**
- Lista de fabricantes existentes com busca
- Opcao de criar novo fabricante inline (modal)
- Selecao de fabricante no formulario de equipamento via combobox/busca
- Nao permitir fabricante duplicado (case-insensitive)

---

## 5. Arquitetura Tecnica

### 5.1 Stack de Gerenciamento de Estado

```
+-----------------------------------------------+
|                  CAMADA UI                      |
|  Components & Screens (HeroUI + Uniwind)       |
+-----------------------------------------------+
            |                  |
+-----------v--------+ +-------v-----------+
|    ZUSTAND STORES   | |  TANSTACK QUERY   |
|  (Estado Cliente)   | |  (Estado Servidor)|
|                     | |                    |
|  - ui.store         | |  - equipments.key  |
|    (filtros, modais)| |  - services.key    |
|  - form.store       | |  - manufacturers   |
|    (draft edits)    | |  - users.key       |
+---------------------+ +--------------------+
            |                  |
+-----------v--------+ +-------v-----------+
|    ADAPTER LAYER    | |   QUERY HOOKS     |
|  Zustand Actions    | |  useEquipments()  |
+---------------------+ |  useServices()    |
                        |  useCreateEquip() |
                        +-------------------+
                                |
                    +-----------v-----------+
                    |    API SERVICE LAYER   |
                    |  Mock (Memory) | Real  |
                    +-----------------------+
```

### 5.2 Zustand - Stores

#### ui-store.ts
```typescript
interface UIStore {
  // Equipment list filters
  equipmentSearch: string
  equipmentManufacturerFilter: string | null
  showInactiveEquipments: boolean

  // Modal states
  isCreateManufacturerOpen: boolean
  isPhotoViewerOpen: boolean

  // Photo capture
  selectedPhotos: string[]  // local URIs

  // Actions
  setSearch: (search: string) => void
  setManufacturerFilter: (id: string | null) => void
  toggleShowInactive: () => void
  addPhoto: (uri: string) => void
  removePhoto: (index: number) => void
  clearPhotos: () => void
  openCreateManufacturer: () => void
  closeCreateManufacturer: () => void
}
```

#### form-store.ts (Draft/Form State)
```typescript
interface FormStore {
  // Equipment draft
  equipmentDraft: Partial<Equipment> | null
  isEquipmentFormDirty: boolean

  // Service draft
  serviceDraft: Partial<Service> | null
  isServiceFormDirty: boolean

  // Actions
  setEquipmentDraft: (draft: Partial<Equipment>) => void
  clearEquipmentDraft: () => void
  setServiceDraft: (draft: Partial<Service>) => void
  clearServiceDraft: () => void
  markDirty: (form: 'equipment' | 'service') => void
  markClean: (form: 'equipment' | 'service') => void
}
```

### 5.3 TanStack Query - Query Keys & Hooks

```typescript
// Query Key Factory
const equipmentKeys = {
  all: ['equipments'] as const,
  lists: () => [...equipmentKeys.all, 'list'] as const,
  list: (filters: EquipmentFilters) => [...equipmentKeys.lists(), filters] as const,
  details: () => [...equipmentKeys.all, 'detail'] as const,
  detail: (id: string) => [...equipmentKeys.details(), id] as const,
}

const serviceKeys = {
  all: ['services'] as const,
  byEquipment: (equipmentId: string) => [...serviceKeys.all, 'equipment', equipmentId] as const,
  detail: (id: string) => [...serviceKeys.all, 'detail', id] as const,
}

const manufacturerKeys = {
  all: ['manufacturers'] as const,
  lists: () => [...manufacturerKeys.all, 'list'] as const,
}

// Hooks
useEquipments(filters)     // GET /equipments?search=&manufacturer=
useEquipment(id)           // GET /equipments/:id
useCreateEquipment()       // POST /equipments
useUpdateEquipment(id)     // PUT /equipments/:id
useToggleEquipment(id)     // PATCH /equipments/:id/toggle
useServices(equipmentId)   // GET /equipments/:equipmentId/services
useCreateService()         // POST /equipments/:equipmentId/services
useUpdateService(id)       // PUT /services/:id
useManufacturers()         // GET /manufacturers
useCreateManufacturer()    // POST /manufacturers
```

### 5.4 Mock API (In-Memory)

Estrutura do adapter mock com preparacao para API real:

```typescript
// services/equipment/types.ts
export interface Equipment {
  id: string
  name: string
  manufacturerId: string
  manufacturer?: Manufacturer
  model: string
  requirement: string        // max 40 chars
  scope: string              // HTML from rich text editor
  photos: EquipmentPhoto[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface EquipmentPhoto {
  id: string
  uri: string                // local URI (mock) | S3 URL (prod)
  isPrimary: boolean
}

export interface Service {
  id: string
  equipmentId: string
  description: string
  price: number               // decimal
  deadlineDays: number
  type: 'Interno' | 'Externo'
  createdAt: string
  updatedAt: string
}

export interface Manufacturer {
  id: string
  name: string
}

// services/equipment/adapter.ts
// Interface comum - trocar implementacao mock -> API quando pronto
interface EquipmentAdapter {
  list(filters: EquipmentFilters): Promise<PaginatedResponse<Equipment>>
  get(id: string): Promise<Equipment>
  create(data: CreateEquipmentDTO): Promise<Equipment>
  update(id: string, data: UpdateEquipmentDTO): Promise<Equipment>
  toggle(id: string): Promise<Equipment>
}

// services/equipment/mock.ts (implementacao in-memory)
// services/equipment/api.ts (implementacao futura com axios)
```

### 5.5 Editor Rich Text - TenTap

**Escolha: `@10play/tentap-editor`**

Motivo:
- Baseado em Tiptap (mesma engine)
- Expo compativel (requer Dev Client)
- Suporte a bold, italic, headings, listas, links, imagens
- Extensivel via BridgeExtension
- Ativamente mantido

```typescript
// components/editor/rich-text-editor.tsx
import { RichText, Toolbar, useEditorBridge } from '@10play/tentap-editor'

// Features do editor:
// - Bold, Italic, Underline, Strikethrough
// - Headings (H1, H2, H3)
// - Ordered / Unordered lists
// - Links
// - Imagens inline
// - Output em HTML (armazenado no campo `scope`)
```

### 5.6 Fluxo de Dados - Criacao de Equipamento

```
[Camera/Galeria]
       |
       v
[UI Store: selectedPhotos[]]
       |
[Rich Text Editor] --> HTML --> [Form Store: equipmentDraft.scope]
       |
[Formulario] --> [Form Store: equipmentDraft]
       |
       v
[Submit] --> [useCreateEquipment mutation]
       |
       v
[TanStack Query: invalidate equipmentKeys.lists()]
       |
       v
[Mock API: adiciona ao array em memoria]
       |
       v
[Navegacao: equipment detail screen]
```

---

## 6. Estrutura de Navegacao (App Mobile)

```
app/
├── _layout.tsx                          (root - auth routing)
├── sign-in.tsx
└── (drawer)/
    ├── _layout.tsx                      (drawer navigator)
    ├── (tabs)/
    │   ├── _layout.tsx                  (tab navigator)
    │   ├── index.tsx                    (Home/Dashboard)
    │   └── equipments/
    │       ├── index.tsx                (Lista de Equipamentos)     ** NOVO
    │       └── [id].tsx                 (Detalhe do Equipamento)    ** NOVO
    ├── equipments/
    │   ├── new.tsx                      (Cadastro Equipamento)      ** NOVO
    │   └── [id]/
    │       ├── edit.tsx                 (Edicao Equipamento)        ** NOVO
    │       └── services/
    │           ├── new.tsx              (Cadastro Servico)          ** NOVO
    │           └── [serviceId]/
    │               └── edit.tsx         (Edicao Servico)            ** NOVO
    └── manufacturers/
        └── index.tsx                    (Lista Fabricantes)         ** NOVO
```

### Detalhamento das Telas

| Tela | Rota | Origem | Acao Principal |
|------|------|---------|---------------|
| Lista Equipamentos | `/equipments` | Tab | Listar, buscar, filtrar |
| Novo Equipamento | `/equipments/new` | FAB na lista | Formulario + fotos + rich text |
| Detalhe Equipamento | `/equipments/[id]` | Card na lista | Ver detalhes, fotos, servicos |
| Editar Equipamento | `/equipments/[id]/edit` | Botao no detalhe | Editar formulario |
| Novo Servico | `/equipments/[id]/services/new` | FAB no detalhe | Formulario servico |
| Editar Servico | `/equipments/[id]/services/[serviceId]/edit` | Card servico | Editar formulario |

---

## 7. Estrutura de Diretorios (Novos Arquivos)

```
pi-app/
├── stores/                          ** NOVO - Zustand Stores
│   ├── ui-store.ts
│   └── form-store.ts
├── services/
│   ├── api/                         (existente)
│   │   ├── client.ts
│   │   ├── auth.ts
│   │   └── storage.ts
│   ├── equipment/                   ** NOVO
│   │   ├── types.ts                 (interfaces)
│   │   ├── adapter.ts               (interface comum)
│   │   ├── mock.ts                  (in-memory implementation)
│   │   ├── api.ts                   (futura implementacao real)
│   │   └── index.ts                 (export adapter)
│   ├── service/                     ** NOVO
│   │   ├── types.ts
│   │   ├── adapter.ts
│   │   ├── mock.ts
│   │   ├── api.ts
│   │   └── index.ts
│   └── manufacturer/                ** NOVO
│       ├── types.ts
│       ├── adapter.ts
│       ├── mock.ts
│       ├── api.ts
│       └── index.ts
├── hooks/
│   ├── use-users.ts                 (existente)
│   ├── use-equipments.ts            ** NOVO - TanStack Query hooks
│   ├── use-services.ts              ** NOVO
│   └── use-manufacturers.ts         ** NOVO
├── components/
│   ├── container.tsx                (existente)
│   ├── theme-toggle.tsx             (existente)
│   ├── user-avatar.tsx              (existente)
│   ├── equipment/                   ** NOVO
│   │   ├── equipment-card.tsx       (card na listagem)
│   │   ├── equipment-form.tsx       (formulario create/edit)
│   │   ├── equipment-photos.tsx     (galeria de fotos)
│   │   ├── photo-picker.tsx         (camera/galeria)
│   │   ├── photo-viewer.tsx         (fullscreen com zoom)
│   │   └── equipment-filters.tsx    (busca e filtros)
│   ├── service/                     ** NOVO
│   │   ├── service-card.tsx         (card na listagem)
│   │   └── service-form.tsx         (formulario create/edit)
│   ├── manufacturer/                ** NOVO
│   │   ├── manufacturer-select.tsx  (combobox com busca)
│   │   └── create-manufacturer-modal.tsx
│   └── editor/                      ** NOVO
│       ├── rich-text-editor.tsx     (wrapper TenTap)
│       └── editor-toolbar.tsx       (toolbar customizada)
├── lib/
│   ├── utils/
│   │   └── format-cpf.ts           (existente)
│   ├── format-currency.ts          ** NOVO (R$ 1.234,56)
│   └── photo-utils.ts              ** NOVO (compressao, resize)
└── app/                             (novas telas conforme secao 6)
```

---

## 8. Dependencias Novas

```json
{
  "dependencies": {
    "@10play/tentap-editor": "^0.5.x",
    "zustand": "^5.x",
    "expo-image-picker": "~16.x.x",
    "expo-image-manipulator": "~13.x.x"
  }
}
```

| Pacote | Funcao | Tamanho Estimado |
|--------|--------|------------------|
| `@10play/tentap-editor` | Editor rich text (Tiptap no WebView) | ~500KB |
| `zustand` | State management cliente | ~3KB |
| `expo-image-picker` | Camera e galeria | Nativo |
| `expo-image-manipulator` | Compressao e resize de fotos | Nativo |

**Nota:** `@tanstack/react-query` ja esta instalado (v5.90.21).

---

## 9. Modelos de Dados (Typescript)

```typescript
// ========== Equipment ==========
export interface Equipment {
  id: string
  name: string
  manufacturerId: string
  manufacturer?: Manufacturer
  model: string
  requirement: string        // max 40 chars
  scope: string              // HTML gerado pelo rich text editor
  photos: EquipmentPhoto[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface EquipmentPhoto {
  id: string
  uri: string                // local file URI (mock) | S3 presigned URL (prod)
  isPrimary: boolean
  order: number
}

export type CreateEquipmentDTO = Omit<Equipment, 'id' | 'manufacturer' | 'photos' | 'isActive' | 'createdAt' | 'updatedAt'> & {
  photos: Omit<EquipmentPhoto, 'id'>[]
}

export type UpdateEquipmentDTO = Partial<CreateEquipmentDTO>

export interface EquipmentFilters {
  search?: string
  manufacturerId?: string
  includeInactive?: boolean
  page?: number
  pageSize?: number
}

// ========== Service ==========
export interface Service {
  id: string
  equipmentId: string
  description: string
  price: number               // stored as cents para evitar floating point
  deadlineDays: number
  type: 'Interno' | 'Externo'
  createdAt: string
  updatedAt: string
}

export type CreateServiceDTO = Omit<Service, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateServiceDTO = Partial<CreateServiceDTO>

// ========== Manufacturer ==========
export interface Manufacturer {
  id: string
  name: string
}

export type CreateManufacturerDTO = Omit<Manufacturer, 'id'>

// ========== Pagination ==========
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
```

---

## 10. Design System - Componentes Visuais

### 10.1 Equipment Card
```
+------------------------------------------+
|  [FOTO]  |  Nome do Equipamento          |
|  80x80   |  Fabricante XYZ               |
|          |  Modelo: ABC-123               |
|          |  [Ativo]  |  3 servicos        |
+------------------------------------------+
```

### 10.2 Service Card
```
+------------------------------------------+
|  Descricao do Servico                     |
|  [Interno]  R$ 1.234,56  |  5 dias       |
+------------------------------------------+
```

### 10.3 Photo Grid
```
+--------+  +--------+  +--------+
|  FOTO  |  |  FOTO  |  |  FOTO  |
|  (P)   |  |        |  |   +    |
+--------+  +--------+  +--------+
  (P) = principal     (+) = adicionar
```

### 10.4 Rich Text Editor
```
+------------------------------------------+
| [B] [I] [U] [H1] [H2] [OL] [UL] [IMG]  |
+------------------------------------------+
|                                           |
|  Escopo tecnico do equipamento...         |
|                                           |
|  - Item 1                                 |
|  - Item 2                                 |
|                                           |
+------------------------------------------+
```

### 10.5 Cores e Tokens (HeroUI + Uniwind)

| Elemento | Token | Cor |
|----------|-------|-----|
| Badge Interno | `primary` | Azul |
| Badge Externo | `warning` | Laranja |
| Ativo | `success` | Verde |
| Inativo | `default` | Cinza |
| FAB | `primary` | Azul |
| Danger (desativar) | `danger` | Vermelho |

---

## 11. Criterios Tecnicos de Aceite

### 11.1 Performance
- Lista de equipamentos carrega em < 1s com 100 itens
- Fotos comprimidas para max 1MB cada antes do armazenamento
- Editor rich text sem lag visivel na digitacao
- Infinite scroll sem jank (60fps)

### 11.2 Offline-Ready (Mock)
- Todos os dados ficam em memoria (arrays no mock adapter)
- Operacoes de CRUD funcionam sem conexao (mock local)
- Transicao para API real requer apenas trocar o adapter

### 11.3 Preparacao para API
- Todo acesso a dados passa pelo adapter interface
- Adapter mock e adapter API implementam a mesma interface
- Troca feita via injecao de dependencia ou condicional de ambiente
- Query hooks nao mudam quando troca adapter

```typescript
// Exemplo da troca:
// services/equipment/index.ts
import { mockAdapter } from './mock'
import { apiAdapter } from './api'

const USE_MOCK = !process.env.EXPO_PUBLIC_API_URL

export const equipmentAdapter = USE_MOCK ? mockAdapter : apiAdapter
```

### 11.4 Qualidade
- TypeScript strict mode sem erros
- Zero `any` nos novos arquivos
- Componentes com tipagem HeroUI correta
- Accessibilidade: labels em todos os inputs e botoes

---

## 12. Plano de Implementacao (Ordem Sugerida)

### Fase 1: Fundacao (2-3 dias)
1. Instalar Zustand + TenTap + expo-image-picker + expo-image-manipulator
2. Criar tipos TypeScript (Equipment, Service, Manufacturer)
3. Criar adapter interface + mock implementation
4. Criar Zustand stores (ui-store, form-store)
5. Configurar query keys e hooks TanStack Query

### Fase 2: Fabricantes (1 dia)
6. Tela de listagem de fabricantes
7. Modal de criacao de fabricante
8. Combobox de selecao com busca

### Fase 3: Equipamentos (3-4 dias)
9. Lista de equipamentos com cards
10. Busca e filtros
11. Formulario de cadastro (sem fotos)
12. Integracao do editor rich text (TenTap)
13. Captura de fotos (camera + galeria)
14. Tela de detalhe com galeria de fotos
15. Edicao de equipamento
16. Toggle ativo/inativo

### Fase 4: Servicos (2-3 dias)
17. Lista de servicos no detalhe do equipamento
18. Formulario de cadastro de servico
19. Edicao de servico
20. Integracao completa do fluxo

### Fase 5: Polish (1-2 dias)
21. Empty states e loading skeletons
22. Transicoes e animacoes
23. Tratamento de erros
24. Testes manuais em iOS e Android

**Total estimado: 9-13 dias de desenvolvimento**

---

## 13. Riscos e Mitigacoes

| Risco | Impacto | Mitigacao |
|-------|---------|-----------|
| TenTap WebView lento no Android | Medio | Testar cedo; fallback para TextInput simples com formatting |
| Fotos consumindo muita memoria | Medio | Compressao automatica com expo-image-manipulator |
| Estado inconsistente entre stores | Baixo | Zustand com devtools; TanStack Query invalidacao automatica |
| Migracao mock -> API complexa | Baixo | Interface unica do adapter; testar com ambos os adapters |
| Expo Dev Client necessario | Baixo | Ja necessario para TenTap; documentar setup |

---

## 14. Metricas de Sucesso

| Metrica | Meta |
|---------|------|
| Tempo para cadastrar equipamento | < 2 minutos |
% de equipamentos com foto | > 90% |
| Taxa de erro no cadastro | < 1% |
| Tempo de carregamento da lista | < 1s |
| Satisfacao do engenheiro (NPS) | > 8 |

---

## Apendice A: Referencias

- [TenTap Editor](https://github.com/10play/10tap-editor) - Tiptap para React Native
- [Zustand Docs](https://zustand.docs.pmnd.rs/) - State management
- [TanStack Query](https://tanstack.com/query/latest) - Server state management
- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/) - Camera e galeria
- [HeroUI Native](https://www.heroui.com/) - Component library
- [Uniwind](https://uniwind.dev/) - TailwindCSS para React Native
