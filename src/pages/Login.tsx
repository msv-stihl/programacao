import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

export default function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const loading = useAuthStore((s) => s.loading)
  const error = useAuthStore((s) => s.error)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const canSubmit = useMemo(() => username.trim().length > 0 && password.length > 0, [username, password])

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <div className="mx-auto flex min-h-screen w-full max-w-[540px] items-center px-6">
        <div className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <div className="text-xs font-semibold tracking-wide text-zinc-500">WEEKLY PROGRAMMING</div>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-900">Entrar</h1>
            <div className="mt-2 text-sm text-zinc-600">Acesse o calendário semanal de ordens de serviço.</div>
          </div>

          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault()
              if (!canSubmit) return
              const ok = await login({ username: username.trim(), password })
              if (ok) navigate('/', { replace: true })
            }}
          >
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700">Usuário</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-zinc-400"
                placeholder="ex.: wesley.luz"
                autoComplete="username"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700">Senha</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-zinc-400"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              disabled={!canSubmit || loading}
              className="h-11 w-full rounded-xl bg-[var(--accent)] text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
            >
              {loading ? 'Entrando…' : 'Entrar'}
            </button>

            <div className="flex items-center justify-between text-sm">
              <Link className="text-zinc-700 underline-offset-4 hover:underline" to="/redefinir-senha">
                Esqueci minha senha
              </Link>
              <div className="text-xs text-zinc-500">Senha padrão: Temp@pass123</div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

