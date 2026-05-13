import crypto from 'node:crypto'
import type { ContractKey, WorkOrder } from '../domain/types.js'
import { CONTRACTS, TEAMS_BY_CONTRACT } from '../domain/contracts.js'
import { startOfIsoWeek, toDateOnlyString } from '../domain/date.js'

function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)]
}

const LOCAIS = ['Linha 1', 'Linha 2', 'Almoxarifado', 'Caldeira', 'Prédio A', 'Prédio B']
const NOMES = ['Inspeção', 'Preventiva', 'Corretiva', 'Ajuste', 'Limpeza técnica', 'Ronda']

export function buildMockDataset(baseDate: Date) {
  const inicio = startOfIsoWeek(baseDate)
  const itens: Array<Omit<WorkOrder, 'id'>> = []

  for (const contrato of CONTRACTS) {
    for (const equipe of TEAMS_BY_CONTRACT[contrato]) {
      for (let i = 0; i < 14; i++) {
        const day = new Date(inicio)
        day.setDate(inicio.getDate() + (i % 7))
        const status = pick([50, 50, 50, 55, 77, 99])
        const numeroExecutores = pick([1, 1, 2, 2, 3])
        const duracaoPrevistaHoras = pick([0.5, 1, 1.5, 2, 3, 4])
        const externalKey = `${contrato}-${equipe}-${toDateOnlyString(day)}-${i}`
        itens.push({
          externalKey,
          contrato: contrato as ContractKey,
          equipe,
          dataPlanejada: toDateOnlyString(day),
          numero: `${String(Math.floor(Math.random() * 90000) + 10000)}`,
          nome: `${pick(NOMES)} - ${equipe}`,
          descricao: `Detalhes da OS ${i + 1} para ${equipe}`,
          local: pick(LOCAIS),
          status,
          duracaoPrevistaHoras,
          numeroExecutores,
          sumiu: false,
          executores1: '',
          executores2: '',
          recursos: '',
          observacoes: '',
        })
      }
    }
  }

  const now = Date.now()
  return { now, itens, runId: crypto.randomUUID() }
}

