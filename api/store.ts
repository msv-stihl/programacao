import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ContractKey, UserRole } from './domain/types.js'
import { hashPassword } from './lib/password.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DATA_DIR = path.join(__dirname, 'data')
const STORE_PATH = path.join(DATA_DIR, 'store.json')
const TMP_PATH = path.join(DATA_DIR, 'store.tmp.json')

type StoreUser = {
  id: string
  username: string
  email: string
  role: UserRole
  passwordHash: string
  createdAt: number
  updatedAt: number
}

type StoreSession = {
  id: string
  tokenHash: string
  username: string
  expiresAt: number
  createdAt: number
}

type StoreResetToken = {
  id: string
  tokenHash: string
  username: string
  expiresAt: number
  usedAt: number | null
  createdAt: number
}

export type StoreWorkOrder = {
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
  lastSeenAt: number
  createdAt: number
  updatedAt: number
}

type StoreEdit = {
  workOrderId: string
  executores1: string
  executores2: string
  recursos: string
  observacoes: string
  updatedByUsername: string
  updatedAt: number
}

type Store = {
  users: StoreUser[]
  sessions: StoreSession[]
  resetTokens: StoreResetToken[]
  workOrders: StoreWorkOrder[]
  edits: StoreEdit[]
}

type SeedUser = { username: string; email: string; role: UserRole }

const SEED_USERS: SeedUser[] = [
  { username: 'wesley.luz', role: 'PLANEJADOR', email: 'wesley.luz@manserv.com.br' },
  { username: 'renata.algayer', role: 'PLANEJADOR', email: 'renata.algayer@manserv.com.br' },
  { username: 'nathalia.escouto', role: 'PLANEJADOR', email: 'nathalia.escouto@manserv.com.br' },
  { username: 'cassiano.santos', role: 'PLANEJADOR', email: 'cassiano.santos@manserv.com.br' },
  { username: 'rodrigo.ferranti', role: 'LIDERANCA', email: 'rodrigo.ferranti@manserv.com.br' },
  { username: 'roger.flores', role: 'LIDERANCA', email: 'roger.flores@manserv.com.br' },
  { username: 'darlan.michaelsen', role: 'LIDERANCA', email: 'darlan.michaelsen@manserv.com.br' },
  { username: 'daniela.puhl', role: 'LIDERANCA', email: 'daniela.puhl@manserv.com.br' },
  { username: 'gustavo.barth', role: 'CLIENTE', email: 'gustavo.barth@stihl.com.br' },
  { username: 'lucas.brandalise', role: 'CLIENTE', email: 'lucas.brandalise@stihl.com.br' },
  { username: 'fabio.marques', role: 'CLIENTE', email: 'fabio.marques@stihl.com.br' },
  { username: 'vanessa.bieger', role: 'CLIENTE', email: 'vanessa.bieger@manserv.com.br' },
  { username: 'tariana.neves', role: 'CLIENTE', email: 'tariana.neves@manserv.com.br' },
  { username: 'pablo.manganeli', role: 'CLIENTE', email: 'pablo.manganeli@manserv.com.br' },
]

let store: Store | undefined

function atomicWriteJson(filePath: string, tmpPath: string, data: unknown) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8')
  fs.renameSync(tmpPath, filePath)
}

function readStoreFile(): Store | undefined {
  if (!fs.existsSync(STORE_PATH)) return undefined
  const raw = fs.readFileSync(STORE_PATH, 'utf-8')
  return JSON.parse(raw) as Store
}

export async function getStore() {
  if (store) return store

  fs.mkdirSync(DATA_DIR, { recursive: true })
  const existing = readStoreFile()
  if (existing) {
    store = existing
    return store
  }

  const now = Date.now()
  const defaultHash = await hashPassword('Temp@pass123')
  store = {
    users: SEED_USERS.map((u) => ({
      id: crypto.randomUUID(),
      username: u.username,
      email: u.email,
      role: u.role,
      passwordHash: defaultHash,
      createdAt: now,
      updatedAt: now,
    })),
    sessions: [],
    resetTokens: [],
    workOrders: [],
    edits: [],
  }
  atomicWriteJson(STORE_PATH, TMP_PATH, store)
  return store
}

export async function persistStore() {
  if (!store) return
  atomicWriteJson(STORE_PATH, TMP_PATH, store)
}

export async function findUser(username: string) {
  const s = await getStore()
  return s.users.find((u) => u.username === username)
}

export async function updateUserPassword(username: string, passwordHash: string) {
  const s = await getStore()
  const u = s.users.find((x) => x.username === username)
  if (!u) return false
  u.passwordHash = passwordHash
  u.updatedAt = Date.now()
  await persistStore()
  return true
}

