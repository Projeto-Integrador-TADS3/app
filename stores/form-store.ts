import { create } from 'zustand'
import type { Equipment, Service } from '@/services/equipment/types'

interface FormStore {
  equipmentDraft: Partial<Equipment> | null
  isEquipmentFormDirty: boolean
  serviceDraft: Partial<Service> | null
  isServiceFormDirty: boolean

  setEquipmentDraft: (draft: Partial<Equipment>) => void
  clearEquipmentDraft: () => void
  setServiceDraft: (draft: Partial<Service>) => void
  clearServiceDraft: () => void
  markDirty: (form: 'equipment' | 'service') => void
  markClean: (form: 'equipment' | 'service') => void
}

export const useFormStore = create<FormStore>((set) => ({
  equipmentDraft: null,
  isEquipmentFormDirty: false,
  serviceDraft: null,
  isServiceFormDirty: false,

  setEquipmentDraft: (draft) => set({ equipmentDraft: draft }),
  clearEquipmentDraft: () =>
    set({ equipmentDraft: null, isEquipmentFormDirty: false }),
  setServiceDraft: (draft) => set({ serviceDraft: draft }),
  clearServiceDraft: () =>
    set({ serviceDraft: null, isServiceFormDirty: false }),
  markDirty: (form) =>
    set(
      form === 'equipment'
        ? { isEquipmentFormDirty: true }
        : { isServiceFormDirty: true },
    ),
  markClean: (form) =>
    set(
      form === 'equipment'
        ? { isEquipmentFormDirty: false }
        : { isServiceFormDirty: false },
    ),
}))
