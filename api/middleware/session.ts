import crypto from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import { getCookieValue } from '../lib/cookies.js'
import { findSession, findUser } from '../store.js'
import type { SessionUser, UserRole } from '../domain/types.js'

declare module 'express-serve-static-core' {
  interface Request {
    user?: SessionUser
  }
}

const COOKIE_NAME = 'wp_session'

function sha256(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex')
}

export function createSessionToken() {
  return crypto.randomBytes(32).toString('hex')
}

export async function loadSessionUser(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = getCookieValue(req.headers.cookie, COOKIE_NAME)
    if (!token) return next()

    const tokenHash = sha256(token)
    const session = await findSession(tokenHash)
    if (!session) return next()

    const user = (await findUser(session.username)) as
      | { username: string; email: string; role: UserRole }
      | undefined

    if (!user) return next()
    req.user = { username: user.username, email: user.email, role: user.role }
    next()
  } catch {
    next()
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Não autenticado' })
    return
  }
  next()
}

export function requireNotClient(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Não autenticado' })
    return
  }
  if (req.user.role === 'CLIENTE') {
    res.status(403).json({ success: false, error: 'Sem permissão' })
    return
  }
  next()
}

export const sessionCookie = {
  name: COOKIE_NAME,
  maxAgeSeconds: 60 * 60 * 24 * 7,
}

export function hashSessionToken(token: string) {
  return sha256(token)
}

