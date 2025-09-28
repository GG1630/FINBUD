import { Hono } from 'hono'
import { getUserFromToken } from '../utils/auth'

const lessons = new Hono<any>()

// Get all modules
lessons.get('/modules', async (c) => {
  try {
    const modules = await c.env.DB.prepare(
      'SELECT * FROM modules ORDER BY order_index'
    ).all()
    
    return c.json({ success: true, modules: modules.results })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch modules: ' + error.message }, 500)
  }
})

// Get lessons by module
lessons.get('/module/:moduleId', async (c) => {
  try {
    const moduleId = c.req.param('moduleId')
    const user = await getUserFromToken(c)
    
    let query = 'SELECT id, module_id, title, description, duration_minutes, points, price_inr, is_premium, order_index FROM lessons WHERE module_id = ?'
    
    // If user is not logged in, only show free lessons
    if (!user) {
      query += ' AND is_premium = 0'
    }
    
    query += ' ORDER BY order_index'
    
    const lessonsData = await c.env.DB.prepare(query).bind(moduleId).all()
    
    // If user is logged in, get their progress
    let progressMap: any = {}
    if (user) {
      const progress = await c.env.DB.prepare(
        'SELECT lesson_id, completed, quiz_score FROM user_progress WHERE user_id = ?'
      ).bind(user.id).all()
      
      progress.results.forEach((p: any) => {
        progressMap[p.lesson_id] = {
          completed: p.completed,
          quiz_score: p.quiz_score
        }
      })
    }
    
    // Add progress info to lessons
    const lessonsWithProgress = lessonsData.results.map((lesson: any) => ({
      ...lesson,
      progress: progressMap[lesson.id] || { completed: false, quiz_score: 0 }
    }))
    
    return c.json({ success: true, lessons: lessonsWithProgress })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch lessons: ' + error.message }, 500)
  }
})

// Get single lesson details
lessons.get('/:lessonId', async (c) => {
  try {
    const lessonId = c.req.param('lessonId')
    const user = await getUserFromToken(c)
    
    const lesson = await c.env.DB.prepare(
      'SELECT * FROM lessons WHERE id = ?'
    ).bind(lessonId).first()
    
    if (!lesson) {
      return c.json({ error: 'Lesson not found' }, 404)
    }
    
    // Check if lesson is premium and user has access
    if (lesson.is_premium && !user) {
      return c.json({ 
        error: 'This is a premium lesson. Please login to access.', 
        requiresAuth: true 
      }, 401)
    }
    
    // Check if user has purchased the lesson
    if (lesson.is_premium && user) {
      const purchase = await c.env.DB.prepare(
        'SELECT id FROM purchases WHERE user_id = ? AND lesson_id = ? AND status = ?'
      ).bind(user.id, lessonId, 'completed').first()
      
      if (!purchase) {
        // Return limited info for unpurchased premium content
        return c.json({
          success: true,
          lesson: {
            id: lesson.id,
            title: lesson.title,
            description: lesson.description,
            price_inr: lesson.price_inr,
            duration_minutes: lesson.duration_minutes,
            points: lesson.points,
            is_premium: true,
            is_locked: true
          }
        })
      }
    }
    
    // Parse resources JSON
    let resources = []
    try {
      resources = lesson.resources ? JSON.parse(lesson.resources as string) : []
    } catch (e) {
      resources = []
    }
    
    // Get user progress if logged in
    let progress = null
    if (user) {
      progress = await c.env.DB.prepare(
        'SELECT completed, quiz_score, quiz_attempts FROM user_progress WHERE user_id = ? AND lesson_id = ?'
      ).bind(user.id, lessonId).first()
    }
    
    return c.json({
      success: true,
      lesson: {
        ...lesson,
        resources,
        progress: progress || { completed: false, quiz_score: 0, quiz_attempts: 0 }
      }
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch lesson: ' + error.message }, 500)
  }
})

// Get all free lessons
lessons.get('/', async (c) => {
  try {
    const user = await getUserFromToken(c)
    
    let query = `
      SELECT l.*, m.title as module_title, m.icon as module_icon 
      FROM lessons l 
      JOIN modules m ON l.module_id = m.id 
      WHERE l.is_premium = 0 
      ORDER BY m.order_index, l.order_index
    `
    
    const lessonsData = await c.env.DB.prepare(query).all()
    
    // Get progress if user is logged in
    let progressMap: any = {}
    if (user) {
      const progress = await c.env.DB.prepare(
        'SELECT lesson_id, completed, quiz_score FROM user_progress WHERE user_id = ?'
      ).bind(user.id).all()
      
      progress.results.forEach((p: any) => {
        progressMap[p.lesson_id] = {
          completed: p.completed,
          quiz_score: p.quiz_score
        }
      })
    }
    
    const lessonsWithProgress = lessonsData.results.map((lesson: any) => ({
      ...lesson,
      progress: progressMap[lesson.id] || { completed: false, quiz_score: 0 }
    }))
    
    return c.json({ success: true, lessons: lessonsWithProgress })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch lessons: ' + error.message }, 500)
  }
})

// Mark lesson as started/completed
lessons.post('/:lessonId/progress', async (c) => {
  try {
    const lessonId = c.req.param('lessonId')
    const { completed } = await c.req.json()
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Check if progress exists
    const existing = await c.env.DB.prepare(
      'SELECT id FROM user_progress WHERE user_id = ? AND lesson_id = ?'
    ).bind(user.id, lessonId).first()
    
    const now = new Date().toISOString()
    
    if (existing) {
      // Update progress
      await c.env.DB.prepare(
        'UPDATE user_progress SET completed = ?, completed_at = ? WHERE user_id = ? AND lesson_id = ?'
      ).bind(completed ? 1 : 0, completed ? now : null, user.id, lessonId).run()
    } else {
      // Create progress
      const progressId = crypto.randomUUID()
      await c.env.DB.prepare(
        'INSERT INTO user_progress (id, user_id, lesson_id, completed, started_at, completed_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(progressId, user.id, lessonId, completed ? 1 : 0, now, completed ? now : null).run()
    }
    
    // Award points if completed
    if (completed) {
      const lesson = await c.env.DB.prepare(
        'SELECT points FROM lessons WHERE id = ?'
      ).bind(lessonId).first()
      
      if (lesson && lesson.points) {
        await c.env.DB.prepare(
          'UPDATE users SET total_points = total_points + ? WHERE id = ?'
        ).bind(lesson.points, user.id).run()
      }
    }
    
    return c.json({ success: true, completed })
  } catch (error: any) {
    return c.json({ error: 'Failed to update progress: ' + error.message }, 500)
  }
})

export const lessonRoutes = lessons