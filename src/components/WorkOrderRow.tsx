import { useEffect, useMemo, useState } from 'react'
import { Check, Loader2, Plus, X } from 'lucide-react'
import type { WorkOrder } from '@shared/types'

function statusBadge(status: number, sumiu: boolean) {
  if (sumiu) return { label: 'SUMIU', cls: 'bg-red-600 text-white' }
  if (status === 50) return { label: '50', cls: 'bg-[var(--accent)] text-white' }
  if (status === 55) return { label: '55', cls: 'bg-amber-400 text-zinc-950' }
  if (status === 77 || status === 99) return { label: String(status), cls: 'bg-emerald-600 text-white' }
  return { label: String(status), cls: 'bg-zinc-700 text-white' }
}

export default function WorkOrderRow(props: {
  item: WorkOrder
  canEdit: boolean
  expanded: boolean
  onToggleExpand: () => void
  onSaved: () => void
}) {
  const [executores1, setExecutores1] = useState(props.item.executores1)
  const [executores2, setExecutores2] = useState(props.item.executores2)
  const [recursos, setRecursos] = useState(props.item.recursos)
  const [observacoes, setObservacoes] = useState(props.item.observacoes)
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'ok' | 'error'>('idle')

  useEffect(() => {
    setExecutores1(props.item.executores1)
    setExecutores2(props.item.executores2)
    setRecursos(props.item.recursos)
    setObservacoes(props.item.observacoes)
    setSaveState('idle')
  }, [props.item.id])

  const dirty = useMemo(() => {
    return (
      executores1 !== props.item.executores1 ||
      executores2 !== props.item.executores2 ||
      recursos !== props.item.recursos ||
      observacoes !== props.item.observacoes
    )
  }, [executores1, executores2, recursos, observacoes, props.item])

  const badge = statusBadge(props.item.status, props.item.sumiu)

  const commit = async () => {
    if (!props.canEdit || !dirty || saveState === 'saving') return
    setSaveState('saving')
    try {
      const res = await fetch(`/api/work-orders/${props.item.id}/edicao`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ executores1, executores2, recursos, observacoes }),
      })
      if (!res.ok) {
        setSaveState('error')
        return
      }
      setSaveState('ok')
      props.onSaved()
      setTimeout(() => setSaveState('idle'), 800)
    } catch {
      setSaveState('error')
    }
  }

  useEffect(() => {
    if (!props.canEdit || !dirty || saveState === 'saving') return
    const t = window.setTimeout(() => {
      commit()
    }, 800)
    return () => window.clearTimeout(t)
  }, [props.canEdit, dirty, saveState, executores1, executores2, recursos, observacoes])

  return (
    <div className={['rounded-xl border bg-white', props.item.sumiu ? 'border-red-200' : 'border-zinc-200'].join(' ')}>
      <div className="flex items-start gap-2 px-3 py-2">
        <div className="mt-1 flex flex-col items-center gap-2">
          <div className={['inline-flex h-6 min-w-10 items-center justify-center rounded-full px-2 text-[11px] font-semibold', badge.cls].join(' ')}>
            {badge.label}
          </div>
          <button
            onClick={props.onToggleExpand}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-800 transition hover:border-zinc-300"
            aria-label={props.expanded ? 'Ocultar descrição' : 'Mostrar descrição'}
          >
            {props.expanded ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-3">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">OS</div>
              <div className="truncate text-sm font-semibold text-zinc-900">{props.item.numero}</div>
            </div>
            <div className="col-span-5">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Nome</div>
              <div className="truncate text-sm font-semibold text-zinc-900">{props.item.nome}</div>
            </div>
            <div className="col-span-4">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Local</div>
              <div className="truncate text-sm text-zinc-800">{props.item.local}</div>
            </div>

            <div className="col-span-3">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Duração</div>
              <div className="text-sm text-zinc-800">{props.item.duracaoPrevistaHoras} h</div>
            </div>
            <div className="col-span-3">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Executores</div>
              <div className="text-sm text-zinc-800">{props.item.numeroExecutores}</div>
            </div>
            <div className="col-span-6">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Executor(es) 1</div>
              <input
                disabled={!props.canEdit}
                value={executores1}
                onChange={(e) => setExecutores1(e.target.value)}
                onBlur={commit}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none transition focus:border-zinc-400 disabled:bg-zinc-50"
                placeholder={props.canEdit ? 'NOME1/NOME2' : ''}
              />
            </div>
            <div className="col-span-6">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Executor(es) 2</div>
              <input
                disabled={!props.canEdit}
                value={executores2}
                onChange={(e) => setExecutores2(e.target.value)}
                onBlur={commit}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none transition focus:border-zinc-400 disabled:bg-zinc-50"
                placeholder={props.canEdit ? 'NOME1/NOME2' : ''}
              />
            </div>
            <div className="col-span-6">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Recursos</div>
              <input
                disabled={!props.canEdit}
                value={recursos}
                onChange={(e) => setRecursos(e.target.value)}
                onBlur={commit}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none transition focus:border-zinc-400 disabled:bg-zinc-50"
              />
            </div>
            <div className="col-span-6">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Observações</div>
              <input
                disabled={!props.canEdit}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                onBlur={commit}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none transition focus:border-zinc-400 disabled:bg-zinc-50"
              />
            </div>
          </div>

          {props.expanded ? (
            <div className="mt-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
              <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Descrição</div>
              <div className="mt-1 text-sm text-zinc-800">{props.item.descricao}</div>
            </div>
          ) : null}
        </div>

        <div className="mt-1 flex w-10 items-center justify-center">
          {saveState === 'saving' ? <Loader2 className="h-4 w-4 animate-spin text-zinc-500" /> : null}
          {saveState === 'ok' ? <Check className="h-4 w-4 text-emerald-600" /> : null}
          {saveState === 'error' ? <X className="h-4 w-4 text-red-600" /> : null}
        </div>
      </div>
    </div>
  )
}

