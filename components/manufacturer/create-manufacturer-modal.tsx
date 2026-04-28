import { useState } from 'react'
import { View, Text, TextInput, Pressable, Modal, useColorScheme } from 'react-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import { useUIStore } from '@/stores/ui-store'
import { useCreateManufacturer } from '@/hooks/use-manufacturers'

const StyledIonicons = withUniwind(Ionicons)

export function CreateManufacturerModal() {
  const colorScheme = useColorScheme()
  const placeholderColor = colorScheme === 'dark' ? '#888' : '#999'
  const { isCreateManufacturerOpen, closeCreateManufacturer } = useUIStore()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const createMutation = useCreateManufacturer({
    onSuccess: () => {
      setName('')
      setError('')
      closeCreateManufacturer()
    },
    onError: (err) => {
      setError(err.message)
    },
  })

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Nome é obrigatório')
      return
    }
    createMutation.mutate({ name: name.trim() })
  }

  const handleClose = () => {
    setName('')
    setError('')
    closeCreateManufacturer()
  }

  return (
    <Modal
      visible={isCreateManufacturerOpen}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/50 items-center justify-center px-6">
        <View className="bg-background rounded-2xl p-6 w-full max-w-sm gap-4">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-foreground">
              Novo Fabricante
            </Text>
            <Pressable onPress={handleClose}>
              <StyledIonicons
                name="close"
                size={22}
                className="text-muted-foreground"
              />
            </Pressable>
          </View>

          {/* Input */}
          <View className="gap-1.5">
            <TextInput
              placeholder="Nome do fabricante"
              placeholderTextColor={placeholderColor}
              value={name}
              onChangeText={(v) => {
                setName(v)
                setError('')
              }}
              className="bg-card border border-border rounded-lg px-4 py-3 text-foreground"
              autoFocus
            />
            {error && (
              <Text className="text-xs text-destructive">{error}</Text>
            )}
          </View>

          {/* Actions */}
          <View className="flex-row gap-3">
            <Pressable
              onPress={handleClose}
              className="flex-1 py-3 rounded-lg border border-border items-center"
            >
              <Text className="text-foreground font-medium">Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={handleSubmit}
              disabled={createMutation.isPending}
              className="flex-1 bg-primary py-3 rounded-lg items-center"
            >
              <Text className="text-primary-foreground font-semibold">
                {createMutation.isPending ? 'Criando...' : 'Criar'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  )
}
