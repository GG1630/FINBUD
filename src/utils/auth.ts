import { Context } from 'hono'
import * as bcrypt from 'bcryptjs'

// Simple JWT implementation for Cloudflare Workers
export async function signJWT(payload: any, secret: string): Promise<string> {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = btoa(JSON.stringify(payload))
  const message = `${header}.${body}`
  
  const encoder = new TextEncoder()
  const data = encoder.encode(message)
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  
  const signature = await crypto.subtle.sign('HMAC', key, data)
  const signatureStr = btoa(String.fromCharCode(...new Uint8Array(signature)))
  
  return `${message}.${signatureStr}`
}

export async function verifyJWT(token: string, secret: string): Promise<any> {
  try {
    const [header, payload, signature] = token.split('.')
    const message = `${header}.${payload}`
    
    const encoder = new TextEncoder()
    const data = encoder.encode(message)
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )
    
    const signatureBytes = Uint8Array.from(atob(signature), c => c.charCodeAt(0))
    const valid = await crypto.subtle.verify('HMAC', key, signatureBytes, data)
    
    if (valid) {
      return JSON.parse(atob(payload))
    }
    return null
  } catch (e) {
    return null
  }
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

export function generateId(): string {
  return crypto.randomUUID()
}

export async function getUserFromToken(c: Context<any>): Promise<any> {
  const authHeader = c.req.header('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  
  const token = authHeader.substring(7)
  const payload = await verifyJWT(token, c.env.JWT_SECRET)
  
  if (!payload || !payload.userId) {
    return null
  }
  
  const user = await c.env.DB.prepare(
    'SELECT id, email, name, role, total_points, level FROM users WHERE id = ?'
  ).bind(payload.userId).first()
  
  return user
}