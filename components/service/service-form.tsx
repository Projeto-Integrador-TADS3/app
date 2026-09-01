import { useState, useEffect } from 'react'
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { cn } from 'heroui-native'
import type { Service } from '@/services/equipment'
import { applyCurrencyMask, formatCurrencyInput, parseCurrencyValue } from '@/lib/format-currency'
import { useSession } from '@/contexts/auth-context'

const isEngenheiro = (role?: string) => role === 'Engenheiro'

type ServiceFormData = {
  description: string
  type: 'Interno' | 'Externo'
  price: string
  deadlineDays: string
}

type Props = {
  initialData?: Service
  onSubmit: (data: {
    description: string
    type: 'Interno' | 'Externo'
    price: number
    deadlineDays: number
  }) => void
  isSubmitting?: boolean
}

export function ServiceForm({ initialData, onSubmit, isSubmitting }: Props) {
  const { session } = useSession()
  const isEngineerOnly = isEngenheiro(session?.user.role)
  const isBlockedInternoEdit = isEngineerOnly && !!initialData && initialData.type !== 'Externo'

  const [form, setForm] = useState<ServiceFormData>({
    description: initialData?.description ?? '',
    type: initialData?.type ?? (isEngineerOnly ? 'Externo' : 'Interno'),
    price: initialData ? formatCurrencyInput(initialData.price) : '',
    deadlineDays: initialData?.deadlineDays?.toString() ?? '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof ServiceFormData, string>>>({})

  useEffect(() => {
    if (initialData) {
      setForm({
        description: initialData.description,
        type: initialData.type,
        price: formatCurrencyInput(initialData.price),
        deadlineDays: initialData.deadlineDays.toString(),
      })
    }
  }, [initialData])

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ServiceFormData, string>> = {}
    if (!form.description.trim()) newErrors.description = 'Descrição é obrigatória'
    if (!isEngineerOnly && !form.price) newErrors.price = 'Preço é obrigatório'
    if (!form.deadlineDays) newErrors.deadlineDays = 'Prazo é obrigatório'
    if (form.deadlineDays && (parseInt(form.deadlineDays, 10) <= 0 || isNaN(parseInt(form.deadlineDays, 10)))) {
      newErrors.deadlineDays = 'Prazo deve ser maior que 0'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    onSubmit({
      description: form.description.trim(),
      type: isEngineerOnly ? 'Externo' : form.type,
      price: isEngineerOnly ? 0 : parseCurrencyValue(form.price),
      deadlineDays: parseInt(form.deadlineDays, 10),
    })
  }

  const updateField = (field: keyof ServiceFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  if (isBlockedInternoEdit) {
    return (
      <View className="flex-1 px-4 pt-8 items-center">
        <Text className="text-sm text-center text-muted-foreground">
          Este é um serviço Interno, gerenciado pelo Comercial. Engenheiros não podem editá-lo.
        </Text>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView className="flex-1 px-4 pt-4" keyboardShouldPersistTaps="handled">
        <View className="gap-5">
          {/* Description */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Descrição *
            </Text>
            <TextInput
              placeholder="Descrição do serviço"
              placeholderTextColor="#999"
              value={form.description}
              onChangeText={(v) => updateField('description', v)}
              className={cn(
                'bg-card border rounded-lg px-4 py-3 text-foreground',
                errors.description ? 'border-destructive' : 'border-border',
              )}
              multiline
              numberOfLines={3}
            />
            {errors.description && (
              <Text className="text-xs text-destructive">
                {errors.description}
              </Text>
            )}
          </View>

          {/* Type */}
          {isEngineerOnly ? (
            <View className="gap-1.5">
              <Text className="text-sm font-medium text-foreground">Tipo</Text>
              <View className="flex-1 py-3 rounded-lg border items-center bg-warning/10 border-warning">
                <Text className="text-sm font-medium text-warning">Externo</Text>
              </View>
            </View>
          ) : (
            <View className="gap-1.5">
              <Text className="text-sm font-medium text-foreground">Tipo *</Text>
              <View className="flex-row gap-2">
                {(['Interno', 'Externo'] as const).map((t) => {
                  const isSelected = form.type === t
                  const isInterno = t === 'Interno'
                  return (
                    <Pressable
                      key={t}
                      onPress={() => updateField('type', t)}
                      className={cn(
                        'flex-1 py-3 rounded-lg border items-center',
                        isSelected
                          ? isInterno
                            ? 'bg-primary/10 border-primary'
                            : 'bg-warning/10 border-warning'
                          : 'bg-card border-border',
                      )}
                    >
                      <Text
                        className={cn(
                          'text-sm font-medium',
                          isSelected
                            ? isInterno ? 'text-primary' : 'text-warning'
                            : 'text-muted-foreground',
                        )}
                      >
                        {t}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>
            </View>
          )}

          {/* Price */}
          {!isEngineerOnly && (
            <View className="gap-1.5">
              <Text className="text-sm font-medium text-foreground">
                Preço (R$) *
              </Text>
              <TextInput
                placeholder="0,00"
                placeholderTextColor="#999"
                value={form.price}
                onChangeText={(v) => updateField('price', applyCurrencyMask(v.replace(/[^\d]/g, '')))}
                keyboardType="number-pad"
                className={cn(
                  'bg-card border rounded-lg px-4 py-3 text-foreground',
                  errors.price ? 'border-destructive' : 'border-border',
                )}
              />
              {errors.price && (
                <Text className="text-xs text-destructive">{errors.price}</Text>
              )}
            </View>
          )}

          {/* Deadline */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Prazo (dias) *
            </Text>
            <TextInput
              placeholder="Ex: 5"
              placeholderTextColor="#999"
              value={form.deadlineDays}
              onChangeText={(v) => updateField('deadlineDays', v.replace(/\D/g, ''))}
              keyboardType="number-pad"
              className={cn(
                'bg-card border rounded-lg px-4 py-3 text-foreground',
                errors.deadlineDays ? 'border-destructive' : 'border-border',
              )}
            />
            {errors.deadlineDays && (
              <Text className="text-xs text-destructive">
                {errors.deadlineDays}
              </Text>
            )}
          </View>

          {/* Submit */}
          <Pressable
            onPress={handleSubmit}
            disabled={isSubmitting}
            className={cn(
              'bg-primary py-4 rounded-xl items-center justify-center mt-2 mb-8',
              isSubmitting && 'opacity-50',
            )}
          >
            <Text className="text-primary-foreground font-semibold text-base">
              {isSubmitting ? 'Salvando...' : 'Salvar Serviço'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
