import { useState, useCallback, useRef } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { cn } from 'heroui-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'
import * as Haptics from 'expo-haptics'

import type { Equipment, CreateEquipmentDTO } from '@/services/equipment'
import { ManufacturerSelect } from '@/components/manufacturer/manufacturer-select'
import { PhotoPicker } from '@/components/equipment/photo-picker'
import { RichTextEditor, type RichTextEditorRef } from '@/components/equipment/rich-text-editor'
import { useUIStore } from '@/stores/ui-store'

const StyledIonicons = withUniwind(Ionicons)

type Props = {
  initialData?: Equipment
  onSubmit: (data: CreateEquipmentDTO) => void
  isSubmitting?: boolean
}

export function EquipmentForm({ initialData, onSubmit, isSubmitting }: Props) {
  const [name, setName] = useState(initialData?.name ?? '')
  const [manufacturerId, setManufacturerId] = useState(
    initialData?.manufacturerId ?? '',
  )
  const [model, setModel] = useState(initialData?.model ?? '')
  const [technology, setTechnology] = useState(initialData?.technology ?? '')
  const [requirement, setRequirement] = useState(initialData?.requirement ?? '')
  const [riskAnalysis, setRiskAnalysis] = useState(initialData?.riskAnalysis ?? '')
  const scopeEditorRef = useRef<RichTextEditorRef>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const selectedPhotos = useUIStore((s) => s.selectedPhotos)

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {}
    if (!name.trim()) newErrors.name = 'Nome é obrigatório'
    if (!manufacturerId) newErrors.manufacturerId = 'Fabricante é obrigatório'
    if (!model.trim()) newErrors.model = 'Modelo é obrigatório'
    if (!technology.trim()) newErrors.technology = 'Tecnologia é obrigatória'
    if (requirement.length > 40) newErrors.requirement = 'Máximo 40 caracteres'
    if (!riskAnalysis.trim()) newErrors.riskAnalysis = 'Risco é obrigatório'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [name, manufacturerId, model, technology, requirement, riskAnalysis])

  const handleSubmit = async () => {
    if (!validate()) {
      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      }
      return
    }

    const scopeHTML = await scopeEditorRef.current?.getHTML() ?? ''
    const photos = selectedPhotos.map((uri, index) => ({
      uri,
      isPrimary: index === 0,
      order: index,
    }))

    onSubmit({
      name: name.trim(),
      manufacturerId,
      model: model.trim(),
      technology: technology.trim(),
      requirement: requirement.trim(),
      scope: scopeHTML,
      riskAnalysis: riskAnalysis.trim(),
      photos,
    })
  }

  const clearError = (field: string) => {
    setErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView
        className="flex-1 px-4 pt-4"
        keyboardShouldPersistTaps="handled"
      >
        <View className="gap-5">
          {/* Name */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Nome do equipamento *
            </Text>
            <TextInput
              placeholder="Ex: Torqueímetro Digital"
              placeholderTextColor="#999"
              value={name}
              onChangeText={(v) => {
                setName(v)
                clearError('name')
              }}
              className={cn(
                'bg-card border rounded-lg px-4 py-3 text-foreground',
                errors.name ? 'border-destructive' : 'border-border',
              )}
            />
            {errors.name && (
              <Text className="text-xs text-destructive">{errors.name}</Text>
            )}
          </View>

          {/* Manufacturer */}
          <View>
            <ManufacturerSelect
              value={manufacturerId}
              onChange={(id) => {
                setManufacturerId(id)
                clearError('manufacturerId')
              }}
            />
            {errors.manufacturerId && (
              <Text className="text-xs text-destructive mt-1">
                {errors.manufacturerId}
              </Text>
            )}
          </View>

          {/* Model */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Modelo *
            </Text>
            <TextInput
              placeholder="Ex: TQ-500"
              placeholderTextColor="#999"
              value={model}
              onChangeText={(v) => {
                setModel(v)
                clearError('model')
              }}
              className={cn(
                'bg-card border rounded-lg px-4 py-3 text-foreground',
                errors.model ? 'border-destructive' : 'border-border',
              )}
            />
            {errors.model && (
              <Text className="text-xs text-destructive">{errors.model}</Text>
            )}
          </View>

          {/* Technology */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Tecnologia *
            </Text>
            <TextInput
              placeholder="Ex: Instrumentação de Pressão"
              placeholderTextColor="#999"
              value={technology}
              onChangeText={(v) => {
                setTechnology(v)
                clearError('technology')
              }}
              className={cn(
                'bg-card border rounded-lg px-4 py-3 text-foreground',
                errors.technology ? 'border-destructive' : 'border-border',
              )}
            />
            {errors.technology && (
              <Text className="text-xs text-destructive">{errors.technology}</Text>
            )}
          </View>

          {/* Requirement */}
          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-medium text-foreground">
                Requisito
              </Text>
              <Text
                className={cn(
                  'text-xs',
                  requirement.length > 40
                    ? 'text-destructive'
                    : 'text-muted-foreground',
                )}
              >
                {requirement.length}/40
              </Text>
            </View>
            <TextInput
              placeholder="Ex: Calibração anual obrigatória"
              placeholderTextColor="#999"
              value={requirement}
              onChangeText={(v) => {
                setRequirement(v)
                clearError('requirement')
              }}
              maxLength={40}
              className={cn(
                'bg-card border rounded-lg px-4 py-3 text-foreground',
                errors.requirement ? 'border-destructive' : 'border-border',
              )}
            />
            {errors.requirement && (
              <Text className="text-xs text-destructive">
                {errors.requirement}
              </Text>
            )}
          </View>

          {/* Risk Analysis */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Análise de risco *
            </Text>
            <TextInput
              placeholder="Descreva os riscos e cuidados do equipamento..."
              placeholderTextColor="#999"
              value={riskAnalysis}
              onChangeText={(v) => {
                setRiskAnalysis(v)
                clearError('riskAnalysis')
              }}
              multiline
              textAlignVertical="top"
              style={{ minHeight: 112 }}
              className={cn(
                'bg-card border rounded-lg px-4 py-3 text-foreground',
                errors.riskAnalysis ? 'border-destructive' : 'border-border',
              )}
            />
            {errors.riskAnalysis && (
              <Text className="text-xs text-destructive">
                {errors.riskAnalysis}
              </Text>
            )}
          </View>

          {/* Scope (Rich Text Editor) */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Escopo técnico (opcional)
            </Text>
            <RichTextEditor
              ref={scopeEditorRef}
              initialContent={initialData?.scope}
              placeholder="Observação opcional sobre o escopo técnico do equipamento..."
            />
          </View>

          {/* Photos */}
          <PhotoPicker />

          {/* Submit */}
          <Pressable
            onPress={handleSubmit}
            disabled={isSubmitting}
            className={cn(
              'bg-primary py-4 rounded-xl items-center justify-center mt-2 mb-8',
              isSubmitting && 'opacity-50',
            )}
          >
            <View className="flex-row items-center gap-2">
              {isSubmitting && (
                <StyledIonicons
                  name="reload-outline"
                  size={18}
                  className="text-primary-foreground"
                />
              )}
              <Text className="text-primary-foreground font-semibold text-base">
                {isSubmitting
                  ? 'Salvando...'
                  : initialData
                    ? 'Atualizar Equipamento'
                    : 'Cadastrar Equipamento'}
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
