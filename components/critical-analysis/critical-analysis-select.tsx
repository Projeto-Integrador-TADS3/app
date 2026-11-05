import { useState } from 'react'
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native'
import { cn } from 'heroui-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import type { CriticalAnalysis } from '@/services/equipment'
import { useCriticalAnalyses } from '@/hooks/use-critical-analyses'
import { HtmlViewer } from '@/components/equipment/html-viewer'
import { formatHours } from '@/lib/format-hours'
import { useUIStore } from '@/stores/ui-store'

const StyledIonicons = withUniwind(Ionicons)

type Props = {
  value: string | null
  onChange: (id: string, title: string) => void
}

export function CriticalAnalysisSelect({ value, onChange }: Props) {
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const { data: criticalAnalyses } = useCriticalAnalyses()
  const { openCreateCriticalAnalysis } = useUIStore()

  const selected = criticalAnalyses?.find((a: CriticalAnalysis) => a.id === value)
  const filtered = criticalAnalyses?.filter((a: CriticalAnalysis) =>
    a.title.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <View className="gap-1.5">
      <Text className="text-sm font-medium text-foreground">Análise Crítica *</Text>

      {/* Selected value or trigger */}
      <Pressable
        onPress={() => setIsOpen(!isOpen)}
        className="flex-row items-center justify-between bg-card border border-border rounded-lg px-4 py-3"
      >
        <Text
          className={cn(
            'text-base',
            selected ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {selected?.title ?? 'Selecionar análise crítica...'}
        </Text>
        <StyledIonicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          className="text-muted-foreground"
        />
      </Pressable>

      {/* Selected content */}
      {selected && !isOpen && (
        <View className="bg-card border border-border rounded-lg p-3 gap-2">
          <View className="flex-row gap-4">
            <Text className="text-xs text-muted-foreground">
              Engenheiro: <Text className="text-foreground font-medium">{formatHours(selected.engineerHours)}</Text>
            </Text>
            <Text className="text-xs text-muted-foreground">
              Técnico: <Text className="text-foreground font-medium">{formatHours(selected.technicianHours)}</Text>
            </Text>
          </View>
          {selected.content ? (
            <View>
              <Text className="text-xs text-muted-foreground mb-1">Conteúdo</Text>
              <HtmlViewer html={selected.content} />
            </View>
          ) : null}
        </View>
      )}

      {/* Dropdown */}
      {isOpen && (
        <View className="bg-card border border-border rounded-lg mt-1 max-h-48 overflow-hidden">
          <View className="px-3 py-2 border-b border-border">
            <TextInput
              placeholder="Buscar análise crítica..."
              placeholderTextColor="#999"
              value={search}
              onChangeText={setSearch}
              className="text-sm text-foreground py-1"
            />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
            {filtered?.length === 0 && (
              <Text className="px-4 py-3 text-sm text-muted-foreground">
                Nenhuma análise crítica encontrada
              </Text>
            )}
            {filtered?.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  onChange(item.id, item.title)
                  setIsOpen(false)
                  setSearch('')
                }}
                className={cn(
                  'px-4 py-2.5 border-b border-border/50',
                  value === item.id && 'bg-primary/10',
                )}
              >
                <Text
                  className={cn(
                    'text-sm',
                    value === item.id
                      ? 'text-primary font-medium'
                      : 'text-foreground',
                  )}
                >
                  {item.title}
                </Text>
                <Text className="text-xs text-muted-foreground">
                  Eng. {formatHours(item.engineerHours)} · Téc. {formatHours(item.technicianHours)}
                </Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => {
                setIsOpen(false)
                openCreateCriticalAnalysis()
              }}
              className="flex-row items-center gap-2 px-4 py-3"
            >
              <StyledIonicons
                name="add-circle-outline"
                size={18}
                className="text-primary"
              />
              <Text className="text-sm text-primary font-medium">
                Criar nova análise crítica
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      )}
    </View>
  )
}
