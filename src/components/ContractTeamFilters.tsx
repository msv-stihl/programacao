import type { ContractKey } from '@shared/types'
import { CONTRACTS, TEAMS_BY_CONTRACT } from '@shared/contracts'

export default function ContractTeamFilters(props: {
  contrato: ContractKey | null
  equipe: string | null
  onContrato: (c: ContractKey) => void
  onEquipe: (t: string) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="text-xs font-semibold tracking-wide text-zinc-600">Contrato</div>
        <div className="flex flex-wrap gap-2">
          {CONTRACTS.map((c) => {
            const active = props.contrato === c
            return (
              <button
                key={c}
                onClick={() => props.onContrato(c)}
                className={[
                  'h-9 rounded-full px-3 text-sm font-semibold transition',
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300',
                ].join(' ')}
              >
                {c}
              </button>
            )
          })}
        </div>
      </div>

      {props.contrato ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-xs font-semibold tracking-wide text-zinc-600">Equipe</div>
          <div className="flex flex-wrap gap-2">
            {TEAMS_BY_CONTRACT[props.contrato].map((t) => {
              const active = props.equipe === t
              return (
                <button
                  key={t}
                  onClick={() => props.onEquipe(t)}
                  className={[
                    'h-9 rounded-full px-3 text-sm font-semibold transition',
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'border border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300',
                  ].join(' ')}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}

