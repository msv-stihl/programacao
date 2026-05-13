import { useEffect, useMemo, useState } from 'react'
import { LogOut } from 'lucide-react'
import type { ContractKey } from '@shared/types'
import { startOfIsoWeek, toDateOnlyString } from '@shared/date'
import ContractTeamFilters from '@/components/ContractTeamFilters'
import WeekNavigator from '@/components/WeekNavigator'
import DayColumn from '@/components/DayColumn'
import { useAuthStore } from '@/stores/authStore'
import { useWorkOrdersStore } from '@/stores/workOrdersStore'

export default function Home() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const [contrato, setContrato] = useState<ContractKey | null>(null)
  const [equipe, setEquipe] = useState<string | null>(null)
  const [baseDate, setBaseDate] = useState<Date>(() => startOfIsoWeek(new Date()))

  const inicio = useMemo(() => toDateOnlyString(baseDate), [baseDate])

  const weekKey = useMemo(() => {
    if (!contrato || !equipe) return null
    return `${contrato}::${equipe}::${inicio}`
  }, [contrato, equipe, inicio])

  const fetchWeek = useWorkOrdersStore((s) => s.fetchWeek)
  const prefetchWeek = useWorkOrdersStore((s) => s.prefetchWeek)
  const data = useWorkOrdersStore((s) => (weekKey ? s.cache[weekKey] : undefined))
  const loading = useWorkOrdersStore((s) => (weekKey ? !!s.loading[weekKey] : false))
  const error = useWorkOrdersStore((s) => (weekKey ? s.error[weekKey] : undefined))

  const canEdit = user?.role !== 'CLIENTE'

  useEffect(() => {
    if (!contrato || !equipe) return
    fetchWeek({ contrato, equipe, inicio })
  }, [contrato, equipe, inicio, fetchWeek])

  useEffect(() => {
    if (!contrato || !equipe) return
    const prev = new Date(baseDate)
    prev.setDate(baseDate.getDate() - 7)
    const next = new Date(baseDate)
    next.setDate(baseDate.getDate() + 7)
    prefetchWeek({ contrato, equipe, inicio: toDateOnlyString(prev) })
    prefetchWeek({ contrato, equipe, inicio: toDateOnlyString(next) })
  }, [contrato, equipe, baseDate, prefetchWeek])

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <div className="sticky top-0 z-10 border-b border-zinc-200 bg-[var(--bg)]/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-6 py-4">
          <div className="min-w-0">
            <div className="text-xs font-semibold tracking-wide text-zinc-500">WEEKLY PROGRAMMING</div>
            <div className="truncate text-lg font-semibold text-zinc-900">Programação Semanal</div>
            <div className="mt-1 text-xs text-zinc-600">
              {user ? `${user.username} • ${user.role}` : ''}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => logout()}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-800 transition hover:border-zinc-300"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1400px] px-6 py-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-6">
            <ContractTeamFilters
              contrato={contrato}
              equipe={equipe}
              onContrato={(c) => {
                setContrato(c)
                setEquipe(null)
              }}
              onEquipe={(t) => setEquipe(t)}
            />

            {contrato && equipe ? (
              <div className="flex flex-col gap-4">
                <WeekNavigator
                  baseDate={baseDate}
                  onPrev={() => {
                    const d = new Date(baseDate)
                    d.setDate(baseDate.getDate() - 7)
                    setBaseDate(d)
                  }}
                  onNext={() => {
                    const d = new Date(baseDate)
                    d.setDate(baseDate.getDate() + 7)
                    setBaseDate(d)
                  }}
                />

                {error ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </div>
                ) : null}

                {loading && !data ? (
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-10 text-center text-sm text-zinc-600">
                    Carregando semana…
                  </div>
                ) : null}

                {data ? (
                  <div className="rounded-2xl border border-zinc-200 bg-[var(--bg-soft)] p-3">
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {data.dias.map((dia) => (
                        <DayColumn
                          key={dia.data}
                          dia={dia}
                          canEdit={!!canEdit}
                          onSaved={() => fetchWeek({ contrato, equipe, inicio })}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-600">
                Selecione um contrato e uma equipe para exibir o calendário.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
