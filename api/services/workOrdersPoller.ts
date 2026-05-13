import crypto from 'node:crypto'
import type { ContractKey } from '../domain/types.js'
import { buildMockDataset } from './mockWorkOrders.js'
import { markMissingWorkOrders, persistStore, upsertWorkOrder } from '../store.js'

type ExternalWorkOrder = {
  externalKey?: string
  contrato?: ContractKey
  equipe?: string
  dataPlanejada?: string
  numero?: string
  nome?: string
  descricao?: string
  local?: string
  status?: number
  duracaoPrevistaHoras?: number
  numeroExecutores?: number
}

function normalizePayload(payload: unknown): ExternalWorkOrder[] {
  if (Array.isArray(payload)) return payload as ExternalWorkOrder[]
  if (payload && typeof payload === 'object') {
    const anyPayload = payload as any
    if (Array.isArray(anyPayload.workOrders)) return anyPayload.workOrders as ExternalWorkOrder[]
    if (Array.isArray(anyPayload.data)) return anyPayload.data as ExternalWorkOrder[]
  }
  return []
}

function windowBounds(now: Date) {
  const start = new Date(now)
  start.setDate(now.getDate() - 35)
  const end = new Date(now)
  end.setDate(now.getDate() + 35)
  const to = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return { start: to(start), end: to(end) }
}

export function startWorkOrdersPoller() {
  const intervalMs = 30 * 60 * 1000
  const run = async () => {
    try {
      await pollOnce()
    } catch {
      //
    }
  }
  run()
  setInterval(run, intervalMs)
}

export async function pollOnce() {
  const now = Date.now()

  const gasUrl = process.env.GAS_URL
  const raw = gasUrl ? await fetch(gasUrl).then((r) => r.json()) : buildMockDataset(new Date()).itens
  const items = normalizePayload(raw)

  const window = windowBounds(new Date())
  const seenKeysByScope = new Map<string, Set<string>>()

  for (const it of items) {
    if (
      !it.contrato ||
      !it.equipe ||
      !it.dataPlanejada ||
      !it.numero ||
      !it.nome ||
      !it.descricao ||
      !it.local ||
      typeof it.status !== 'number' ||
      typeof it.duracaoPrevistaHoras !== 'number' ||
      typeof it.numeroExecutores !== 'number'
    ) {
      continue
    }

    if (it.dataPlanejada < window.start || it.dataPlanejada > window.end) continue

    const externalKey = it.externalKey ?? `${it.contrato}-${it.equipe}-${it.dataPlanejada}-${it.numero}`
    const scopeKey = `${it.contrato}::${it.equipe}`
    if (!seenKeysByScope.has(scopeKey)) seenKeysByScope.set(scopeKey, new Set())
    seenKeysByScope.get(scopeKey)!.add(externalKey)

    await upsertWorkOrder({
      externalKey,
      contrato: it.contrato,
      equipe: it.equipe,
      dataPlanejada: it.dataPlanejada,
      numero: it.numero,
      nome: it.nome,
      descricao: it.descricao,
      local: it.local,
      status: it.status,
      duracaoPrevistaHoras: it.duracaoPrevistaHoras,
      numeroExecutores: it.numeroExecutores,
      sumiu: false,
      lastSeenAt: now,
    })
  }

  for (const [scopeKey, seen] of seenKeysByScope.entries()) {
    const [contrato, equipe] = scopeKey.split('::')
    await markMissingWorkOrders({
      contrato: contrato as ContractKey,
      equipe,
      start: window.start,
      end: window.end,
      seenExternalKeys: seen,
    })
  }

  await persistStore()
}

