export type UserRole = 'PLANEJADOR' | 'LIDERANCA' | 'CLIENTE'

export type ContractKey = 'Facilities' | 'Utilidades' | 'Limpeza'

export type WorkOrderStatus = 50 | 55 | 77 | 99

export type WorkOrder = {
  id: string
  externalKey: string
  contrato: ContractKey
  equipe: string
  dataPlanejada: string
  numero: string
  nome: string
  descricao: string
  local: string
  status: number
  duracaoPrevistaHoras: number
  numeroExecutores: number
  sumiu: boolean
  executores1: string
  executores2: string
  recursos: string
  observacoes: string
}

export type DaySummary = {
  data: string
  horasDisponiveis: number
  horasProgramadas: number
  qtdProgramadas: number
  qtdExecutadas: number
}

export type WeekResponse = {
  inicioSemana: string
  fimSemana: string
  semanaIso: number
  contrato: ContractKey
  equipe: string
  dias: Array<{
    data: string
    resumo: DaySummary
    itens: WorkOrder[]
  }>
}

export type SessionUser = {
  username: string
  role: UserRole
  email: string
}

