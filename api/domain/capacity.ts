import type { ContractKey } from './types.js'

const DEFAULT_HORAS_DIA = 8

export const HORAS_DISPONIVEIS_POR_EQUIPE_DIA: Partial<Record<ContractKey, Record<string, number>>> =
  {}

export function getHorasDisponiveisPorDia(contrato: ContractKey, equipe: string) {
  return HORAS_DISPONIVEIS_POR_EQUIPE_DIA[contrato]?.[equipe] ?? DEFAULT_HORAS_DIA
}

