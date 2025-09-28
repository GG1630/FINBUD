import { Hono } from 'hono'
import { getUserFromToken } from '../utils/auth'

const progress = new Hono<any>()

// Get user's overall progress
progress.get('/dashboard', async (c) => {
  try {
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Get overall stats
    const stats = await c.env.DB.prepare(`
      SELECT 
        COUNT(DISTINCT up.lesson_id) as lessons_completed,
        COUNT(DISTINCT CASE WHEN up.quiz_score >= 80 THEN up.lesson_id END) as quizzes_passed,
        AVG(up.quiz_score) as avg_quiz_score,
        SUM(l.points) as total_points_earned
      FROM user_progress up
      JOIN lessons l ON up.lesson_id = l.id
      WHERE up.user_id = ? AND up.completed = 1
    `).bind(user.id).first()
    
    // Get total available lessons
    const totalLessons = await c.env.DB.prepare(
      'SELECT COUNT(*) as count FROM lessons WHERE is_premium = 0'
    ).first()
    
    // Get module-wise progress
    const moduleProgress = await c.env.DB.prepare(`
      SELECT 
        m.id,
        m.title,
        m.icon,
        COUNT(DISTINCT l.id) as total_lessons,
        COUNT(DISTINCT CASE WHEN up.completed = 1 THEN l.id END) as completed_lessons
      FROM modules m
      LEFT JOIN lessons l ON m.id = l.module_id AND l.is_premium = 0
      LEFT JOIN user_progress up ON l.id = up.lesson_id AND up.user_id = ?
      GROUP BY m.id, m.title, m.icon
      ORDER BY m.order_index
    `).bind(user.id).all()
    
    // Get recent activity
    const recentActivity = await c.env.DB.prepare(`
      SELECT 
        l.title as lesson_title,
        m.title as module_title,
        up.completed,
        up.quiz_score,
        up.completed_at
      FROM user_progress up
      JOIN lessons l ON up.lesson_id = l.id
      JOIN modules m ON l.module_id = m.id
      WHERE up.user_id = ?
      ORDER BY up.completed_at DESC
      LIMIT 5
    `).bind(user.id).all()
    
    // Get user badges
    const badges = await c.env.DB.prepare(`
      SELECT b.name, b.description, b.icon, ub.earned_at
      FROM user_badges ub
      JOIN badges b ON ub.badge_id = b.id
      WHERE ub.user_id = ?
      ORDER BY ub.earned_at DESC
    `).bind(user.id).all()
    
    // Calculate level based on points
    const level = Math.floor(user.total_points / 100) + 1
    
    // Calculate progress percentage
    const progressPercentage = totalLessons?.count 
      ? Math.round((stats?.lessons_completed || 0) / totalLessons.count * 100)
      : 0
    
    return c.json({
      success: true,
      user: {
        name: user.name,
        email: user.email,
        total_points: user.total_points,
        level
      },
      stats: {
        lessons_completed: stats?.lessons_completed || 0,
        total_lessons: totalLessons?.count || 0,
        quizzes_passed: stats?.quizzes_passed || 0,
        avg_quiz_score: Math.round(stats?.avg_quiz_score || 0),
        total_points_earned: stats?.total_points_earned || 0,
        progress_percentage: progressPercentage
      },
      moduleProgress: moduleProgress.results,
      recentActivity: recentActivity.results,
      badges: badges.results
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch dashboard: ' + error.message }, 500)
  }
})

// Get leaderboard
progress.get('/leaderboard', async (c) => {
  try {
    const topUsers = await c.env.DB.prepare(`
      SELECT 
        u.name,
        u.total_points,
        u.level,
        COUNT(DISTINCT up.lesson_id) as lessons_completed
      FROM users u
      LEFT JOIN user_progress up ON u.id = up.user_id AND up.completed = 1
      GROUP BY u.id, u.name, u.total_points, u.level
      ORDER BY u.total_points DESC
      LIMIT 10
    `).all()
    
    return c.json({ success: true, leaderboard: topUsers.results })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch leaderboard: ' + error.message }, 500)
  }
})

// Get certificate data
progress.get('/certificate/:lessonId', async (c) => {
  try {
    const lessonId = c.req.param('lessonId')
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Check if user completed the lesson with good score
    const progressData = await c.env.DB.prepare(`
      SELECT 
        up.completed,
        up.quiz_score,
        up.completed_at,
        l.title as lesson_title,
        m.title as module_title
      FROM user_progress up
      JOIN lessons l ON up.lesson_id = l.id
      JOIN modules m ON l.module_id = m.id
      WHERE up.user_id = ? AND up.lesson_id = ?
    `).bind(user.id, lessonId).first()
    
    if (!progressData || !progressData.completed || progressData.quiz_score < 70) {
      return c.json({ 
        error: 'Certificate requires lesson completion with at least 70% quiz score' 
      }, 400)
    }
    
    return c.json({
      success: true,
      certificate: {
        userName: user.name,
        lessonTitle: progressData.lesson_title,
        moduleTitle: progressData.module_title,
        score: progressData.quiz_score,
        completedAt: progressData.completed_at,
        certificateId: `FB-${user.id.substring(0, 8)}-${lessonId.substring(0, 8)}`.toUpperCase()
      }
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to generate certificate: ' + error.message }, 500)
  }
})

export const progressRoutes = progress