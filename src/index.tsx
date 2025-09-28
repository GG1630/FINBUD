import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { authRoutes } from './routes/auth'
import { lessonRoutes } from './routes/lessons'
import { quizRoutes } from './routes/quiz'
import { progressRoutes } from './routes/progress'
import { paymentRoutes } from './routes/payment'
import { profileRoutes } from './routes/profile'

type Bindings = {
  DB: D1Database
  SESSION_STORE: KVNamespace
  JWT_SECRET: string
  ENVIRONMENT: string
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for all routes
app.use('/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// Serve static files from public directory
app.use('/static/*', serveStatic({ root: './public' }))
app.use('/favicon.ico', serveStatic({ path: './public/favicon.ico' }))

// API Routes
app.route('/api/auth', authRoutes)
app.route('/api/lessons', lessonRoutes)
app.route('/api/quiz', quizRoutes)
app.route('/api/progress', progressRoutes)
app.route('/api/payment', paymentRoutes)
app.route('/api/profile', profileRoutes)

// Health check endpoint
app.get('/api/health', (c) => {
  return c.json({ 
    status: 'ok', 
    message: 'Finance Buddy API is running',
    timestamp: new Date().toISOString()
  })
})

// Serve the main HTML page for all other routes
app.get('*', (c) => {
  return c.html(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Finance Buddy - Learn Personal Finance</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    <link href="/static/styles.css" rel="stylesheet">
    <script>
      tailwind.config = {
        theme: {
          extend: {
            colors: {
              primary: '#10B981',
              secondary: '#3B82F6',
              accent: '#F59E0B',
            }
          }
        }
      }
    </script>
</head>
<body class="bg-gray-50">
    <div id="app">
      <div class="flex items-center justify-center min-h-screen">
        <div class="text-center">
          <i class="fas fa-spinner fa-spin text-4xl text-primary mb-4"></i>
          <p class="text-gray-600">Loading Finance Buddy...</p>
        </div>
      </div>
    </div>
    
    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js"></script>
    <script src="/static/app.js"></script>
</body>
</html>
  `)
})

export default app