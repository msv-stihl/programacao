import type { ContractKey } from './types.js'

export const CONTRACTS: ContractKey[] = ['Facilities', 'Utilidades', 'Limpeza']

export const TEAMS_BY_CONTRACT: Record<ContractKey, string[]> = {
  Facilities: ['Civil', 'Elétrica', 'Refrigeração', 'SPCI', 'Pintura'],
  Utilidades: ['T1', 'T2', 'T3'],
  Limpeza: ['Jardinagem', 'Técnica', 'T1', 'T2/T2E', 'T3/T3E'],
}

