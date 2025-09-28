// Finance Buddy - Frontend Application
class FinanceBuddy {
  constructor() {
    this.user = null;
    this.token = localStorage.getItem('fb_token');
    this.currentView = 'home';
    this.init();
  }

  async init() {
    await this.checkAuth();
    this.setupEventListeners();
    this.router();
  }

  async checkAuth() {
    if (this.token) {
      try {
        const response = await this.api('/api/auth/verify');
        if (response.valid) {
          this.user = response.user;
        } else {
          this.logout();
        }
      } catch (error) {
        this.logout();
      }
    }
    this.updateNavbar();
  }

  setupEventListeners() {
    window.addEventListener('popstate', () => this.router());
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-route]')) {
        e.preventDefault();
        const route = e.target.getAttribute('data-route');
        this.navigate(route);
      }
    });
  }

  navigate(route) {
    history.pushState({}, '', `#${route}`);
    this.router();
  }

  router() {
    const hash = window.location.hash.slice(1) || 'home';
    const [view, ...params] = hash.split('/');
    this.currentView = view;

    switch (view) {
      case 'home':
        this.showHome();
        break;
      case 'modules':
        this.showModules();
        break;
      case 'module':
        this.showModuleLessons(params[0]);
        break;
      case 'lesson':
        this.showLesson(params[0]);
        break;
      case 'quiz':
        this.showQuiz(params[0]);
        break;
      case 'dashboard':
        this.showDashboard();
        break;
      case 'login':
        this.showLogin();
        break;
      case 'register':
        this.showRegister();
        break;
      case 'profile':
        this.showProfile();
        break;
      default:
        this.showHome();
    }
    this.updateNavbar();
  }

  updateNavbar() {
    const nav = document.createElement('nav');
    nav.className = 'bg-white shadow-md sticky top-0 z-50';
    nav.innerHTML = `
      <div class="container mx-auto px-4">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center space-x-8">
            <a href="#home" data-route="home" class="flex items-center space-x-2">
              <i class="fas fa-graduation-cap text-2xl text-primary"></i>
              <span class="font-bold text-xl">Finance Buddy</span>
            </a>
            <div class="hidden md:flex space-x-6">
              <a href="#modules" data-route="modules" class="hover:text-primary transition">Modules</a>
              <a href="#dashboard" data-route="dashboard" class="hover:text-primary transition">Dashboard</a>
              <a href="#leaderboard" data-route="leaderboard" class="hover:text-primary transition">Leaderboard</a>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            ${this.user ? `
              <div class="flex items-center space-x-3">
                <span class="text-sm">
                  <i class="fas fa-coins text-yellow-500"></i> 
                  ${this.user.total_points} pts
                </span>
                <span class="text-sm">
                  <i class="fas fa-layer-group text-purple-500"></i> 
                  Lvl ${this.user.level}
                </span>
                <div class="relative group">
                  <button class="flex items-center space-x-2 hover:text-primary">
                    <i class="fas fa-user-circle text-2xl"></i>
                    <span>${this.user.name}</span>
                  </button>
                  <div class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg hidden group-hover:block">
                    <a href="#profile" data-route="profile" class="block px-4 py-2 hover:bg-gray-100">Profile</a>
                    <a href="#badges" data-route="badges" class="block px-4 py-2 hover:bg-gray-100">My Badges</a>
                    <button onclick="app.logout()" class="block w-full text-left px-4 py-2 hover:bg-gray-100">Logout</button>
                  </div>
                </div>
              </div>
            ` : `
              <a href="#login" data-route="login" class="text-sm hover:text-primary">Login</a>
              <a href="#register" data-route="register" class="bg-primary text-white px-4 py-2 rounded-lg hover:bg-green-600 transition">Get Started</a>
            `}
          </div>
        </div>
      </div>
    `;

    const existingNav = document.querySelector('nav');
    if (existingNav) existingNav.remove();
    document.body.insertBefore(nav, document.getElementById('app'));
  }

  async showHome() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <!-- Hero Section -->
        <div class="container mx-auto px-4 pt-20 pb-12">
          <div class="text-center max-w-4xl mx-auto">
            <h1 class="text-5xl font-bold text-gray-800 mb-6">
              Master Your Money, <span class="text-primary">Shape Your Future</span>
            </h1>
            <p class="text-xl text-gray-600 mb-8">
              Learn personal finance through gamified lessons tailored for Indian students and young earners. 
              From UPI to Income Tax, master it all!
            </p>
            <div class="flex justify-center space-x-4">
              <a href="#register" data-route="register" class="bg-primary text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-600 transition">
                Start Learning Free
              </a>
              <a href="#modules" data-route="modules" class="bg-white text-primary border-2 border-primary px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-50 transition">
                Browse Modules
              </a>
            </div>
          </div>
        </div>

        <!-- Features -->
        <div class="container mx-auto px-4 py-12">
          <div class="grid md:grid-cols-3 gap-8">
            <div class="bg-white rounded-lg p-6 shadow-md">
              <div class="text-4xl mb-4">🇮🇳</div>
              <h3 class="text-xl font-semibold mb-2">India-Focused Content</h3>
              <p class="text-gray-600">Learn about PAN, Aadhaar, UPI, CIBIL scores, and Indian tax system</p>
            </div>
            <div class="bg-white rounded-lg p-6 shadow-md">
              <div class="text-4xl mb-4">🎮</div>
              <h3 class="text-xl font-semibold mb-2">Gamified Learning</h3>
              <p class="text-gray-600">Earn points, unlock badges, and compete on leaderboards</p>
            </div>
            <div class="bg-white rounded-lg p-6 shadow-md">
              <div class="text-4xl mb-4">📱</div>
              <h3 class="text-xl font-semibold mb-2">Share & Learn</h3>
              <p class="text-gray-600">Generate QR codes to share lessons with friends and classmates</p>
            </div>
          </div>
        </div>

        <!-- Modules Preview -->
        <div class="container mx-auto px-4 py-12">
          <h2 class="text-3xl font-bold text-center mb-8">What You'll Learn</h2>
          <div id="modules-preview" class="grid md:grid-cols-5 gap-6">
            <!-- Modules will be loaded here -->
          </div>
        </div>

        <!-- Stats -->
        <div class="bg-primary text-white py-12">
          <div class="container mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div class="text-4xl font-bold mb-2">15+</div>
                <div>Free Lessons</div>
              </div>
              <div>
                <div class="text-4xl font-bold mb-2">50+</div>
                <div>Quiz Questions</div>
              </div>
              <div>
                <div class="text-4xl font-bold mb-2">₹99</div>
                <div>Premium Courses</div>
              </div>
              <div>
                <div class="text-4xl font-bold mb-2">100%</div>
                <div>Indian Context</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Load modules preview
    try {
      const response = await this.api('/api/lessons/modules');
      if (response.success) {
        const preview = document.getElementById('modules-preview');
        preview.innerHTML = response.modules.map(module => `
          <div class="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition cursor-pointer" onclick="app.navigate('module/${module.id}')">
            <div class="text-4xl mb-3 text-center">${module.icon}</div>
            <h3 class="font-semibold text-center">${module.title}</h3>
          </div>
        `).join('');
      }
    } catch (error) {
      console.error('Failed to load modules:', error);
    }
  }

  async showModules() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="container mx-auto px-4 py-8">
        <h1 class="text-3xl font-bold mb-8">Learning Modules</h1>
        <div id="modules-list" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="text-center py-8">
            <i class="fas fa-spinner fa-spin text-4xl text-primary"></i>
          </div>
        </div>
      </div>
    `;

    try {
      const response = await this.api('/api/lessons/modules');
      if (response.success) {
        const list = document.getElementById('modules-list');
        list.innerHTML = response.modules.map(module => `
          <div class="bg-white rounded-lg shadow-md hover:shadow-lg transition cursor-pointer" onclick="app.navigate('module/${module.id}')">
            <div class="p-6">
              <div class="text-5xl mb-4 text-center">${module.icon}</div>
              <h2 class="text-xl font-semibold mb-2">${module.title}</h2>
              <p class="text-gray-600 mb-4">${module.description}</p>
              <button class="w-full bg-primary text-white py-2 rounded-lg hover:bg-green-600 transition">
                View Lessons →
              </button>
            </div>
          </div>
        `).join('');
      }
    } catch (error) {
      document.getElementById('modules-list').innerHTML = '<p class="text-red-500">Failed to load modules</p>';
    }
  }

  async showModuleLessons(moduleId) {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="container mx-auto px-4 py-8">
        <button onclick="app.navigate('modules')" class="mb-4 text-primary hover:text-green-600">
          <i class="fas fa-arrow-left mr-2"></i> Back to Modules
        </button>
        <div id="lessons-list">
          <div class="text-center py-8">
            <i class="fas fa-spinner fa-spin text-4xl text-primary"></i>
          </div>
        </div>
      </div>
    `;

    try {
      const response = await this.api(`/api/lessons/module/${moduleId}`);
      if (response.success) {
        const list = document.getElementById('lessons-list');
        list.innerHTML = `
          <h1 class="text-3xl font-bold mb-8">Lessons</h1>
          <div class="space-y-4">
            ${response.lessons.map(lesson => `
              <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition cursor-pointer" onclick="app.navigate('lesson/${lesson.id}')">
                <div class="flex justify-between items-start">
                  <div class="flex-1">
                    <h3 class="text-xl font-semibold mb-2">
                      ${lesson.is_premium ? '<i class="fas fa-crown text-yellow-500 mr-2"></i>' : ''}
                      ${lesson.title}
                    </h3>
                    <p class="text-gray-600 mb-3">${lesson.description}</p>
                    <div class="flex items-center space-x-4 text-sm text-gray-500">
                      <span><i class="fas fa-clock mr-1"></i> ${lesson.duration_minutes} min</span>
                      <span><i class="fas fa-star mr-1"></i> ${lesson.points} points</span>
                      ${lesson.is_premium ? `<span class="text-primary font-semibold">₹${lesson.price_inr}</span>` : '<span class="text-green-600 font-semibold">FREE</span>'}
                    </div>
                  </div>
                  <div class="ml-4">
                    ${lesson.progress?.completed ? 
                      '<i class="fas fa-check-circle text-3xl text-green-500"></i>' : 
                      '<i class="fas fa-play-circle text-3xl text-gray-400"></i>'
                    }
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }
    } catch (error) {
      document.getElementById('lessons-list').innerHTML = '<p class="text-red-500">Failed to load lessons</p>';
    }
  }

  async showLesson(lessonId) {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="container mx-auto px-4 py-8">
        <div id="lesson-content">
          <div class="text-center py-8">
            <i class="fas fa-spinner fa-spin text-4xl text-primary"></i>
          </div>
        </div>
      </div>
    `;

    try {
      const response = await this.api(`/api/lessons/${lessonId}`);
      if (response.success) {
        const lesson = response.lesson;
        
        if (lesson.is_locked) {
          // Show purchase prompt for locked premium content
          document.getElementById('lesson-content').innerHTML = `
            <div class="max-w-3xl mx-auto">
              <div class="bg-white rounded-lg shadow-md p-8 text-center">
                <i class="fas fa-lock text-6xl text-gray-400 mb-4"></i>
                <h2 class="text-2xl font-bold mb-2">${lesson.title}</h2>
                <p class="text-gray-600 mb-4">${lesson.description}</p>
                <div class="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 mb-6">
                  <p class="text-lg mb-2">This is a premium lesson</p>
                  <p class="text-3xl font-bold text-primary">₹${lesson.price_inr}</p>
                </div>
                <div class="flex justify-center space-x-4">
                  ${this.user ? `
                    <button onclick="app.purchaseLesson('${lessonId}')" class="bg-primary text-white px-6 py-3 rounded-lg hover:bg-green-600 transition">
                      <i class="fas fa-shopping-cart mr-2"></i> Purchase Now
                    </button>
                  ` : `
                    <a href="#login" data-route="login" class="bg-primary text-white px-6 py-3 rounded-lg hover:bg-green-600 transition">
                      Login to Purchase
                    </a>
                  `}
                  <button onclick="history.back()" class="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition">
                    Go Back
                  </button>
                </div>
              </div>
            </div>
          `;
          return;
        }

        document.getElementById('lesson-content').innerHTML = `
          <div class="max-w-4xl mx-auto">
            <button onclick="history.back()" class="mb-4 text-primary hover:text-green-600">
              <i class="fas fa-arrow-left mr-2"></i> Back
            </button>
            
            <div class="bg-white rounded-lg shadow-md p-8">
              <div class="mb-6">
                <h1 class="text-3xl font-bold mb-2">
                  ${lesson.is_premium ? '<i class="fas fa-crown text-yellow-500 mr-2"></i>' : ''}
                  ${lesson.title}
                </h1>
                <p class="text-gray-600">${lesson.description}</p>
                <div class="flex items-center space-x-4 mt-4 text-sm text-gray-500">
                  <span><i class="fas fa-clock mr-1"></i> ${lesson.duration_minutes} min</span>
                  <span><i class="fas fa-star mr-1"></i> ${lesson.points} points</span>
                  ${lesson.progress?.completed ? '<span class="text-green-600"><i class="fas fa-check-circle mr-1"></i> Completed</span>' : ''}
                </div>
              </div>

              <div class="prose max-w-none mb-8">
                ${this.formatContent(lesson.content)}
              </div>

              ${lesson.resources && lesson.resources.length > 0 ? `
                <div class="bg-blue-50 rounded-lg p-4 mb-6">
                  <h3 class="font-semibold mb-3"><i class="fas fa-link mr-2"></i> Resources</h3>
                  <ul class="space-y-2">
                    ${lesson.resources.map(res => `
                      <li>
                        <a href="${res.url}" target="_blank" class="text-blue-600 hover:underline">
                          ${res.title} <i class="fas fa-external-link-alt text-xs"></i>
                        </a>
                      </li>
                    `).join('')}
                  </ul>
                </div>
              ` : ''}

              <div class="flex justify-between items-center pt-6 border-t">
                <div class="flex space-x-3">
                  ${!lesson.progress?.completed && this.user ? `
                    <button onclick="app.markLessonComplete('${lessonId}')" class="bg-primary text-white px-6 py-2 rounded-lg hover:bg-green-600 transition">
                      <i class="fas fa-check mr-2"></i> Mark Complete
                    </button>
                  ` : ''}
                  <button onclick="app.navigate('quiz/${lessonId}')" class="bg-secondary text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition">
                    <i class="fas fa-question-circle mr-2"></i> Take Quiz
                  </button>
                </div>
                <button onclick="app.shareLesson('${lessonId}')" class="text-gray-600 hover:text-primary transition">
                  <i class="fas fa-share-alt mr-2"></i> Share
                </button>
              </div>
            </div>
          </div>
        `;
      }
    } catch (error) {
      document.getElementById('lesson-content').innerHTML = `
        <div class="text-center">
          <p class="text-red-500 mb-4">Failed to load lesson</p>
          ${error.requiresAuth ? '<a href="#login" data-route="login" class="text-primary hover:underline">Please login to continue</a>' : ''}
        </div>
      `;
    }
  }

  formatContent(content) {
    // Convert markdown-like content to HTML
    return content
      .split('\n')
      .map(line => {
        if (line.startsWith('**') && line.endsWith('**')) {
          return `<h3 class="font-semibold text-lg mt-4 mb-2">${line.slice(2, -2)}</h3>`;
        } else if (line.startsWith('- ')) {
          return `<li class="ml-4">${line.slice(2)}</li>`;
        } else if (line.match(/^\d+\./)) {
          return `<li class="ml-4">${line}</li>`;
        } else if (line.trim() === '') {
          return '<br>';
        } else {
          // Bold text
          line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
          return `<p class="mb-2">${line}</p>`;
        }
      })
      .join('');
  }

  async showQuiz(lessonId) {
    if (!this.user) {
      this.navigate('login');
      return;
    }

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="container mx-auto px-4 py-8">
        <div id="quiz-content" class="max-w-3xl mx-auto">
          <div class="text-center py-8">
            <i class="fas fa-spinner fa-spin text-4xl text-primary"></i>
          </div>
        </div>
      </div>
    `;

    try {
      const response = await this.api(`/api/quiz/lesson/${lessonId}`);
      if (response.success) {
        this.startQuiz(lessonId, response.questions);
      }
    } catch (error) {
      document.getElementById('quiz-content').innerHTML = '<p class="text-red-500">Failed to load quiz</p>';
    }
  }

  startQuiz(lessonId, questions) {
    let currentQuestion = 0;
    let answers = {};

    const renderQuestion = () => {
      const q = questions[currentQuestion];
      document.getElementById('quiz-content').innerHTML = `
        <div class="bg-white rounded-lg shadow-md p-8">
          <div class="mb-6">
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-2xl font-bold">Quiz</h2>
              <span class="text-gray-500">Question ${currentQuestion + 1} of ${questions.length}</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div class="bg-primary h-2 rounded-full transition-all" style="width: ${((currentQuestion + 1) / questions.length) * 100}%"></div>
            </div>
          </div>

          <div class="mb-8">
            <h3 class="text-xl mb-4">${q.question}</h3>
            <div class="space-y-3">
              ${q.options.map((option, index) => `
                <label class="block p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition ${answers[q.id] === index ? 'border-primary bg-green-50' : 'border-gray-200'}">
                  <input type="radio" name="answer" value="${index}" ${answers[q.id] === index ? 'checked' : ''} class="mr-3" onchange="app.selectAnswer('${q.id}', ${index})">
                  ${option}
                </label>
              `).join('')}
            </div>
          </div>

          <div class="flex justify-between">
            ${currentQuestion > 0 ? `
              <button onclick="app.prevQuestion()" class="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition">
                <i class="fas fa-arrow-left mr-2"></i> Previous
              </button>
            ` : '<div></div>'}
            
            ${currentQuestion < questions.length - 1 ? `
              <button onclick="app.nextQuestion()" class="bg-primary text-white px-6 py-2 rounded-lg hover:bg-green-600 transition">
                Next <i class="fas fa-arrow-right ml-2"></i>
              </button>
            ` : `
              <button onclick="app.submitQuiz('${lessonId}')" class="bg-secondary text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition">
                Submit Quiz <i class="fas fa-check ml-2"></i>
              </button>
            `}
          </div>
        </div>
      `;
    };

    // Store quiz state globally for access
    window.quizState = {
      questions,
      currentQuestion,
      answers,
      renderQuestion
    };

    renderQuestion();
  }

  selectAnswer(questionId, answerIndex) {
    window.quizState.answers[questionId] = answerIndex;
  }

  nextQuestion() {
    if (window.quizState.currentQuestion < window.quizState.questions.length - 1) {
      window.quizState.currentQuestion++;
      window.quizState.renderQuestion();
    }
  }

  prevQuestion() {
    if (window.quizState.currentQuestion > 0) {
      window.quizState.currentQuestion--;
      window.quizState.renderQuestion();
    }
  }

  async submitQuiz(lessonId) {
    const { answers } = window.quizState;
    
    try {
      const response = await this.api('/api/quiz/submit', {
        method: 'POST',
        body: JSON.stringify({ lessonId, answers })
      });

      if (response.success) {
        this.showQuizResults(response);
      }
    } catch (error) {
      alert('Failed to submit quiz');
    }
  }

  showQuizResults(results) {
    document.getElementById('quiz-content').innerHTML = `
      <div class="bg-white rounded-lg shadow-md p-8">
        <div class="text-center mb-6">
          ${results.percentage >= 70 ? `
            <i class="fas fa-trophy text-6xl text-yellow-500 mb-4"></i>
            <h2 class="text-3xl font-bold text-green-600">Excellent!</h2>
          ` : `
            <i class="fas fa-redo text-6xl text-blue-500 mb-4"></i>
            <h2 class="text-3xl font-bold text-blue-600">Keep Learning!</h2>
          `}
          
          <div class="text-5xl font-bold mt-4 mb-2">${results.percentage}%</div>
          <p class="text-gray-600">You scored ${results.score} out of ${results.maxScore} points</p>
        </div>

        ${results.badges && results.badges.length > 0 ? `
          <div class="bg-yellow-50 rounded-lg p-4 mb-6">
            <h3 class="font-semibold mb-2"><i class="fas fa-medal mr-2"></i> New Badges Earned!</h3>
            ${results.badges.map(badge => `
              <div class="flex items-center space-x-2">
                <i class="fas fa-star text-yellow-500"></i>
                <span>${badge.name}: ${badge.description}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="mb-6">
          <h3 class="font-semibold mb-3">Review Answers:</h3>
          <div class="space-y-3">
            ${results.results.map((r, i) => `
              <div class="p-3 rounded-lg ${r.correct ? 'bg-green-50' : 'bg-red-50'}">
                <div class="flex items-center">
                  ${r.correct ? '<i class="fas fa-check-circle text-green-500 mr-2"></i>' : '<i class="fas fa-times-circle text-red-500 mr-2"></i>'}
                  <span>Question ${i + 1}: ${r.correct ? 'Correct' : 'Incorrect'}</span>
                </div>
                ${r.explanation ? `<p class="text-sm text-gray-600 mt-1 ml-6">${r.explanation}</p>` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <div class="flex justify-center space-x-4">
          <button onclick="history.back()" class="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition">
            Back to Lesson
          </button>
          <button onclick="app.navigate('dashboard')" class="bg-primary text-white px-6 py-2 rounded-lg hover:bg-green-600 transition">
            View Progress
          </button>
        </div>
      </div>
    `;
  }

  async showDashboard() {
    if (!this.user) {
      this.navigate('login');
      return;
    }

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="container mx-auto px-4 py-8">
        <h1 class="text-3xl font-bold mb-8">My Dashboard</h1>
        <div id="dashboard-content">
          <div class="text-center py-8">
            <i class="fas fa-spinner fa-spin text-4xl text-primary"></i>
          </div>
        </div>
      </div>
    `;

    try {
      const response = await this.api('/api/progress/dashboard');
      if (response.success) {
        document.getElementById('dashboard-content').innerHTML = `
          <div class="grid md:grid-cols-3 gap-6 mb-8">
            <div class="bg-white rounded-lg shadow-md p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold">Progress</h3>
                <i class="fas fa-chart-line text-2xl text-primary"></i>
              </div>
              <div class="text-3xl font-bold mb-2">${response.stats.progress_percentage}%</div>
              <p class="text-gray-600">${response.stats.lessons_completed} of ${response.stats.total_lessons} lessons</p>
            </div>

            <div class="bg-white rounded-lg shadow-md p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold">Quiz Performance</h3>
                <i class="fas fa-clipboard-check text-2xl text-secondary"></i>
              </div>
              <div class="text-3xl font-bold mb-2">${response.stats.avg_quiz_score}%</div>
              <p class="text-gray-600">${response.stats.quizzes_passed} quizzes passed</p>
            </div>

            <div class="bg-white rounded-lg shadow-md p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold">Total Points</h3>
                <i class="fas fa-coins text-2xl text-yellow-500"></i>
              </div>
              <div class="text-3xl font-bold mb-2">${response.user.total_points}</div>
              <p class="text-gray-600">Level ${response.user.level}</p>
            </div>
          </div>

          <!-- Module Progress -->
          <div class="bg-white rounded-lg shadow-md p-6 mb-8">
            <h3 class="text-xl font-semibold mb-4">Module Progress</h3>
            <div class="space-y-4">
              ${response.moduleProgress.map(module => `
                <div>
                  <div class="flex justify-between items-center mb-2">
                    <span class="font-medium">${module.icon} ${module.title}</span>
                    <span class="text-sm text-gray-600">${module.completed_lessons || 0}/${module.total_lessons}</span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-primary h-2 rounded-full" style="width: ${module.total_lessons ? ((module.completed_lessons || 0) / module.total_lessons) * 100 : 0}%"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Recent Activity -->
          ${response.recentActivity.length > 0 ? `
            <div class="bg-white rounded-lg shadow-md p-6">
              <h3 class="text-xl font-semibold mb-4">Recent Activity</h3>
              <div class="space-y-3">
                ${response.recentActivity.map(activity => `
                  <div class="flex items-center justify-between py-2 border-b">
                    <div>
                      <p class="font-medium">${activity.lesson_title}</p>
                      <p class="text-sm text-gray-600">${activity.module_title}</p>
                    </div>
                    <div class="text-right">
                      ${activity.completed ? '<i class="fas fa-check-circle text-green-500"></i>' : ''}
                      ${activity.quiz_score ? `<span class="text-sm text-gray-600">${activity.quiz_score}%</span>` : ''}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        `;
      }
    } catch (error) {
      document.getElementById('dashboard-content').innerHTML = '<p class="text-red-500">Failed to load dashboard</p>';
    }
  }

  async showLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div class="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
          <h2 class="text-2xl font-bold mb-6 text-center">Welcome Back!</h2>
          <form onsubmit="app.handleLogin(event)">
            <div class="mb-4">
              <label class="block text-gray-700 mb-2">Email</label>
              <input type="email" name="email" required class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary">
            </div>
            <div class="mb-6">
              <label class="block text-gray-700 mb-2">Password</label>
              <input type="password" name="password" required class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary">
            </div>
            <button type="submit" class="w-full bg-primary text-white py-2 rounded-lg hover:bg-green-600 transition">
              Login
            </button>
          </form>
          <p class="text-center mt-4 text-gray-600">
            Don't have an account? 
            <a href="#register" data-route="register" class="text-primary hover:underline">Register</a>
          </p>
        </div>
      </div>
    `;
  }

  async showRegister() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div class="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
          <h2 class="text-2xl font-bold mb-6 text-center">Start Your Financial Journey</h2>
          <form onsubmit="app.handleRegister(event)">
            <div class="mb-4">
              <label class="block text-gray-700 mb-2">Name</label>
              <input type="text" name="name" required class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary">
            </div>
            <div class="mb-4">
              <label class="block text-gray-700 mb-2">Email</label>
              <input type="email" name="email" required class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary">
            </div>
            <div class="mb-6">
              <label class="block text-gray-700 mb-2">Password</label>
              <input type="password" name="password" required minlength="6" class="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-primary">
              <p class="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
            </div>
            <button type="submit" class="w-full bg-primary text-white py-2 rounded-lg hover:bg-green-600 transition">
              Create Account
            </button>
          </form>
          <p class="text-center mt-4 text-gray-600">
            Already have an account? 
            <a href="#login" data-route="login" class="text-primary hover:underline">Login</a>
          </p>
        </div>
      </div>
    `;
  }

  async handleLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    
    try {
      const response = await this.api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: formData.get('email'),
          password: formData.get('password')
        })
      });

      if (response.success) {
        this.token = response.token;
        this.user = response.user;
        localStorage.setItem('fb_token', this.token);
        this.navigate('dashboard');
      } else {
        alert(response.error || 'Login failed');
      }
    } catch (error) {
      alert('Login failed. Please try again.');
    }
  }

  async handleRegister(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    
    try {
      const response = await this.api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          password: formData.get('password')
        })
      });

      if (response.success) {
        this.token = response.token;
        this.user = response.user;
        localStorage.setItem('fb_token', this.token);
        this.navigate('modules');
      } else {
        alert(response.error || 'Registration failed');
      }
    } catch (error) {
      alert('Registration failed. Please try again.');
    }
  }

  async markLessonComplete(lessonId) {
    try {
      const response = await this.api(`/api/lessons/${lessonId}/progress`, {
        method: 'POST',
        body: JSON.stringify({ completed: true })
      });

      if (response.success) {
        alert('Lesson marked as complete! +10 points earned!');
        this.showLesson(lessonId); // Refresh the lesson view
      }
    } catch (error) {
      alert('Failed to mark lesson as complete');
    }
  }

  async purchaseLesson(lessonId) {
    try {
      // For MVP, use simulated payment
      const response = await this.api('/api/payment/simulate', {
        method: 'POST',
        body: JSON.stringify({ lessonId })
      });

      if (response.success) {
        alert(response.message);
        this.showLesson(lessonId); // Reload to show unlocked content
      }
    } catch (error) {
      alert('Purchase failed. Please try again.');
    }
  }

  async shareLesson(lessonId) {
    try {
      const response = await this.api(`/api/profile/share/${lessonId}`);
      if (response.success) {
        // Generate QR code
        const qrContainer = document.createElement('div');
        qrContainer.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        qrContainer.innerHTML = `
          <div class="bg-white rounded-lg p-8 max-w-md">
            <h3 class="text-xl font-bold mb-4">Share Lesson</h3>
            <div id="qrcode" class="flex justify-center mb-4"></div>
            <p class="text-sm text-gray-600 mb-4">${response.shareUrl}</p>
            <button onclick="this.parentElement.parentElement.remove()" class="w-full bg-primary text-white py-2 rounded-lg">
              Close
            </button>
          </div>
        `;
        document.body.appendChild(qrContainer);
        
        // Generate QR code
        new QRCode(document.getElementById('qrcode'), {
          text: response.shareUrl,
          width: 200,
          height: 200
        });
      }
    } catch (error) {
      alert('Failed to generate share link');
    }
  }

  async showProfile() {
    // Profile implementation would go here
    alert('Profile page coming soon!');
  }

  logout() {
    this.user = null;
    this.token = null;
    localStorage.removeItem('fb_token');
    this.navigate('home');
  }

  async api(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(endpoint, {
      ...options,
      headers
    });

    const data = await response.json();
    
    if (!response.ok && response.status === 401) {
      // Token expired or invalid
      this.logout();
      throw new Error('Authentication required');
    }

    return data;
  }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new FinanceBuddy();
});