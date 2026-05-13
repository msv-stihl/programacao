/**
 * This is a user authentication API route demo.
 * Handle user registration, login, token management, etc.
 */
import crypto from 'node:crypto'
import { Router, type Request, type Response } from 'express'
import { verifyPassword, hashPassword } from '../lib/password.js'
import { buildSetCookie } from '../lib/cookies.js'
import {
  createSessionToken,
  hashSessionToken,
  requireAuth,
  sessionCookie,
} from '../middleware/session.js'
import { sendResetEmail } from '../lib/mail.js'
import {
  createResetToken,
  createSession,
  deleteSession,
  findResetToken,
  findUser,
  markResetTokenUsed,
  updateUserPassword,
} from '../store.js'

const router = Router()

function sha256(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex')
}

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { username, password } = (req.body ?? {}) as {
    username?: string
    password?: string
  }
  if (!username || !password) {
    res.status(400).json({ success: false, error: 'Usuário e senha são obrigatórios' })
    return
  }

  const user = await findUser(username)

  if (!user) {
    res.status(401).json({ success: false, error: 'Usuário ou senha inválidos' })
    return
  }

  const ok = await verifyPassword(password, user.passwordHash)
  if (!ok) {
    res.status(401).json({ success: false, error: 'Usuário ou senha inválidos' })
    return
  }

  const token = createSessionToken()
  const tokenHash = hashSessionToken(token)
  const now = Date.now()
  const expiresAt = now + sessionCookie.maxAgeSeconds * 1000

  await createSession({ tokenHash, username: user.username, expiresAt })

  res.setHeader(
    'Set-Cookie',
    buildSetCookie(sessionCookie.name, token, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
      maxAgeSeconds: sessionCookie.maxAgeSeconds,
      path: '/',
    }),
  )

  res.status(200).json({
    success: true,
    user: { username: user.username, email: user.email, role: user.role },
  })
})

router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  const cookie = req.headers.cookie
  const token = cookie
    ?.split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(`${sessionCookie.name}=`))
    ?.split('=')
    ?.slice(1)
    ?.join('=')

  if (token) {
    await deleteSession(hashSessionToken(token))
  }

  res.setHeader(
    'Set-Cookie',
    buildSetCookie(sessionCookie.name, '', {
      httpOnly: true,
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
      maxAgeSeconds: 0,
      path: '/',
    }),
  )
  res.status(200).json({ success: true })
})

router.get('/me', requireAuth, async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({ success: true, user: req.user })
})

router.post(
  '/solicitar-redefinicao',
  async (req: Request, res: Response): Promise<void> => {
    const { username } = (req.body ?? {}) as { username?: string }
    if (!username) {
      res.status(400).json({ success: false, error: 'Informe o usuário' })
      return
    }

    const user = await findUser(username)

    if (!user) {
      res.status(200).json({ success: true })
      return
    }

    const token = crypto.randomBytes(32).toString('hex')
    const tokenHash = sha256(token)
    const now = Date.now()
    const expiresAt = now + 60 * 60 * 1000

    await createResetToken({ tokenHash, username: user.username, expiresAt })

    const origin = process.env.APP_ORIGIN || 'http://localhost:5173'
    const resetLink = `${origin}/redefinir-senha?token=${token}`

    const result = await sendResetEmail({ to: user.email, resetLink })
    if (!result.sent && process.env.NODE_ENV !== 'production') {
      res.status(200).json({ success: true, token })
      return
    }

    res.status(200).json({ success: true })
  },
)

router.post('/redefinir-senha', async (req: Request, res: Response): Promise<void> => {
  const { token, novaSenha } = (req.body ?? {}) as {
    token?: string
    novaSenha?: string
  }

  if (!token || !novaSenha) {
    res.status(400).json({ success: false, error: 'Token e nova senha são obrigatórios' })
    return
  }

  const tokenHash = sha256(token)
  const now = Date.now()

  const row = await findResetToken(tokenHash)

  if (!row || row.usedAt !== null || row.expiresAt <= now) {
    res.status(400).json({ success: false, error: 'Token inválido ou expirado' })
    return
  }

  const passwordHash = await hashPassword(novaSenha)
  await updateUserPassword(row.username, passwordHash)
  await markResetTokenUsed(row.id)

  res.status(200).json({ success: true })
})

export default router
