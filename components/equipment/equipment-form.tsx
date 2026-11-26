import { useState, useCallback, useRef } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  BackHandler,
} from 'react-native'
import { cn } from 'heroui-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'
import * as Haptics from 'expo-haptics'
import { useFocusEffect, useNavigation, useRouter } from 'expo-router'

import type { Equipment, CreateEquipmentDTO, EquipmentTechnology } from '@/services/equipment'
import { ManufacturerSelect } from '@/components/manufacturer/manufacturer-select'
import { CriticalAnalysisSelect } from '@/components/critical-analysis/critical-analysis-select'
import { PhotoPicker } from '@/components/equipment/photo-picker'
import { RichTextEditor, type RichTextEditorRef } from '@/components/equipment/rich-text-editor'
import { useUIStore } from '@/stores/ui-store'

const StyledIonicons = withUniwind(Ionicons)

type TechnologyRow = {
  /** Chave local estável (para refs e `key`), independente do id do backend. */
  key: string
  id?: string
  name: string
  initialDescription: string
}

let technologyRowSeq = 0
const newRowKey = () => `tech-row-${++technologyRowSeq}`

function toTechnologyRows(technologies?: EquipmentTechnology[]): TechnologyRow[] {
  if (!technologies || technologies.length === 0) {
    return [{ key: newRowKey(), name: '', initialDescription: '' }]
  }
  return technologies.map((t) => ({
    key: newRowKey(),
    id: t.id,
    name: t.name,
    initialDescription: t.description,
  }))
}

const technologiesSignature = (rows: { id?: string; name: string }[]) =>
  rows.map((r) => `${r.id ?? ''}:${r.name.trim()}`).join('|')

