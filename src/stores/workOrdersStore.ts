import { create } from 'zustand'
import type { ContractKey, WeekResponse } from '@shared/types'

type State = {
  cache: Record<string, WeekResponse | undefined>
  loading: Record<string, boolean | undefined>
  error: Record<string, string | undefined>
  fetchWeek: (args: { contrato: ContractKey; equipe: string; inicio: string }) => Promise<void>
  prefetchWeek: (args: { contrato: ContractKey; equipe: string; inicio: string }) => Promise<void>
  clear: () => void
}

function keyOf(args: { contrato: ContractKey; equipe: string; inicio: string }) {
  return `${args.contrato}::${args.equipe}::${args.inicio}`
}

async function requestWeek(args: { contrato: ContractKey; equipe: string; inicio: string }) {
  const params = new URLSearchParams({
    inicio: args.inicio,
    contrato: args.contrato,
    equipe: args.equipe,
  })
  const res = await fetch(`/api/work-orders/semana?${params.toString()}`)
  const json = (await res.json()) as any
  if (!res.ok) throw new Error(json?.error ?? 'Falha ao carregar semana')
  return json.data as WeekResponse
}

export const useWorkOrdersStore = create<State>((set, get) => ({
  cache: {},
  loading: {},
  error: {},
  fetchWeek: async (args) => {
    const k = keyOf(args)
    set((s) => ({
      loading: { ...s.loading, [k]: true },
      error: { ...s.error, [k]: undefined },
    }))
    try {
      const data = await requestWeek(args)
      set((s) => ({
        cache: { ...s.cache, [k]: data },
        loading: { ...s.loading, [k]: false },
        error: { ...s.error, [k]: undefined },
      }))
    } catch (e: any) {
      set((s) => ({
        loading: { ...s.loading, [k]: false },
        error: { ...s.error, [k]: e?.message ?? 'Falha ao carregar semana' },
      }))
    }
  },
  prefetchWeek: async (args) => {
    const k = keyOf(args)
    if (get().cache[k] || get().loading[k]) return
    set((s) => ({ loading: { ...s.loading, [k]: true } }))
    try {
      const data = await requestWeek(args)
      set((s) => ({
        cache: { ...s.cache, [k]: data },
        loading: { ...s.loading, [k]: false },
      }))
    } catch {
      set((s) => ({ loading: { ...s.loading, [k]: false } }))
    }
  },
  clear: () => set({ cache: {}, loading: {}, error: {} }),
}))

export function selectWeek(
  state: Pick<State, 'cache' | 'loading' | 'error'>,
  args: { contrato: ContractKey; equipe: string; inicio: string },
) {
  const k = keyOf(args)
  return { data: state.cache[k], loading: !!state.loading[k], error: state.error[k] }
}

