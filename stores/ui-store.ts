import { create } from 'zustand'

interface UIStore {
  equipmentSearch: string
  equipmentManufacturerFilter: string | null
  showInactiveEquipments: boolean
  selectedPhotos: string[]
  isCreateCriticalAnalysisOpen: boolean

  setSearch: (search: string) => void
  setManufacturerFilter: (id: string | null) => void
  toggleShowInactive: () => void
  addPhoto: (uri: string) => void
  removePhoto: (index: number) => void
  clearPhotos: () => void
  resetFilters: () => void
  openCreateCriticalAnalysis: () => void
  closeCreateCriticalAnalysis: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  equipmentSearch: '',
  equipmentManufacturerFilter: null,
  showInactiveEquipments: false,
  selectedPhotos: [],
  isCreateCriticalAnalysisOpen: false,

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
  resetFilters: () =>
    set({
      equipmentSearch: '',
      equipmentManufacturerFilter: null,
      showInactiveEquipments: false,
    }),
  openCreateCriticalAnalysis: () => set({ isCreateCriticalAnalysisOpen: true }),
  closeCreateCriticalAnalysis: () => set({ isCreateCriticalAnalysisOpen: false }),
}))