const isEmptyHtml = (html: string) => !html.replace(/<[^>]*>/g, '').trim()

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
  const [requirement, setRequirement] = useState(initialData?.requirement ?? '')
  const [criticalAnalysisId, setCriticalAnalysisId] = useState(
    initialData?.criticalAnalysisId ?? '',
  )
  const [technologies, setTechnologies] = useState<TechnologyRow[]>(() =>
    toTechnologyRows(initialData?.technologies),
  )
  const technologyEditorRefs = useRef<Record<string, RichTextEditorRef | null>>({})
  const scopeEditorRef = useRef<RichTextEditorRef>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const selectedPhotos = useUIStore((s) => s.selectedPhotos)
  const [richTextChanged, setRichTextChanged] = useState(false)
  const markRichTextChanged = useCallback(() => setRichTextChanged(true), [])

  const initialPhotos = initialData?.photos?.map((p) => p.uri).join('|') ?? ''
  const isDirty =
    name !== (initialData?.name ?? '') ||
    manufacturerId !== (initialData?.manufacturerId ?? '') ||
    model !== (initialData?.model ?? '') ||
    requirement !== (initialData?.requirement ?? '') ||
    criticalAnalysisId !== (initialData?.criticalAnalysisId ?? '') ||
    technologiesSignature(technologies) !==
      technologiesSignature(initialData?.technologies ?? []) ||
    selectedPhotos.join('|') !== initialPhotos ||
    richTextChanged
  const shouldConfirmExit = isDirty && !isSubmitting

  // Confirma antes de descartar alterações não salvas. As telas do formulário
  // ficam no Drawer, onde voltar não remove a tela, então o botão de voltar do
  // header consulta o exitGuard em vez de depender do evento beforeRemove.
  const navigation = useNavigation()
  const router = useRouter()
  const setExitGuard = useUIStore((s) => s.setExitGuard)
  useFocusEffect(useCallback(() => {
    navigation.setOptions({ swipeEnabled: !shouldConfirmExit })
    if (!shouldConfirmExit) return

    const confirmExit = (leave: () => void) => {
      Alert.alert(
        'Descartar alterações?',
        'Você tem alterações não salvas. Se sair agora, elas serão perdidas.',
        [
          { text: 'Continuar editando', style: 'cancel' },
          { text: 'Descartar', style: 'destructive', onPress: leave },
        ],
      )
    }

    setExitGuard(confirmExit)
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      confirmExit(() => router.back())
      return true
    })

    return () => {
      setExitGuard(null)
      backHandler.remove()
    }
  }, [navigation, router, setExitGuard, shouldConfirmExit]))

  const validate = useCallback(async (): Promise<boolean> => {
    const newErrors: Record<string, string> = {}
    if (!name.trim()) newErrors.name = 'Nome é obrigatório'
    if (!manufacturerId) newErrors.manufacturerId = 'Fabricante é obrigatório'
    if (!model.trim()) newErrors.model = 'Modelo é obrigatório'
    if (technologies.length === 0) {
      newErrors.technologies = 'Informe pelo menos uma tecnologia'
    }
    const seenNames = new Set<string>()
    technologies.forEach((t) => {
      const normalized = t.name.trim().toLowerCase()
      if (!normalized) {
        newErrors[`technology:${t.key}`] = 'Nome da tecnologia é obrigatório'
      } else if (seenNames.has(normalized)) {
        newErrors[`technology:${t.key}`] = 'Já existe uma tecnologia com este nome'
      }
      seenNames.add(normalized)
    })
    if (requirement.length > 40) newErrors.requirement = 'Máximo 40 caracteres'
    if (!criticalAnalysisId) newErrors.criticalAnalysisId = 'Análise crítica é obrigatória'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [name, manufacturerId, model, requirement, criticalAnalysisId, technologies])

  const handleSubmit = async () => {
    if (!(await validate())) {
      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      }
      return
    }

    const technologiesPayload: EquipmentTechnology[] = []
    for (const t of technologies) {
      const html = (await technologyEditorRefs.current[t.key]?.getHTML()) ?? t.initialDescription
      technologiesPayload.push({
        ...(t.id ? { id: t.id } : {}),
        name: t.name.trim(),
        description: isEmptyHtml(html) ? '' : html,
      })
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
      technologies: technologiesPayload,
      requirement: requirement.trim(),
      scope: scopeHTML,
      criticalAnalysisId,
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

  const addTechnology = () => {
    setTechnologies((prev) => [...prev, { key: newRowKey(), name: '', initialDescription: '' }])
    clearError('technologies')
  }

  const removeTechnology = (key: string) => {
    setTechnologies((prev) => (prev.length <= 1 ? prev : prev.filter((t) => t.key !== key)))
    delete technologyEditorRefs.current[key]
    clearError(`technology:${key}`)
  }

  const updateTechnologyName = (key: string, value: string) => {
    setTechnologies((prev) => prev.map((t) => (t.key === key ? { ...t, name: value } : t)))
    clearError(`technology:${key}`)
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

          {/* Technologies */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-medium text-foreground">
                Tecnologias * ({technologies.length})
              </Text>
              <Pressable
                onPress={addTechnology}
                className="flex-row items-center gap-1 px-3 py-1.5 rounded-lg border border-primary"
              >
                <StyledIonicons name="add" size={16} className="text-primary" />
                <Text className="text-primary font-semibold text-xs">Tecnologia</Text>
              </Pressable>
            </View>

            {technologies.map((tech, index) => {
              const techError = errors[`technology:${tech.key}`]
              return (
                <View
                  key={tech.key}
                  className="gap-2 bg-muted/30 border border-border rounded-xl p-3"
                >
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs font-semibold text-muted-foreground">
                      Tecnologia {index + 1}
                    </Text>
                    {technologies.length > 1 && (
                      <Pressable
                        onPress={() => removeTechnology(tech.key)}
                        hitSlop={8}
                        className="flex-row items-center gap-1"
                        accessibilityLabel={`Remover tecnologia ${index + 1}`}
                      >
                        <StyledIonicons
                          name="trash-outline"
                          size={16}
                          className="text-destructive"
                        />
                        <Text className="text-xs text-destructive">Remover</Text>
                      </Pressable>
                    )}
                  </View>
                  <TextInput
                    placeholder="Nome (ex: Principal, Ultrassom...)"
                    placeholderTextColor="#999"
                    value={tech.name}
                    onChangeText={(v) => updateTechnologyName(tech.key, v)}
                    className={cn(
                      'bg-card border rounded-lg px-4 py-3 text-foreground',
                      techError ? 'border-destructive' : 'border-border',
                    )}
                  />
                  {techError && (
                    <Text className="text-xs text-destructive">{techError}</Text>
                  )}
                  <RichTextEditor
                    ref={(r) => {
                      technologyEditorRefs.current[tech.key] = r
                    }}
                    initialContent={tech.initialDescription}
                    onChange={markRichTextChanged}
                    placeholder="Descreva a distinção de modelos, especificações e características..."
                  />
                </View>
              )
            })}
            {errors.technologies && (
              <Text className="text-xs text-destructive">{errors.technologies}</Text>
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

          {/* Critical Analysis */}
          <View>
            <CriticalAnalysisSelect
              value={criticalAnalysisId}
              onChange={(id) => {
                setCriticalAnalysisId(id)
                clearError('criticalAnalysisId')
              }}
            />
            {errors.criticalAnalysisId && (
              <Text className="text-xs text-destructive mt-1">
                {errors.criticalAnalysisId}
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
              onChange={markRichTextChanged}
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
