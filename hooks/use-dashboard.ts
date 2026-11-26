import { useCallback, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useFocusEffect } from 'expo-router'
import { getDashboardSummary } from '@/services/dashboard'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: () => [...dashboardKeys.all, 'summary'] as const,
}

/**
 * Painel "ao vivo": sem SignalR no app, então faz polling a cada 30 s,
 * revalida quando o app volta ao primeiro plano (focusManager em
 * lib/react-query.ts) e quando a tela do painel volta a ter foco.
 */
export function useDashboardSummary() {
  const query = useQuery({
    queryKey: dashboardKeys.summary(),
    queryFn: () => getDashboardSummary(),
    staleTime: 1000 * 15,
    refetchInterval: 30_000,
    refetchOnWindowFocus: 'always',
    refetchOnMount: 'always',
  })

  const { refetch } = query
  const isFirstFocus = useRef(true)
  useFocusEffect(
    useCallback(() => {
      // O primeiro foco coincide com a montagem, que já busca os dados.
      if (isFirstFocus.current) {
        isFirstFocus.current = false
        return
      }
      refetch()
    }, [refetch]),
  )

  return query
}
