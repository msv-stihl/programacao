import { ChevronLeft, ChevronRight } from 'lucide-react'
import { endOfIsoWeek, formatDateBR, isoWeekNumber, startOfIsoWeek } from '@shared/date'

export default function WeekNavigator(props: {
  baseDate: Date
  onPrev: () => void
  onNext: () => void
}) {
  const start = startOfIsoWeek(props.baseDate)
  const end = endOfIsoWeek(props.baseDate)
  const week = isoWeekNumber(props.baseDate)

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={props.onPrev}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-800 transition hover:border-zinc-300"
        aria-label="Semana anterior"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div className="min-w-[360px] rounded-xl border border-zinc-200 bg-white px-4 py-2">
        <div className="text-[11px] font-semibold tracking-wide text-zinc-500">CALENDÁRIO SEMANAL</div>
        <div className="text-sm font-semibold text-zinc-900">
          SEMANA {week} - {formatDateBR(start)} À {formatDateBR(end)}
        </div>
      </div>

      <button
        onClick={props.onNext}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-800 transition hover:border-zinc-300"
        aria-label="Próxima semana"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  )
}

