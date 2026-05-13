import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

export default function RedefinirSenha() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''

  const [username, setUsername] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState<string | null>(null)
  const [tokenDev, setTokenDev] = useState<string | null>(null)

  const canSubmitRequest = useMemo(() => username.trim().length > 0, [username])
  const canSubmitReset = useMemo(() => novaSenha.length >= 6 && token.length > 0, [novaSenha, token])

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <div className="mx-auto flex min-h-screen w-full max-w-[640px] items-center px-6">
        <div className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <div className="text-xs font-semibold tracking-wide text-zinc-500">WEEKLY PROGRAMMING</div>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-900">Redefinir senha</h1>
            <div className="mt-2 text-sm text-zinc-600">
              {token ? 'Defina uma nova senha usando o link recebido por e-mail.' : 'Informe seu usuário para receber o link por e-mail.'}
            </div>
          </div>

          {!token ? (
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault()
                if (!canSubmitRequest) return
                setStatus('loading')
                setMessage(null)
                setTokenDev(null)
                try {
                  const res = await fetch('/api/auth/solicitar-redefinicao', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: username.trim() }),
                  })
                  const json = (await res.json()) as any
                  if (!res.ok) {
                    setStatus('error')
                    setMessage(json?.error ?? 'Falha ao solicitar redefinição')
                    return
                  }
                  setStatus('ok')
                  setMessage('Se o usuário existir, um link será enviado ao e-mail cadastrado.')
                  if (json?.token) setTokenDev(String(json.token))
                } catch {
                  setStatus('error')
                  setMessage('Falha ao solicitar redefinição')
                }
              }}
            >
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700">Usuário</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-zinc-400"
                  placeholder="ex.: wesley.luz"
                />
              </div>

              {message ? (
                <div
                  className={[
                    'rounded-xl px-3 py-2 text-sm',
                    status === 'error'
                      ? 'border border-red-200 bg-red-50 text-red-700'
                      : 'border border-zinc-200 bg-zinc-50 text-zinc-700',
                  ].join(' ')}
                >
                  {message}
                </div>
              ) : null}

              {tokenDev ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  Modo desenvolvimento: token gerado: <span className="font-mono">{tokenDev}</span>
                  <div className="mt-2">
                    <a className="underline-offset-4 hover:underline" href={`/redefinir-senha?token=${tokenDev}`}>
                      Abrir link
                    </a>
                  </div>
                </div>
              ) : null}

              <button
                disabled={!canSubmitRequest || status === 'loading'}
                className="h-11 w-full rounded-xl bg-[var(--accent)] text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
              >
                {status === 'loading' ? 'Enviando…' : 'Enviar link'}
              </button>

              <div className="text-sm">
                <Link className="text-zinc-700 underline-offset-4 hover:underline" to="/login">
                  Voltar para o login
                </Link>
              </div>
            </form>
          ) : (
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault()
                if (!canSubmitReset) return
                setStatus('loading')
                setMessage(null)
                try {
                  const res = await fetch('/api/auth/redefinir-senha', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token, novaSenha }),
                  })
                  const json = (await res.json()) as any
                  if (!res.ok) {
                    setStatus('error')
                    setMessage(json?.error ?? 'Falha ao redefinir senha')
                    return
                  }
                  setStatus('ok')
                  setMessage('Senha alterada com sucesso. Você já pode entrar.')
                } catch {
                  setStatus('error')
                  setMessage('Falha ao redefinir senha')
                }
              }}
            >
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700">Nova senha</label>
                <input
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-zinc-400"
                  type="password"
                  placeholder="mínimo 6 caracteres"
                  autoComplete="new-password"
                />
              </div>

              {message ? (
                <div
                  className={[
                    'rounded-xl px-3 py-2 text-sm',
                    status === 'error'
                      ? 'border border-red-200 bg-red-50 text-red-700'
                      : 'border border-zinc-200 bg-zinc-50 text-zinc-700',
                  ].join(' ')}
                >
                  {message}
                </div>
              ) : null}

              <button
                disabled={!canSubmitReset || status === 'loading'}
                className="h-11 w-full rounded-xl bg-[var(--accent)] text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
              >
                {status === 'loading' ? 'Salvando…' : 'Salvar nova senha'}
              </button>

              <div className="text-sm">
                <Link className="text-zinc-700 underline-offset-4 hover:underline" to="/login">
                  Voltar para o login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

