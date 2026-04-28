import { create } from 'zustand'

interface UIStore {
  equipmentSearch: string
  equipmentManufacturerFilter: string | null
  showInactiveEquipments: boolean
  isCreateManufacturerOpen: boolean
  selectedPhotos: string[]

  setSearch: (search: string) => void
  setManufacturerFilter: (id: string | null) => void
  toggleShowInactive: () => void
  addPhoto: (uri: string) => void
  removePhoto: (index: number) => void
  clearPhotos: () => void
  openCreateManufacturer: () => void
  closeCreateManufacturer: () => void
  resetFilters: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  equipmentSearch: '',
  equipmentManufacturerFilter: null,
  showInactiveEquipments: false,
  isCreateManufacturerOpen: false,
  selectedPhotos: [],

  setSearch: (search) => set({ equipmentSearch: search }),
  setManufacturerFilter: (id) => set({ equipmentManufacturerFilter: id }),
  toggleShowInactive: () =>
    set((state) => ({ showInactiveEquipments: !state.showInactiveEquipments })),
  addPhoto: (uri) =>
    set((state) => {
      if (state.selectedPhotos.length >= 5) return state
      return { selectedPhotos: [...state.selectedPhotos, uri] }
    }),
  removePhoto: (index) =>
    set((state) => ({
      selectedPhotos: state.selectedPhotos.filter((_, i) => i !== index),
    })),
  clearPhotos: () => set({ selectedPhotos: [] }),
  openCreateManufacturer: () => set({ isCreateManufacturerOpen: true }),
  closeCreateManufacturer: () => set({ isCreateManufacturerOpen: false }),
  resetFilters: () =>
    set({
      equipmentSearch: '',
      equipmentManufacturerFilter: null,
      showInactiveEquipments: false,
    }),
}))
