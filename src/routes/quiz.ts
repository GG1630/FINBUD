import { Hono } from 'hono'
import { getUserFromToken } from '../utils/auth'

const quiz = new Hono<any>()

// Get quiz questions for a lesson
quiz.get('/lesson/:lessonId', async (c) => {
  try {
    const lessonId = c.req.param('lessonId')
    
    const questions = await c.env.DB.prepare(
      'SELECT id, question, options, points FROM quizzes WHERE lesson_id = ? ORDER BY RANDOM()'
    ).bind(lessonId).all()
    
    // Parse options JSON
    const formattedQuestions = questions.results.map((q: any) => ({
      id: q.id,
      question: q.question,
      options: JSON.parse(q.options),
      points: q.points
    }))
    
    return c.json({ success: true, questions: formattedQuestions })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch quiz: ' + error.message }, 500)
  }
})

// Submit quiz answers
quiz.post('/submit', async (c) => {
  try {
    const { lessonId, answers } = await c.req.json()
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Get correct answers
    const questions = await c.env.DB.prepare(
      'SELECT id, correct_answer, explanation, points FROM quizzes WHERE lesson_id = ?'
    ).bind(lessonId).all()
    
    let totalScore = 0
    let maxScore = 0
    const results: any[] = []
    
    questions.results.forEach((q: any) => {
      const userAnswer = answers[q.id]
      const isCorrect = userAnswer === q.correct_answer
      
      if (isCorrect) {
        totalScore += q.points
      }
      maxScore += q.points
      
      results.push({
        questionId: q.id,
        correct: isCorrect,
        correctAnswer: q.correct_answer,
        userAnswer,
        explanation: q.explanation
      })
    })
    
    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0
    
    // Update user progress
    const existing = await c.env.DB.prepare(
      'SELECT id, quiz_attempts FROM user_progress WHERE user_id = ? AND lesson_id = ?'
    ).bind(user.id, lessonId).first()
    
    if (existing) {
      await c.env.DB.prepare(
        'UPDATE user_progress SET quiz_score = ?, quiz_attempts = quiz_attempts + 1 WHERE user_id = ? AND lesson_id = ?'
      ).bind(percentage, user.id, lessonId).run()
    } else {
      const progressId = crypto.randomUUID()
      await c.env.DB.prepare(
        'INSERT INTO user_progress (id, user_id, lesson_id, quiz_score, quiz_attempts) VALUES (?, ?, ?, ?, ?)'
      ).bind(progressId, user.id, lessonId, percentage, 1).run()
    }
    
    // Award points for quiz completion
    await c.env.DB.prepare(
      'UPDATE users SET total_points = total_points + ? WHERE id = ?'
    ).bind(totalScore, user.id).run()
    
    // Check for badge achievements
    const badges = []
    
    // First quiz badge
    if (!existing || existing.quiz_attempts === 0) {
      badges.push({
        name: 'Quiz Starter',
        description: 'Completed your first quiz!'
      })
    }
    
    // Perfect score badge
    if (percentage === 100) {
      badges.push({
        name: 'Perfect Score',
        description: 'Scored 100% on a quiz!'
      })
    }
    
    return c.json({
      success: true,
      score: totalScore,
      maxScore,
      percentage,
      results,
      badges,
      pointsEarned: totalScore
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to submit quiz: ' + error.message }, 500)
  }
})

// Get quiz history for a user
quiz.get('/history', async (c) => {
  try {
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    const history = await c.env.DB.prepare(`
      SELECT 
        up.lesson_id,
        up.quiz_score,
        up.quiz_attempts,
        up.completed_at,
        l.title as lesson_title,
        m.title as module_title
      FROM user_progress up
      JOIN lessons l ON up.lesson_id = l.id
      JOIN modules m ON l.module_id = m.id
      WHERE up.user_id = ? AND up.quiz_attempts > 0
      ORDER BY up.completed_at DESC
      LIMIT 20
    `).bind(user.id).all()
    
    return c.json({ success: true, history: history.results })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch quiz history: ' + error.message }, 500)
  }
})

export const quizRoutes = quiz