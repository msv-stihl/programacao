import crypto from 'node:crypto'

const KEY_LEN = 64

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex')
  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LEN, (err, key) => {
      if (err) return reject(err)
      resolve(key as Buffer)
    })
  })
  return `scrypt:${salt}:${derivedKey.toString('hex')}`
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  const [algo, salt, keyHex] = passwordHash.split(':')
  if (algo !== 'scrypt' || !salt || !keyHex) return false

  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LEN, (err, key) => {
      if (err) return reject(err)
      resolve(key as Buffer)
    })
  })

  const a = Buffer.from(keyHex, 'hex')
  const b = Buffer.from(derivedKey.toString('hex'), 'hex')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

