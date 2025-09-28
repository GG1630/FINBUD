import { Hono } from 'hono'
import { getUserFromToken, generateId } from '../utils/auth'

const payment = new Hono<any>()

// Initiate payment for premium lesson
payment.post('/initiate', async (c) => {
  try {
    const { lessonId } = await c.req.json()
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Check if lesson exists and is premium
    const lesson = await c.env.DB.prepare(
      'SELECT id, title, price_inr, is_premium FROM lessons WHERE id = ?'
    ).bind(lessonId).first()
    
    if (!lesson) {
      return c.json({ error: 'Lesson not found' }, 404)
    }
    
    if (!lesson.is_premium) {
      return c.json({ error: 'This lesson is free' }, 400)
    }
    
    // Check if already purchased
    const existingPurchase = await c.env.DB.prepare(
      'SELECT id FROM purchases WHERE user_id = ? AND lesson_id = ? AND status = ?'
    ).bind(user.id, lessonId, 'completed').first()
    
    if (existingPurchase) {
      return c.json({ error: 'Lesson already purchased' }, 400)
    }
    
    // Create purchase record
    const purchaseId = generateId()
    const paymentId = `pay_${generateId().substring(0, 16)}` // Simulated payment ID
    
    await c.env.DB.prepare(
      'INSERT INTO purchases (id, user_id, lesson_id, amount_inr, payment_method, payment_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(purchaseId, user.id, lessonId, lesson.price_inr, 'simulated', paymentId, 'pending').run()
    
    // In production, integrate with Razorpay here
    // For MVP, we'll simulate the payment
    
    return c.json({
      success: true,
      purchaseId,
      paymentId,
      amount: lesson.price_inr,
      currency: 'INR',
      lessonTitle: lesson.title,
      // In production, return Razorpay order details
      razorpayOrder: {
        id: paymentId,
        amount: lesson.price_inr * 100, // Razorpay expects amount in paise
        currency: 'INR',
        receipt: purchaseId
      }
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to initiate payment: ' + error.message }, 500)
  }
})

// Confirm payment (webhook or client confirmation)
payment.post('/confirm', async (c) => {
  try {
    const { purchaseId, paymentId, status } = await c.req.json()
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Verify purchase belongs to user
    const purchase = await c.env.DB.prepare(
      'SELECT id, lesson_id, amount_inr FROM purchases WHERE id = ? AND user_id = ?'
    ).bind(purchaseId, user.id).first()
    
    if (!purchase) {
      return c.json({ error: 'Purchase not found' }, 404)
    }
    
    // Update purchase status
    const paymentStatus = status === 'success' ? 'completed' : 'failed'
    await c.env.DB.prepare(
      'UPDATE purchases SET status = ?, payment_id = ? WHERE id = ?'
    ).bind(paymentStatus, paymentId, purchaseId).run()
    
    if (paymentStatus === 'completed') {
      // Award bonus points for purchasing premium content
      await c.env.DB.prepare(
        'UPDATE users SET total_points = total_points + 25 WHERE id = ?'
      ).bind(user.id).run()
      
      return c.json({
        success: true,
        message: 'Payment successful! You can now access the premium lesson.',
        bonusPoints: 25
      })
    } else {
      return c.json({
        success: false,
        message: 'Payment failed. Please try again.'
      })
    }
  } catch (error: any) {
    return c.json({ error: 'Failed to confirm payment: ' + error.message }, 500)
  }
})

// Get user's purchase history
payment.get('/history', async (c) => {
  try {
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    const purchases = await c.env.DB.prepare(`
      SELECT 
        p.id,
        p.lesson_id,
        p.amount_inr,
        p.status,
        p.created_at,
        l.title as lesson_title,
        m.title as module_title
      FROM purchases p
      JOIN lessons l ON p.lesson_id = l.id
      JOIN modules m ON l.module_id = m.id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
    `).bind(user.id).all()
    
    return c.json({ success: true, purchases: purchases.results })
  } catch (error: any) {
    return c.json({ error: 'Failed to fetch purchase history: ' + error.message }, 500)
  }
})

// Simulate payment for testing
payment.post('/simulate', async (c) => {
  try {
    const { lessonId } = await c.req.json()
    const user = await getUserFromToken(c)
    
    if (!user) {
      return c.json({ error: 'Authentication required' }, 401)
    }
    
    // Check if lesson is premium
    const lesson = await c.env.DB.prepare(
      'SELECT id, price_inr, is_premium FROM lessons WHERE id = ?'
    ).bind(lessonId).first()
    
    if (!lesson || !lesson.is_premium) {
      return c.json({ error: 'Invalid lesson for purchase' }, 400)
    }
    
    // Create completed purchase directly (for testing)
    const purchaseId = generateId()
    const paymentId = `sim_${generateId().substring(0, 16)}`
    
    await c.env.DB.prepare(
      'INSERT INTO purchases (id, user_id, lesson_id, amount_inr, payment_method, payment_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(purchaseId, user.id, lessonId, lesson.price_inr, 'simulated', paymentId, 'completed').run()
    
    // Award bonus points
    await c.env.DB.prepare(
      'UPDATE users SET total_points = total_points + 25 WHERE id = ?'
    ).bind(user.id).run()
    
    return c.json({
      success: true,
      message: 'Simulated payment successful! Premium lesson unlocked.',
      purchaseId,
      bonusPoints: 25
    })
  } catch (error: any) {
    return c.json({ error: 'Failed to simulate payment: ' + error.message }, 500)
  }
})

export const paymentRoutes = payment