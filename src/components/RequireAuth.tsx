import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

export default function RequireAuth(props: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user)
  const loading = useAuthStore((s) => s.loading)
  const fetchMe = useAuthStore((s) => s.fetchMe)

  useEffect(() => {
    if (!user) fetchMe()
  }, [user, fetchMe])

  if (loading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--fg)]">
        <div className="text-sm text-zinc-600">Carregando…</div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  return <>{props.children}</>
}

