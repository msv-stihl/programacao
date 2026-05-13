import { create } from 'zustand'
import type { SessionUser } from '@shared/types'

type AuthState = {
  user: SessionUser | null
  loading: boolean
  error: string | null
  fetchMe: () => Promise<void>
  login: (opts: { username: string; password: string }) => Promise<boolean>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  error: null,
  fetchMe: async () => {
    set({ loading: true, error: null })
    try {
      const res = await fetch('/api/auth/me')
      if (!res.ok) {
        set({ user: null, loading: false })
        return
      }
      const json = (await res.json()) as { success: boolean; user?: SessionUser }
      set({ user: json.user ?? null, loading: false })
    } catch {
      set({ user: null, loading: false })
    }
  },
  login: async ({ username, password }) => {
    set({ loading: true, error: null })
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const json = (await res.json()) as any
      if (!res.ok) {
        set({ loading: false, error: json?.error ?? 'Falha no login' })
        return false
      }
      set({ user: json.user ?? null, loading: false, error: null })
      return true
    } catch {
      set({ loading: false, error: 'Falha no login' })
      return false
    }
  },
  logout: async () => {
    set({ loading: true })
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      //
    }
    set({ user: null, loading: false })
  },
}))

