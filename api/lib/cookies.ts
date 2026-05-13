export function getCookieValue(cookieHeader: string | undefined, name: string) {
  if (!cookieHeader) return undefined
  const parts = cookieHeader.split(';')
  for (const part of parts) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
  return undefined
}

export function buildSetCookie(
  name: string,
  value: string,
  opts: {
    httpOnly?: boolean
    sameSite?: 'Lax' | 'Strict' | 'None'
    secure?: boolean
    path?: string
    maxAgeSeconds?: number
  } = {},
) {
  const pairs: string[] = []
  pairs.push(`${name}=${encodeURIComponent(value)}`)
  pairs.push(`Path=${opts.path ?? '/'}`)
  if (opts.maxAgeSeconds !== undefined) pairs.push(`Max-Age=${opts.maxAgeSeconds}`)
  if (opts.httpOnly) pairs.push('HttpOnly')
  if (opts.secure) pairs.push('Secure')
  if (opts.sameSite) pairs.push(`SameSite=${opts.sameSite}`)
  return pairs.join('; ')
}

