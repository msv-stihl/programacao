import { useMemo, useState } from 'react'
import type { WeekResponse } from '@shared/types'
import { formatDateBR, parseDateOnly } from '@shared/date'
import WorkOrderRow from '@/components/WorkOrderRow'

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

export default function DayColumn(props: {
  dia: WeekResponse['dias'][number]
  canEdit: boolean
  onSaved: () => void
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean | undefined>>({})

  const label = useMemo(() => {
    const d = parseDateOnly(props.dia.data)
    const idx = (d.getDay() + 6) % 7
    return `${DIAS[idx]} • ${formatDateBR(d)}`
  }, [props.dia.data])

  return (
    <div className="flex w-[560px] flex-col gap-3 rounded-2xl border border-zinc-200 bg-[var(--bg-soft)] p-3">
      <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2">
        <div className="text-xs font-semibold tracking-wide text-zinc-500">{label}</div>
        <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-lg bg-zinc-50 px-2 py-1">
            <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Horas disponíveis</div>
            <div className="font-semibold text-zinc-900">{props.dia.resumo.horasDisponiveis}</div>
          </div>
          <div className="rounded-lg bg-zinc-50 px-2 py-1">
            <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Horas programadas</div>
            <div className="font-semibold text-zinc-900">{props.dia.resumo.horasProgramadas.toFixed(1)}</div>
          </div>
          <div className="rounded-lg bg-zinc-50 px-2 py-1">
            <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Qtd. programadas</div>
            <div className="font-semibold text-zinc-900">{props.dia.resumo.qtdProgramadas}</div>
          </div>
          <div className="rounded-lg bg-zinc-50 px-2 py-1">
            <div className="text-[10px] font-semibold tracking-wide text-zinc-500">Qtd. executadas</div>
            <div className="font-semibold text-zinc-900">{props.dia.resumo.qtdExecutadas}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {props.dia.itens.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-3 py-6 text-center text-sm text-zinc-500">
            Sem ordens de serviço
          </div>
        ) : null}

        {props.dia.itens.map((it) => (
          <WorkOrderRow
            key={it.id}
            item={it}
            canEdit={props.canEdit}
            expanded={!!expanded[it.id]}
            onToggleExpand={() => setExpanded((s) => ({ ...s, [it.id]: !s[it.id] }))}
            onSaved={props.onSaved}
          />
        ))}
      </div>
    </div>
  )
}

