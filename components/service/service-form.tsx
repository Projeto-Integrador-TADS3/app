import { useState, useEffect } from 'react'
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView, useColorScheme } from 'react-native'
import { cn } from 'heroui-native'
import type { Service } from '@/services/equipment'
import { applyCurrencyMask, parseCurrencyToCents } from '@/lib/format-currency'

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
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const placeholderColor = isDark ? '#888' : '#999'
  const borderColor = isDark ? '#374151' : '#e5e7eb'
  const inputBg = isDark ? '#1C1C1E' : '#ffffff'

  const [form, setForm] = useState<ServiceFormData>({
    description: initialData?.description ?? '',
    type: initialData?.type ?? 'Interno',
    price: initialData ? applyCurrencyMask(String(initialData.price)) : '',
    deadlineDays: initialData?.deadlineDays?.toString() ?? '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof ServiceFormData, string>>>({})

  useEffect(() => {
    if (initialData) {
      setForm({
        description: initialData.description,
        type: initialData.type,
        price: applyCurrencyMask(String(initialData.price)),
        deadlineDays: initialData.deadlineDays.toString(),
      })
    }
  }, [initialData])

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ServiceFormData, string>> = {}
    if (!form.description.trim()) newErrors.description = 'Descrição é obrigatória'
    if (!form.price) newErrors.price = 'Preço é obrigatório'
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
      type: form.type,
      price: parseCurrencyToCents(form.price),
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

  const inputStyle = (hasError: boolean) => ({
    backgroundColor: inputBg,
    borderWidth: 1,
    borderColor: hasError ? '#ef4444' : borderColor,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: isDark ? '#e5e5e5' : '#1a1a1a',
    fontSize: 14,
  })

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
              placeholderTextColor={placeholderColor}
              value={form.description}
              onChangeText={(v) => updateField('description', v)}
              style={inputStyle(!!errors.description)}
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
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      borderRadius: 8,
                      borderWidth: 1,
                      alignItems: 'center',
                      backgroundColor: isSelected
                        ? isDark
                          ? (isInterno ? 'rgba(59,130,246,0.15)' : 'rgba(234,179,8,0.15)')
                          : (isInterno ? 'rgba(59,130,246,0.1)' : 'rgba(234,179,8,0.1)')
                        : inputBg,
                      borderColor: isSelected
                        ? (isInterno ? '#3b82f6' : '#eab308')
                        : borderColor,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: '500',
                        color: isSelected
                          ? (isInterno ? '#3b82f6' : '#eab308')
                          : (isDark ? '#9ca3af' : '#6b7280'),
                      }}
                    >
                      {t}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          {/* Price */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Preço (R$) *
            </Text>
            <TextInput
              placeholder="0,00"
              placeholderTextColor={placeholderColor}
              value={form.price}
              onChangeText={(v) => updateField('price', applyCurrencyMask(v.replace(/[^\d]/g, '')))}
              keyboardType="number-pad"
              style={inputStyle(!!errors.price)}
            />
            {errors.price && (
              <Text className="text-xs text-destructive">{errors.price}</Text>
            )}
          </View>

          {/* Deadline */}
          <View className="gap-1.5">
            <Text className="text-sm font-medium text-foreground">
              Prazo (dias) *
            </Text>
            <TextInput
              placeholder="Ex: 5"
              placeholderTextColor={placeholderColor}
              value={form.deadlineDays}
              onChangeText={(v) => updateField('deadlineDays', v.replace(/\D/g, ''))}
              keyboardType="number-pad"
              style={inputStyle(!!errors.deadlineDays)}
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
              'py-4 rounded-xl items-center justify-center mt-2 mb-6',
              isSubmitting && 'opacity-50',
            )}
            style={{ backgroundColor: '#3b82f6' }}
          >
            <Text className="text-white font-semibold text-base">
              {isSubmitting ? 'Salvando...' : 'Salvar Serviço'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
