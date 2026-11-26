import { useToast } from 'heroui-native'

export function useErrorToast() {
  const { toast } = useToast()

  return (error: unknown) => {
    const message =
      error instanceof Error ? error.message : 'Erro inesperado. Tente novamente.'
    toast.show({ variant: 'danger', label: 'Erro', description: message })
  }
}