export async function createSession(args: { tokenHash: string; username: string; expiresAt: number }) {
  const s = await getStore()
  s.sessions.push({
    id: crypto.randomUUID(),
    tokenHash: args.tokenHash,
    username: args.username,
    expiresAt: args.expiresAt,
    createdAt: Date.now(),
  })
  await persistStore()
}

export async function deleteSession(tokenHash: string) {
  const s = await getStore()
  s.sessions = s.sessions.filter((x) => x.tokenHash !== tokenHash)
  await persistStore()
}

export async function findSession(tokenHash: string) {
  const s = await getStore()
  const now = Date.now()
  const session = s.sessions.find((x) => x.tokenHash === tokenHash)
  if (!session) return undefined
  if (session.expiresAt <= now) return undefined
  return session
}

export async function createResetToken(args: {
  tokenHash: string
  username: string
  expiresAt: number
}) {
  const s = await getStore()
  s.resetTokens.push({
    id: crypto.randomUUID(),
    tokenHash: args.tokenHash,
    username: args.username,
    expiresAt: args.expiresAt,
    usedAt: null,
    createdAt: Date.now(),
  })
  await persistStore()
}

export async function findResetToken(tokenHash: string) {
  const s = await getStore()
  return s.resetTokens.find((x) => x.tokenHash === tokenHash)
}

export async function markResetTokenUsed(id: string) {
  const s = await getStore()
  const tok = s.resetTokens.find((x) => x.id === id)
  if (!tok) return false
  tok.usedAt = Date.now()
  await persistStore()
  return true
}

export async function upsertWorkOrder(args: Omit<StoreWorkOrder, 'id' | 'createdAt' | 'updatedAt'>) {
  const s = await getStore()
  const idx = s.workOrders.findIndex(
    (x) =>
      x.externalKey === args.externalKey &&
      x.contrato === args.contrato &&
      x.equipe === args.equipe &&
      x.dataPlanejada === args.dataPlanejada,
  )
  const now = Date.now()
  if (idx === -1) {
    s.workOrders.push({
      id: crypto.randomUUID(),
      ...args,
      createdAt: now,
      updatedAt: now,
    })
  } else {
    const curr = s.workOrders[idx]
    s.workOrders[idx] = {
      ...curr,
      ...args,
      sumiu: false,
      updatedAt: now,
    }
  }
}

export async function markMissingWorkOrders(args: {
  contrato: ContractKey
  equipe: string
  start: string
  end: string
  seenExternalKeys: Set<string>
}) {
  const s = await getStore()
  const now = Date.now()
  for (const wo of s.workOrders) {
    if (
      wo.contrato !== args.contrato ||
      wo.equipe !== args.equipe ||
      wo.dataPlanejada < args.start ||
      wo.dataPlanejada > args.end
    ) {
      continue
    }
    if (wo.sumiu) continue
    if (!args.seenExternalKeys.has(wo.externalKey)) {
      wo.sumiu = true
      wo.updatedAt = now
    }
  }
}

export async function listWorkOrdersForRange(args: {
  contrato: ContractKey
  equipe: string
  start: string
  end: string
}) {
  const s = await getStore()
  const items = s.workOrders
    .filter(
      (x) =>
        x.contrato === args.contrato &&
        x.equipe === args.equipe &&
        x.dataPlanejada >= args.start &&
        x.dataPlanejada <= args.end,
    )
    .sort((a, b) =>
      a.dataPlanejada !== b.dataPlanejada
        ? a.dataPlanejada.localeCompare(b.dataPlanejada)
        : a.status !== b.status
          ? a.status - b.status
          : a.numero.localeCompare(b.numero),
    )

  const editsById = new Map(s.edits.map((e) => [e.workOrderId, e]))
  return items.map((x) => ({
    ...x,
    executores1: editsById.get(x.id)?.executores1 ?? '',
    executores2: editsById.get(x.id)?.executores2 ?? '',
    recursos: editsById.get(x.id)?.recursos ?? '',
    observacoes: editsById.get(x.id)?.observacoes ?? '',
  }))
}

export async function upsertEdit(args: {
  workOrderId: string
  executores1: string
  executores2: string
  recursos: string
  observacoes: string
  updatedByUsername: string
}) {
  const s = await getStore()
  const now = Date.now()
  const idx = s.edits.findIndex((x) => x.workOrderId === args.workOrderId)
  if (idx === -1) {
    s.edits.push({ ...args, updatedAt: now })
  } else {
    s.edits[idx] = { ...args, updatedAt: now }
  }
  await persistStore()
}

export async function workOrderExists(id: string) {
  const s = await getStore()
  return s.workOrders.some((x) => x.id === id)
}

