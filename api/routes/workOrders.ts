import { Router, type Request, type Response } from 'express'
import { requireAuth, requireNotClient } from '../middleware/session.js'
import type { ContractKey, WeekResponse, WorkOrder } from '../domain/types.js'
import { CONTRACTS } from '../domain/contracts.js'
import { endOfIsoWeek, isoWeekNumber, parseDateOnly, startOfIsoWeek, toDateOnlyString } from '../domain/date.js'
import { getHorasDisponiveisPorDia } from '../domain/capacity.js'
import { listWorkOrdersForRange, upsertEdit, workOrderExists } from '../store.js'

const router = Router()

router.get('/semana', requireAuth, async (req: Request, res: Response) => {
  const inicio = String(req.query.inicio ?? '')
  const contrato = String(req.query.contrato ?? '') as ContractKey
  const equipe = String(req.query.equipe ?? '')

  if (!inicio || !contrato || !equipe) {
    res.status(400).json({ success: false, error: 'Parâmetros inválidos' })
    return
  }
  if (!CONTRACTS.includes(contrato)) {
    res.status(400).json({ success: false, error: 'Contrato inválido' })
    return
  }

  const base = parseDateOnly(inicio)
  const start = startOfIsoWeek(base)
  const end = endOfIsoWeek(base)
  const startStr = toDateOnlyString(start)
  const endStr = toDateOnlyString(end)

  const rows = await listWorkOrdersForRange({ contrato, equipe, start: startStr, end: endStr })

  const byDay = new Map<string, WorkOrder[]>()
  for (const r of rows) {
    const it: WorkOrder = {
      id: r.id,
      externalKey: r.externalKey,
      contrato,
      equipe: r.equipe,
      dataPlanejada: r.dataPlanejada,
      numero: r.numero,
      nome: r.nome,
      descricao: r.descricao,
      local: r.local,
      status: r.status,
      duracaoPrevistaHoras: r.duracaoPrevistaHoras,
      numeroExecutores: r.numeroExecutores,
      sumiu: r.sumiu,
      executores1: r.executores1,
      executores2: r.executores2,
      recursos: r.recursos,
      observacoes: r.observacoes,
    }
    if (!byDay.has(it.dataPlanejada)) byDay.set(it.dataPlanejada, [])
    byDay.get(it.dataPlanejada)!.push(it)
  }

  const dias: WeekResponse['dias'] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const data = toDateOnlyString(d)
    const itens = byDay.get(data) ?? []
    const horasDisponiveis = getHorasDisponiveisPorDia(contrato, equipe)
    const horasProgramadas = itens.reduce(
      (acc, x) => acc + (x.duracaoPrevistaHoras || 0) * (x.numeroExecutores || 0),
      0,
    )
    const qtdProgramadas = itens.filter((x) => x.sumiu || x.status === 50 || x.status === 55).length
    const qtdExecutadas = itens.filter((x) => x.status === 77 || x.status === 99).length

    dias.push({
      data,
      resumo: {
        data,
        horasDisponiveis,
        horasProgramadas,
        qtdProgramadas,
        qtdExecutadas,
      },
      itens,
    })
  }

  const payload: WeekResponse = {
    inicioSemana: startStr,
    fimSemana: endStr,
    semanaIso: isoWeekNumber(base),
    contrato,
    equipe,
    dias,
  }

  res.status(200).json({ success: true, data: payload })
})

router.patch('/:id/edicao', requireNotClient, async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '')
  if (!id) {
    res.status(400).json({ success: false, error: 'ID inválido' })
    return
  }

  const { executores1, executores2, recursos, observacoes } = (req.body ?? {}) as Partial<
    Pick<WorkOrder, 'executores1' | 'executores2' | 'recursos' | 'observacoes'>
  >

  const exists = await workOrderExists(id)
  if (!exists) {
    res.status(404).json({ success: false, error: 'OS não encontrada' })
    return
  }

  await upsertEdit({
    workOrderId: id,
    executores1: executores1 ?? '',
    executores2: executores2 ?? '',
    recursos: recursos ?? '',
    observacoes: observacoes ?? '',
    updatedByUsername: req.user!.username,
  })

  res.status(200).json({ success: true })
})

export default router

