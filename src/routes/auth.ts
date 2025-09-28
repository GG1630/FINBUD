import { Hono } from 'hono'
import { signJWT, hashPassword, comparePassword, generateId } from '../utils/auth'

const auth = new Hono<any>()

// Register new user
auth.post('/register', async (c) => {
  try {
    const { name, email, password } = await c.req.json()
    
    if (!name || !email || !password) {
      return c.json({ error: 'Name, email and password are required' }, 400)
    }
    
    // Check if user exists
    const existingUser = await c.env.DB.prepare(
      'SELECT id FROM users WHERE email = ?'
    ).bind(email).first()
    
    if (existingUser) {
      return c.json({ error: 'Email already registered' }, 400)
    }
    
    // Create new user
    const userId = generateId()
    const hashedPassword = await hashPassword(password)
    
    await c.env.DB.prepare(
      'INSERT INTO users (id, name, email, password, role, total_points, level) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(userId, name, email, hashedPassword, 'student', 0, 1).run()
    
    // Generate token
    const token = await signJWT({ userId, email }, c.env.JWT_SECRET)
    
    // Store session in KV
    await c.env.SESSION_STORE.put(`session:${userId}`, JSON.stringify({
      userId,
      email,
      name,
      createdAt: new Date().toISOString()
    }), { expirationTtl: 86400 * 7 }) // 7 days
    
    return c.json({
      success: true,
      token,
      user: {
        id: userId,
        name,
        email,
        role: 'student',
        total_points: 0,
        level: 1
      }
    })
  } catch (error: any) {
    return c.json({ error: 'Registration failed: ' + error.message }, 500)
  }
})

// Login
auth.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json()
    
    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400)
    }
    
    // Get user
    const user = await c.env.DB.prepare(
      'SELECT id, name, email, password, role, total_points, level FROM users WHERE email = ?'
    ).bind(email).first()
    
    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }
    
    // Verify password
    const validPassword = await comparePassword(password, user.password as string)
    if (!validPassword) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }
    
    // Generate token
    const token = await signJWT({ userId: user.id, email: user.email }, c.env.JWT_SECRET)
    
    // Store session
    await c.env.SESSION_STORE.put(`session:${user.id}`, JSON.stringify({
      userId: user.id,
      email: user.email,
      name: user.name,
      createdAt: new Date().toISOString()
    }), { expirationTtl: 86400 * 7 })
    
    return c.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        total_points: user.total_points,
        level: user.level
      }
    })
  } catch (error: any) {
    return c.json({ error: 'Login failed: ' + error.message }, 500)
  }
})

// Logout
auth.post('/logout', async (c) => {
  const authHeader = c.req.header('Authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    // In production, you might want to blacklist the token
    return c.json({ success: true, message: 'Logged out successfully' })
  }
  return c.json({ success: true })
})

// Verify token
auth.get('/verify', async (c) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ valid: false }, 401)
  }
  
  const token = authHeader.substring(7)
  const { verifyJWT } = await import('../utils/auth')
  const payload = await verifyJWT(token, c.env.JWT_SECRET)
  
  if (!payload) {
    return c.json({ valid: false }, 401)
  }
  
  // Get user details
  const user = await c.env.DB.prepare(
    'SELECT id, name, email, role, total_points, level FROM users WHERE id = ?'
  ).bind(payload.userId).first()
  
  if (!user) {
    return c.json({ valid: false }, 401)
  }
  
  return c.json({
    valid: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      total_points: user.total_points,
      level: user.level
    }
  })
})

export const authRoutes = auth