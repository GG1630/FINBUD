import { Hono } from 'hono'
import { getUserFromToken } from '../utils/auth'

const profile = new Hono<any>()

// Get user profile
profile.get('/', async (c) => {
  try {
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Get additional profile stats
    const stats = await c.env.DB.prepare(`
      SELECT 
        COUNT(DISTINCT up.lesson_id) as lessons_completed,
        COUNT(DISTINCT p.id) as premium_purchases,
        COUNT(DISTINCT ub.badge_id) as badges_earned
      FROM users u
      LEFT JOIN user_progress up ON u.id = up.user_id AND up.completed = 1
      LEFT JOIN purchases p ON u.id = p.user_id AND p.status = 'completed'
      LEFT JOIN user_badges ub ON u.id = ub.user_id
      WHERE u.id = ?
    `).bind(user.id).first()
    
    const level = Math.floor(user.total_points / 100) + 1
    const pointsForNextLevel = (level * 100) - user.total_points
    
    return c.json({
      success: true,
      profile: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        total_points: user.total_points,
        level,
        pointsForNextLevel,
        stats: {
          lessonsCompleted: stats?.lessons_completed || 0,
          premiumPurchases: stats?.premium_purchases || 0,
          badgesEarned: stats?.badges_earned || 0
        }
      }
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch profile: ' + error.message }, 500)
  }
})

// Update profile
profile.put('/', async (c) => {
  try {
    const { name } = await c.req.json()
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    if (!name || name.trim().length < 2) {
      return c.json({ error: 'Name must be at least 2 characters' }, 400)
    }
    
    await c.env.DB.prepare(
      'UPDATE users SET name = ?, updated_at = ? WHERE id = ?'
    ).bind(name, new Date().toISOString(), user.id).run()
    
    return c.json({
      success: true,
      message: 'Profile updated successfully'
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to update profile: ' + error.message }, 500)
  }
})

// Get badges
profile.get('/badges', async (c) => {
  try {
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Get earned badges
    const earnedBadges = await c.env.DB.prepare(`
      SELECT b.*, ub.earned_at
      FROM user_badges ub
      JOIN badges b ON ub.badge_id = b.id
      WHERE ub.user_id = ?
      ORDER BY ub.earned_at DESC
    `).bind(user.id).all()
    
    // Get all available badges
    const allBadges = await c.env.DB.prepare(
      'SELECT * FROM badges ORDER BY points_required'
    ).all()
    
    // Mark which badges are earned
    const earnedIds = new Set(earnedBadges.results.map((b: any) => b.id))
    const badgesWithStatus = allBadges.results.map((badge: any) => ({
      ...badge,
      earned: earnedIds.has(badge.id),
      earnedAt: earnedBadges.results.find((e: any) => e.id === badge.id)?.earned_at
    }))
    
    return c.json({
      success: true,
      badges: badgesWithStatus,
      totalEarned: earnedBadges.results.length,
      totalAvailable: allBadges.results.length
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch badges: ' + error.message }, 500)
  }
})

// Generate share link for lesson
profile.get('/share/:lessonId', async (c) => {
  try {
    const lessonId = c.req.param('lessonId')
    
    const lesson = await c.env.DB.prepare(`
      SELECT l.id, l.title, l.description, m.title as module_title
      FROM lessons l
      JOIN modules m ON l.module_id = m.id
      WHERE l.id = ?
    `).bind(lessonId).first()
    
    if (!lesson) {
      return c.json({ error: 'Lesson not found' }, 404)
    }
    
    // In production, use actual domain
    const baseUrl = c.env.ENVIRONMENT === 'production' 
      ? 'https://finance-buddy.pages.dev'
      : 'http://localhost:3000'
    
    const shareUrl = `${baseUrl}/lesson/${lessonId}`
    
    return c.json({
      success: true,
      lesson: {
        title: lesson.title,
        description: lesson.description,
        moduleTitle: lesson.module_title
      },
      shareUrl,
      qrData: shareUrl // Frontend will generate QR code from this
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to generate share link: ' + error.message }, 500)
  }
})

export const profileRoutes = profile