import { useRef, useState } from 'react'
import { View, Text, TextInput, Pressable, Modal } from 'react-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import { useUIStore } from '@/stores/ui-store'
import { useCreateCriticalAnalysis } from '@/hooks/use-critical-analyses'
import { RichTextEditor, type RichTextEditorRef } from '@/components/equipment/rich-text-editor'

const StyledIonicons = withUniwind(Ionicons)

export function CreateCriticalAnalysisModal() {
  const { isCreateCriticalAnalysisOpen, closeCreateCriticalAnalysis } = useUIStore()
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const contentEditorRef = useRef<RichTextEditorRef>(null)

  const createMutation = useCreateCriticalAnalysis({
    onSuccess: () => {
      setTitle('')
      setError('')
      closeCreateCriticalAnalysis()
    },
    onError: (err) => {
      setError(err.message)
    },
  })

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Título é obrigatório')
      return
    }
    const contentHTML = (await contentEditorRef.current?.getHTML()) ?? ''
    const contentText = contentHTML.replace(/<[^>]*>/g, '').trim()
    if (!contentText) {
      setError('Conteúdo é obrigatório')
      return
    }
    createMutation.mutate({ title: title.trim(), content: contentHTML })
  }

  const handleClose = () => {
    setTitle('')
    setError('')
    closeCreateCriticalAnalysis()
  }

  return (
    <Modal
      visible={isCreateCriticalAnalysisOpen}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/50 items-center justify-center px-6">
        <View className="bg-background rounded-2xl p-6 w-full max-w-md gap-4">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-foreground">
              Nova Análise Crítica
            </Text>
            <Pressable onPress={handleClose}>
              <StyledIonicons
                name="close"
                size={22}
                className="text-muted-foreground"
              />
            </Pressable>
          </View>

          {/* Title */}
          <View className="gap-1.5">
            <TextInput
              placeholder="Título da análise crítica"
              placeholderTextColor="#999"
              value={title}
              onChangeText={(v) => {
                setTitle(v)
                setError('')
              }}
              className="bg-card border border-border rounded-lg px-4 py-3 text-foreground"
              autoFocus
            />
          </View>

          {/* Content */}
          <View className="gap-1.5">
            <RichTextEditor
              ref={contentEditorRef}
              placeholder="Descreva a análise crítica..."
            />
          </View>
          {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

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
