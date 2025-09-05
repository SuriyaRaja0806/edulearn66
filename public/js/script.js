// EduLearn Platform - Complete JavaScript Implementation

// Global app instance
let app;

// Animated Circle Counter
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Starting animated circle counter...');
    
    const overlay = document.getElementById('circle-counter-overlay');
    const morphingCounter = document.getElementById('morphing-counter');
    const counterNumber = document.getElementById('counter-number');
    const finalMessage = document.getElementById('final-message');
    
    // Check if elements exist before proceeding
    if (!overlay || !morphingCounter || !counterNumber || !finalMessage) {
        console.error('Circle counter elements not found, skipping animation');
        startMainApplication();
        return;
    }
    
    let currentCount = 0;
    const targetCount = 100;
    const duration = 2500; // 2.5 seconds to count to 100
    const increment = Math.ceil(targetCount / (duration / 16)); // ~60fps
    
    function updateCounter() {
        currentCount += increment;
        
        if (currentCount >= targetCount) {
            currentCount = targetCount;
            clearInterval(counterInterval);
            
            // Add pulse effect for final number
            counterNumber.classList.add('counter-pulse');
            
            // Start morphing animation after brief pause
            setTimeout(() => {
                morphingCounter.classList.add('expanded');
                counterNumber.style.opacity = '0';
                
                // Show final message after expansion
                setTimeout(() => {
                    finalMessage.classList.remove('hidden');
                    finalMessage.classList.add('show');
                    
                    // Hide overlay and show main website
                    setTimeout(() => {
                        overlay.classList.add('fade-out');
                        
                        // Remove overlay from DOM and start main app
                        setTimeout(() => {
                            overlay.remove();
                            startMainApplication();
                        }, 1000);
                    }, 1500);
                }, 1000);
            }, 500);
            
            return;
        }
        
        counterNumber.textContent = Math.floor(currentCount);
        
        // Add subtle pulse effect every 10 numbers
        if (currentCount % 10 === 0) {
            counterNumber.classList.add('counter-pulse');
            setTimeout(() => counterNumber.classList.remove('counter-pulse'), 100);
        }
    }
    
    // Start the counter animation
    const counterInterval = setInterval(updateCounter, 16); // ~60fps
    
    function startMainApplication() {
        console.log('🚀 Counter animation complete, starting main app...');
        
        // Hide loading screen if it exists
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
        
        // Initialize the main application
        app = new EduLearnApp();
        
        // Make app available globally for debugging
        window.app = app;
    }
    
    // Allow skipping animation on click/tap
    overlay.addEventListener('click', function() {
        clearInterval(counterInterval);
        currentCount = targetCount - increment;
        updateCounter();
    });
    
    // Add keyboard shortcut to skip (spacebar or enter)
    document.addEventListener('keydown', function(e) {
        if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            clearInterval(counterInterval);
            currentCount = targetCount - increment;
            updateCounter();
        }
    });
});

// Hide loading screen after 2 seconds
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }, 2000);
});

// Password toggle function
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.parentElement.querySelector('.password-toggle i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// LeetCode solver helper functions
function openLeetCodeDirect() {
    if (window.app && window.app.leetcodeIntegration && window.app.leetcodeIntegration.currentProblemSlug) {
        window.open(`https://leetcode.com/problems/${window.app.leetcodeIntegration.currentProblemSlug}/`, '_blank');
    }
}

function closeLeetCodeSolver() {
    const modal = document.getElementById('leetcode-solver-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function runCode() {
    if (window.app && window.app.leetcodeIntegration) {
        window.app.leetcodeIntegration.runCode();
    }
}

function submitToLeetCode() {
    if (window.app && window.app.leetcodeIntegration && window.app.leetcodeIntegration.currentProblemSlug) {
        window.open(`https://leetcode.com/problems/${window.app.leetcodeIntegration.currentProblemSlug}/submissions/`, '_blank');
    }
}

// Topic toggle expand/collapse
function toggleTopic(topicId) {
    const problemsList = document.getElementById(`${topicId}-problems`);
    const expandBtn = document.querySelector(`[data-topic="${topicId}"] .expand-btn i`);
    
    if (problemsList && expandBtn) {
        problemsList.classList.toggle('hidden');
        expandBtn.classList.toggle('fa-chevron-down');
        expandBtn.classList.toggle('fa-chevron-up');
        
        // Load problems if not loaded
        if (!problemsList.classList.contains('hidden') && problemsList.children.length === 0) {
            if (window.app && window.app.dsaPractice) {
                window.app.dsaPractice.renderProblems(topicId);
            }
        }
    }
}

class EduLearnApp {
    constructor() {
        this.API_BASE = '/api';
        this.authToken = localStorage.getItem('edulearn_token');
        this.currentUser = null;
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.quizTimer = null;
        this.startTime = 0;
        this.selectedTopic = null;
        this.userAnswers = [];
        this.selectedAnswers = [];
        this.quizInterface = null;
        this.dsaPractice = null;
        this.leetcodeIntegration = null;
        this.init();
    }

    async init() {
        console.log('🚀 Initializing EduLearn Platform...');
        
        // Show loading screen briefly for better UX
        await this.sleep(1500);
        this.hideLoadingScreen();

        // Initialize Monaco Editor
        this.initializeMonacoEditor();

        // Check authentication status
        if (this.authToken) {
            try {
                await this.validateAuth();
                this.showMainApp();
            } catch (error) {
                console.error('Auth validation failed:', error);
                this.clearAuth();
                this.showLandingPage();
            }
        } else {
            this.showLandingPage();
        }

        this.setupEventListeners();
        this.initializeComponents();
        
        console.log('✅ EduLearn Platform initialized');
    }

    initializeMonacoEditor() {
        if (typeof require !== 'undefined') {
            require.config({ 
                paths: { 
                    vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.34.1/min/vs' 
                }
            });
            require(['vs/editor/editor.main'], () => {
                console.log('Monaco Editor loaded');
            });
        }
    }

    initializeComponents() {
        this.dsaPractice = new DSAPractice();
        this.leetcodeIntegration = new LeetCodeIntegration();
        this.quizInterface = new QuizInterface();
    }

    setupEventListeners() {
        // Landing page navigation
        this.bindEvent('btn-show-login', 'click', () => this.showAuthModal('login'));
        this.bindEvent('btn-show-register', 'click', () => this.showAuthModal('register'));
        this.bindEvent('btn-get-started', 'click', () => this.showAuthModal('register'));
        this.bindEvent('btn-explore-topics', 'click', () => this.showAuthModal('register'));

        // Modal controls
        this.bindEvent('btn-close-modal', 'click', () => this.hideAuthModal());
        this.bindEvent('login-tab', 'click', () => this.switchAuthForm('login'));
        this.bindEvent('register-tab', 'click', () => this.switchAuthForm('register'));

        // Close modal on overlay click
        const modal = document.getElementById('auth-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideAuthModal();
                }
            });
        }

        // Auth forms
        this.bindEvent('login-form', 'submit', (e) => this.handleLogin(e));
        this.bindEvent('register-form', 'submit', (e) => this.handleRegister(e));

        // Main app navigation
        document.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateToPage(link.dataset.page);
            });
        });

        // User menu toggle
        this.bindEvent('btn-user-menu', 'click', () => this.toggleUserMenu());

        // User menu actions
        this.bindEvent('btn-logout', 'click', () => this.logout());
        this.bindEvent('btn-profile', 'click', () => this.showProfile());
        this.bindEvent('btn-settings', 'click', () => this.showSettings());

        // AI Tutor
        this.bindEvent('btn-send-message', 'click', () => this.sendTutorMessage());
        this.bindEvent('chat-input', 'keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendTutorMessage();
            }
        });

        // Auto-resize chat input
        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
            chatInput.addEventListener('input', () => {
                chatInput.style.height = 'auto';
                chatInput.style.height = Math.min(chatInput.scrollHeight, 100) + 'px';
            });
        }

        // Hint chip clicks
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('hint-chip')) {
                const chatInput = document.getElementById('chat-input');
                if (chatInput) {
                    chatInput.value = e.target.textContent;
                    chatInput.focus();
                }
            }
        });

        // Close user menu when clicking outside
        document.addEventListener('click', (e) => {
            const userMenu = document.getElementById('user-dropdown');
            const menuBtn = document.getElementById('btn-user-menu');
            if (userMenu && !userMenu.contains(e.target) && !menuBtn?.contains(e.target)) {
                userMenu.classList.remove('show');
            }
        });

        // Password strength monitoring
        document.getElementById('register-password')?.addEventListener('input', (e) => {
            this.updatePasswordStrength(e.target.value);
        });

        // Enhanced form validation
        document.querySelectorAll('.auth-input').forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });
            
            input.addEventListener('blur', () => {
                if (!input.value) {
                    input.parentElement.classList.remove('focused');
                }
            });
        });
    }

    // Utility methods
    bindEvent(elementId, event, handler) {
        const element = document.getElementById(elementId);
        if (element) {
            element.addEventListener(event, handler);
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => loadingScreen.style.display = 'none', 500);
        }
    }

    // API methods
    async apiCall(endpoint, options = {}) {
        const config = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...(this.authToken && { 'Authorization': `Bearer ${this.authToken}` })
            },
            ...options
        };

        if (options.body && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(`${this.API_BASE}${endpoint}`, config);
            
            // Handle non-JSON responses
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error(`Invalid response format from ${endpoint}`);
            }
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || `HTTP ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error(`API Call Error [${endpoint}]:`, error);
            
            // Show user-friendly error message
            if (error.message.includes('Failed to fetch')) {
                throw new Error('Unable to connect to server. Please check your connection.');
            }
            
            throw error;
        }
    }

    // Authentication methods
    async validateAuth() {
        try {
            const data = await this.apiCall('/user/dashboard');
            this.currentUser = data.dashboard.user;
            this.updateUserDisplay();
            this.updateDashboardStats(data.dashboard.stats);
            this.loadDailyProblem();
            return data;
        } catch (error) {
            console.error('Auth validation failed:', error);
            throw error;
        }
    }

    async handleLogin(event) {
        event.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        const submitBtn = event.target.querySelector('button[type="submit"]');
        this.setButtonLoading(submitBtn, true);

        try {
            // For demo purposes, simulate successful login
            await this.sleep(1000); // Simulate network delay
            
            // Create mock user data
            this.authToken = 'demo-token-' + Date.now();
            this.currentUser = {
                fullName: email.split('@')[0],
                email: email,
                createdAt: new Date().toISOString()
            };
            
            localStorage.setItem('edulearn_token', this.authToken);

            this.hideAuthModal();
            this.showMainApp();
            this.showToast(`Welcome back, ${this.currentUser.fullName}!`, 'success');
        } catch (error) {
            console.error('Login error:', error);
            this.showToast(error.message, 'error');
        } finally {
            this.setButtonLoading(submitBtn, false);
        }
    }

    async handleRegister(event) {
        event.preventDefault();
        const fullName = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;

        if (!fullName || !email || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        if (password.length < 8) {
            this.showToast('Password must be at least 8 characters long', 'error');
            return;
        }

        const submitBtn = event.target.querySelector('button[type="submit"]');
        this.setButtonLoading(submitBtn, true);

        try {
            // For demo purposes, simulate successful registration
            await this.sleep(1000); // Simulate network delay
            
            this.authToken = 'demo-token-' + Date.now();
            this.currentUser = {
                fullName: fullName,
                email: email,
                createdAt: new Date().toISOString()
            };
            
            localStorage.setItem('edulearn_token', this.authToken);

            this.hideAuthModal();
            this.showMainApp();
            this.showToast(`Welcome to EduLearn, ${this.currentUser.fullName}!`, 'success');
        } catch (error) {
            console.error('Registration error:', error);
            this.showToast(error.message, 'error');
        } finally {
            this.setButtonLoading(submitBtn, false);
        }
    }

    logout() {
        this.authToken = null;
        this.currentUser = null;
        localStorage.removeItem('edulearn_token');
        this.clearAuth();
        this.showLandingPage();
        this.showToast('Logged out successfully', 'info');
    }

    clearAuth() {
        this.authToken = null;
        this.currentUser = null;
        localStorage.removeItem('edulearn_token');
    }

    // UI State Management
    showLandingPage() {
        const landingPage = document.getElementById('landing-page');
        const mainApp = document.getElementById('main-app');
        
        if (landingPage) landingPage.classList.remove('hidden');
        if (mainApp) mainApp.classList.add('hidden');
    }

    showMainApp() {
        const landingPage = document.getElementById('landing-page');
        const mainApp = document.getElementById('main-app');
        
        if (landingPage) landingPage.classList.add('hidden');
        if (mainApp) mainApp.classList.remove('hidden');
        
        this.navigateToPage('dashboard');
        this.loadTopics();
    }

    showAuthModal(mode = 'login') {
        const modal = document.getElementById('auth-modal');
        if (modal) {
            modal.classList.add('show');
            this.switchAuthForm(mode);
        }
    }

    hideAuthModal() {
        const modal = document.getElementById('auth-modal');
        if (modal) {
            modal.classList.remove('show');
            // Clear form fields
            document.querySelectorAll('#auth-modal input').forEach(input => {
                input.value = '';
            });
        }
    }

    switchAuthForm(mode) {
        const loginContainer = document.getElementById('login-form-container');
        const registerContainer = document.getElementById('register-form-container');
        const loginTab = document.getElementById('login-tab');
        const registerTab = document.getElementById('register-tab');

        if (mode === 'login') {
            if (loginContainer) loginContainer.classList.remove('hidden');
            if (registerContainer) registerContainer.classList.add('hidden');
            if (loginTab) loginTab.classList.add('active');
            if (registerTab) registerTab.classList.remove('active');
        } else {
            if (loginContainer) loginContainer.classList.add('hidden');
            if (registerContainer) registerContainer.classList.remove('hidden');
            if (loginTab) loginTab.classList.remove('active');
            if (registerTab) registerTab.classList.add('active');
        }
    }

    navigateToPage(pageId) {
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`[data-page="${pageId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Show/hide pages
        document.querySelectorAll('.page-content').forEach(page => {
            page.classList.add('hidden');
        });
        
        const targetPage = document.getElementById(`${pageId}-page`);
        if (targetPage) {
            targetPage.classList.remove('hidden');
        }

        // Load page-specific data
        switch (pageId) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'topics':
                this.loadTopics();
                break;
            case 'practice':
                this.dsaPractice?.load();
                break;
            case 'tutor':
                this.initializeTutor();
                break;
            case 'progress':
                this.loadProgress();
                break;
        }
    }

    updateUserDisplay() {
        if (this.currentUser) {
            const nameElement = document.getElementById('user-display-name');
            if (nameElement) {
                nameElement.textContent = this.currentUser.fullName;
            }
        }
    }

    setButtonLoading(button, loading) {
        if (!button) return;

        const btnText = button.querySelector('.btn-text');
        const btnLoader = button.querySelector('.btn-loader');

        if (loading) {
            button.disabled = true;
            if (btnText) btnText.style.opacity = '0';
            if (btnLoader) btnLoader.classList.remove('hidden');
        } else {
            button.disabled = false;
            if (btnText) btnText.style.opacity = '1';
            if (btnLoader) btnLoader.classList.add('hidden');
        }
    }

    toggleUserMenu() {
        const dropdown = document.getElementById('user-dropdown');
        if (dropdown) {
            dropdown.classList.toggle('show');
        }
    }

    showProfile() {
        this.showToast('Profile feature coming soon!', 'info');
        this.toggleUserMenu();
    }

    showSettings() {
        this.showToast('Settings feature coming soon!', 'info');
        this.toggleUserMenu();
    }

    // Dashboard methods
    async loadDashboard() {
        if (!this.authToken) return;
        
        try {
            // For demo purposes, use mock data
            const mockData = {
                dashboard: {
                    user: {
                        name: this.currentUser?.fullName || "Demo User",
                        email: this.currentUser?.email || "demo@edulearn.com",
                        joinDate: new Date().toISOString()
                    },
                    stats: {
                        totalQuizzes: 12,
                        totalQuestions: 60,
                        correctAnswers: 45,
                        streakCount: 5,
                        bestStreak: 8,
                        averageScore: 75
                    },
                    recentActivity: [
                        {
                            topic: "javascript",
                            difficulty: "intermediate",
                            score: 80,
                            timestamp: new Date(Date.now() - 86400000).toISOString(),
                            totalQuestions: 5,
                            correctAnswers: 4
                        },
                        {
                            topic: "algorithms",
                            difficulty: "beginner",
                            score: 90,
                            timestamp: new Date(Date.now() - 172800000).toISOString(),
                            totalQuestions: 5,
                            correctAnswers: 4
                        }
                    ]
                }
            };
            
            this.updateDashboardStats(mockData.dashboard.stats);
            this.updateRecentActivity(mockData.dashboard.recentActivity || []);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        }
    }

    updateDashboardStats(stats) {
        if (stats) {
            const quizzesCompleted = document.getElementById('quizzes-completed');
            const averageAccuracy = document.getElementById('average-accuracy');
            const currentStreak = document.getElementById('current-streak');
            const bestStreak = document.getElementById('best-streak');
            
            if (quizzesCompleted) quizzesCompleted.textContent = stats.totalQuizzes || 0;
            if (averageAccuracy) averageAccuracy.textContent = `${stats.averageScore || 0}%`;
            if (currentStreak) currentStreak.textContent = stats.streakCount || 0;
            if (bestStreak) bestStreak.textContent = stats.bestStreak || 0;
        }
    }

    updateRecentActivity(activities) {
        const container = document.getElementById('recent-activity');
        if (!container || activities.length === 0) return;

        container.innerHTML = activities.slice(0, 5).map(activity => `
            <div class="activity-item">
                <div class="activity-icon">📊</div>
                <div class="activity-content">
                    <div class="activity-title">${this.formatTopicName(activity.topic)} Quiz</div>
                    <div class="activity-meta">Score: ${activity.score}% • ${this.formatDate(activity.timestamp)}</div>
                </div>
            </div>
        `).join('');
    }

    async loadDailyProblem() {
        try {
            // For demo purposes, use mock data
            const mockProblem = {
                success: true,
                problem: {
                    id: 1,
                    title: "Two Sum",
                    difficulty: "Easy",
                    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
                    link: "https://leetcode.com/problems/two-sum/",
                    date: new Date().toISOString().split('T')[0]
                }
            };
            
            if (mockProblem.success && mockProblem.problem) {
                this.renderDailyProblem(mockProblem.problem);
            }
        } catch (error) {
            console.error('Failed to load daily problem:', error);
        }
    }

    renderDailyProblem(problem) {
        const container = document.getElementById('daily-problem-card');
        if (!container || !problem) return;

        container.innerHTML = `
            <div class="daily-challenge-header">
                <h3>🔥 Daily Challenge</h3>
                <span class="challenge-date">${new Date().toLocaleDateString()}</span>
            </div>
            <div class="daily-problem-content">
                <h4>${problem.title}</h4>
                <p class="problem-difficulty difficulty-${problem.difficulty?.toLowerCase()}">
                    ${problem.difficulty}
                </p>
                <button class="challenge-btn" onclick="app.leetcodeIntegration.openProblem('two-sum')">
                    Accept Challenge
                </button>
            </div>
        `;
    }

    // Topics and Quiz Management
    async loadTopics() {
        try {
            // For demo purposes, use mock data
            const mockData = {
                topics: [
                    {
                        id: "javascript",
                        name: "JavaScript Mastery",
                        description: "Modern JavaScript programming and web development",
                        icon: "🟨",
                        difficulty: ["beginner", "intermediate", "advanced"],
                        subcategories: ["fundamentals", "es6+", "async", "dom-manipulation"]
                    },
                    {
                        id: "python",
                        name: "Python Programming",
                        description: "Learn Python for data science and web development",
                        icon: "🐍",
                        difficulty: ["beginner", "intermediate", "advanced"],
                        subcategories: ["basics", "oop", "libraries", "data-science"]
                    },
                    {
                        id: "algorithms",
                        name: "Algorithms & Problem Solving",
                        description: "Master algorithmic thinking and problem-solving techniques",
                        icon: "🧠",
                        difficulty: ["beginner", "intermediate", "advanced"],
                        subcategories: ["sorting", "searching", "graph-algorithms", "dynamic-programming"]
                    }
                ]
            };
            
            this.renderTopics(mockData.topics);
        } catch (error) {
            console.error('Failed to load topics:', error);
            this.showToast('Failed to load topics', 'error');
        }
    }

    renderTopics(topics) {
        const container = document.getElementById('topics-grid');
        if (!container) return;

        container.innerHTML = topics.map(topic => `
            <div class="topic-card" data-topic="${topic.id}">
                <div class="topic-header">
                    <div class="topic-icon">${topic.icon}</div>
                    <div class="topic-name">${topic.name}</div>
                </div>
                <div class="topic-description">${topic.description}</div>
                <div class="topic-meta">
                    ${topic.subcategories.map(cat => `<span class="topic-tag">${cat}</span>`).join('')}
                </div>
                <button class="topic-action" onclick="app.configureQuiz('${topic.id}')">
                    Start Quiz
                </button>
            </div>
        `).join('');
    }

    configureQuiz(topicId) {
        this.selectedTopic = topicId;
        // Show quiz configuration or start directly with default settings
        this.generateQuiz(topicId, 'intermediate', 5);
    }

    async generateQuiz(topic, difficulty = 'intermediate', questionCount = 5) {
        try {
            // For demo purposes, use mock quiz data
            const mockQuiz = {
                success: true,
                quiz: {
                    id: `quiz_${Date.now()}`,
                    topic: topic,
                    difficulty: difficulty,
                    questionCount: questionCount,
                    questions: [
                        {
                            question: "What does HTML stand for?",
                            options: [
                                "Hyper Text Markup Language",
                                "High Tech Modern Language",
                                "Hyper Transfer Markup Language",
                                "Home Tool Markup Language"
                            ],
                            correctAnswer: 0,
                            explanation: "HTML stands for Hyper Text Markup Language, which is the standard markup language for creating web pages.",
                            difficulty: difficulty,
                            category: topic
                        },
                        {
                            question: "Which of the following is NOT a JavaScript data type?",
                            options: [
                                "boolean",
                                "number",
                                "string",
                                "array"
                            ],
                            correctAnswer: 3,
                            explanation: "Array is not a primitive data type in JavaScript. The primitive data types are: undefined, null, boolean, number, string, symbol, and bigint.",
                            difficulty: difficulty,
                            category: topic
                        },
                        {
                            question: "What is the time complexity of binary search?",
                            options: [
                                "O(1)",
                                "O(log n)",
                                "O(n)",
                                "O(n log n)"
                            ],
                            correctAnswer: 1,
                            explanation: "Binary search has a time complexity of O(log n) because it halves the search space with each iteration.",
                            difficulty: difficulty,
                            category: topic
                        }
                    ],
                    createdAt: new Date().toISOString(),
                    timeLimit: questionCount * 60
                }
            };

            this.currentQuiz = mockQuiz.quiz;
            this.selectedAnswers = new Array(mockQuiz.quiz.questions.length).fill(null);
            this.quizInterface.initializeQuiz(mockQuiz.quiz);
        } catch (error) {
            console.error('Quiz generation error:', error);
            this.showToast('Failed to generate quiz. Please try again.', 'error');
        }
    }

    // AI Tutor
    initializeTutor() {
        // Initialize tutor if needed
    }

    async sendTutorMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;

        // Add user message to chat
        this.appendMessage(message, 'user');
        input.value = '';

        try {
            // For demo purposes, simulate AI response
            await this.sleep(1000);
            
            const responses = [
                "That's a great question! In programming, this concept is fundamental because...",
                "I'd be happy to explain that. The key thing to understand is...",
                "That depends on the context, but generally speaking...",
                "There are several approaches to this problem. The most common one is..."
            ];
            
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            this.appendMessage(randomResponse, 'tutor');
        } catch (error) {
            console.error('Tutor message error:', error);
            this.appendMessage('Sorry, I\'m having trouble responding right now. Please try again later.', 'tutor');
        }
    }

    appendMessage(content, sender) {
        const container = document.getElementById('chat-messages');
        if (!container) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        messageDiv.innerHTML = `
            <div class="message-content">${content}</div>
            <div class="message-time">${new Date().toLocaleTimeString()}</div>
        `;

        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
    }

    // Progress
    loadProgress() {
        // Load progress data
        const progressContent = document.getElementById('progress-content');
        if (progressContent) {
            progressContent.innerHTML = `
                <div class="progress-stats">
                    <h3>Your Learning Progress</h3>
                    <div class="progress-charts">
                        <div class="chart-container">
                            <h4>Topic Mastery</h4>
                            <div class="chart-bar" style="width: 70%">JavaScript: 70%</div>
                            <div class="chart-bar" style="width: 45%">Algorithms: 45%</div>
                            <div class="chart-bar" style="width: 30%">Data Structures: 30%</div>
                        </div>
                        <div class="chart-container">
                            <h4>Weekly Activity</h4>
                            <div class="activity-chart">
                                <div class="chart-bar" style="height: 60%">Mon</div>
                                <div class="chart-bar" style="height: 80%">Tue</div>
                                <div class="chart-bar" style="height: 45%">Wed</div>
                                <div class="chart-bar" style="height: 90%">Thu</div>
                                <div class="chart-bar" style="height: 75%">Fri</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    // Utility methods
    formatTopicName(topic) {
        return topic.charAt(0).toUpperCase() + topic.slice(1).replace('-', ' ');
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString();
    }

    updatePasswordStrength(password) {
        const strengthBar = document.querySelector('.strength-fill');
        const strengthText = document.querySelector('.strength-text');
        
        if (!strengthBar || !strengthText) return;

        let strength = 0;
        let text = '';

        if (password.length >= 8) strength += 25;
        if (/[A-Z]/.test(password)) strength += 25;
        if (/[a-z]/.test(password)) strength += 25;
        if (/[0-9]/.test(password)) strength += 25;

        if (strength <= 25) {
            text = 'Weak';
            strengthBar.style.background = '#ef4444';
        } else if (strength <= 50) {
            text = 'Fair';
            strengthBar.style.background = '#f59e0b';
        } else if (strength <= 75) {
            text = 'Good';
            strengthBar.style.background = '#10b981';
        } else {
            text = 'Strong';
            strengthBar.style.background = '#059669';
        }

        strengthBar.style.width = `${strength}%`;
        strengthText.textContent = `Password strength: ${text}`;
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container') || this.createToastContainer();
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas ${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        container.appendChild(toast);
        
        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }

    createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }

    getToastIcon(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        return icons[type] || icons.info;
    }
}

// Enhanced Quiz Interface Class
class QuizInterface {
    constructor() {
        this.currentQuestion = 0;
        this.questions = [];
        this.userAnswers = [];
        this.selectedAnswers = [];
        this.timeRemaining = 0;
        this.timerInterval = null;
        this.confidenceLevel = 0;
    }

    initializeQuiz(quizData) {
        this.questions = quizData.questions;
        this.userAnswers = new Array(this.questions.length).fill(null);
        this.selectedAnswers = new Array(this.questions.length).fill(null);
        this.timeRemaining = quizData.timeLimit || 300;
        
        this.setupProgressDots();
        this.displayQuestion(0);
        this.startTimer();
        this.bindEvents();
        
        // Show quiz page
        app.navigateToPage('quiz');
    }

    setupProgressDots() {
        const dotsContainer = document.getElementById('progress-dots');
        if (!dotsContainer) return;
        
        dotsContainer.innerHTML = '';
        
        for (let i = 0; i < this.questions.length; i++) {
            const dot = document.createElement('div');
            dot.className = 'progress-dot';
            dot.dataset.question = i;
            dot.addEventListener('click', () => this.jumpToQuestion(i));
            dotsContainer.appendChild(dot);
        }
    }

    displayQuestion(index) {
        if (index < 0 || index >= this.questions.length) return;
        
        this.currentQuestion = index;
        const question = this.questions[index];
        
        // Update question content
        const currentQuestionElement = document.getElementById('current-question');
        const totalQuestionsElement = document.getElementById('total-questions');
        const currentQuestionTextElement = document.getElementById('current-question-text');
        const questionNumberElement = document.getElementById('question-number');
        
        if (currentQuestionElement) currentQuestionElement.textContent = index + 1;
        if (totalQuestionsElement) totalQuestionsElement.textContent = this.questions.length;
        if (currentQuestionTextElement) currentQuestionTextElement.textContent = question.question;
        if (questionNumberElement) questionNumberElement.textContent = `Question ${index + 1}`;
        
        // Update options
        const optionsContainer = document.getElementById('answer-options');
        if (optionsContainer) {
            optionsContainer.innerHTML = question.options.map((option, i) => `
                <div class="option-card" data-option="${i}">
                    <div class="option-marker">${String.fromCharCode(65 + i)}</div>
                    <div class="option-content">
                        <span class="option-text">${option}</span>
                    </div>
                    <div class="option-check">
                        <i class="fas fa-check"></i>
                    </div>
                </div>
            `).join('');

            // Bind option click events
            optionsContainer.querySelectorAll('.option-card').forEach(card => {
                card.addEventListener('click', () => {
                    const optionIndex = parseInt(card.dataset.option);
                    this.selectOption(optionIndex);
                });
            });
        }
        
        // Restore selection if exists
        if (this.selectedAnswers[index] !== null) {
            const selectedCard = document.querySelector(`[data-option="${this.selectedAnswers[index]}"]`);
            if (selectedCard) {
                selectedCard.classList.add('selected');
            }
        }
        
        this.updateProgress();
        this.updateNavigationButtons();
        this.updateProgressDots();
        this.animateQuestionEntrance();
    }

    selectOption(optionIndex) {
        // Remove previous selections
        document.querySelectorAll('.option-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Mark new selection
        const selectedCard = document.querySelector(`[data-option="${optionIndex}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }
        
        // Store answer
        this.selectedAnswers[this.currentQuestion] = optionIndex;
        this.userAnswers[this.currentQuestion] = optionIndex;
        
        // Update progress dots
        this.updateProgressDots();
        
        // Enable next button
        const nextBtn = document.getElementById('next-question');
        if (nextBtn) {
            nextBtn.disabled = false;
        }
    }

    updateProgress() {
        const progress = ((this.currentQuestion + 1) / this.questions.length) * 100;
        const progressFill = document.getElementById('quiz-progress-fill');
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }
    }

    updateProgressDots() {
        const dots = document.querySelectorAll('.progress-dot');
        dots.forEach((dot, index) => {
            dot.classList.remove('active', 'completed');
            
            if (index === this.currentQuestion) {
                dot.classList.add('active');
            } else if (this.selectedAnswers[index] !== null) {
                dot.classList.add('completed');
            }
        });
    }

    updateNavigationButtons() {
        const prevBtn = document.getElementById('prev-question');
        const nextBtn = document.getElementById('next-question');
        
        if (prevBtn) {
            prevBtn.disabled = this.currentQuestion === 0;
        }
        
        if (nextBtn) {
            if (this.currentQuestion === this.questions.length - 1) {
                nextBtn.innerHTML = '<i class="fas fa-flag-checkered"></i> Finish Quiz';
            } else {
                nextBtn.innerHTML = 'Next <i class="fas fa-arrow-right"></i>';
            }
            
            nextBtn.disabled = this.selectedAnswers[this.currentQuestion] === null;
        }
    }

    animateQuestionEntrance() {
        const questionCard = document.querySelector('.question-card');
        if (questionCard) {
            questionCard.style.opacity = '0';
            questionCard.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                questionCard.style.transition = 'all 0.5s ease';
                questionCard.style.opacity = '1';
                questionCard.style.transform = 'translateY(0)';
            }, 100);
        }
    }

    nextQuestion() {
        if (this.currentQuestion < this.questions.length - 1) {
            this.displayQuestion(this.currentQuestion + 1);
        } else {
            this.showQuizSummary();
        }
    }

    prevQuestion() {
        if (this.currentQuestion > 0) {
            this.displayQuestion(this.currentQuestion - 1);
        }
    }

    jumpToQuestion(index) {
        this.displayQuestion(index);
    }

    startTimer() {
        const timerElement = document.getElementById('quiz-timer');
        if (!timerElement) return;

        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();
            
            if (this.timeRemaining <= 0) {
                this.submitQuiz();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        const timerElement = document.getElementById('quiz-timer');
        
        if (timerElement) {
            timerElement.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            // Change color when time is running low
            if (this.timeRemaining <= 60) {
                timerElement.style.color = '#ef4444';
                timerElement.style.fontWeight = '700';
            } else if (this.timeRemaining <= 300) {
                timerElement.style.color = '#f59e0b';
            }
        }
    }

    showQuizSummary() {
        const summaryPanel = document.getElementById('quiz-summary');
        const questionCard = document.querySelector('.question-card');
        
        if (summaryPanel && questionCard) {
            questionCard.style.display = 'none';
            summaryPanel.classList.remove('hidden');
            this.generateSummaryGrid();
        }
    }

    generateSummaryGrid() {
        const summaryGrid = document.getElementById('summary-grid');
        if (!summaryGrid) return;
        
        summaryGrid.innerHTML = '';
        
        for (let i = 0; i < this.questions.length; i++) {
            const questionDiv = document.createElement('div');
            questionDiv.className = `summary-question ${this.selectedAnswers[i] !== null ? 'answered' : 'unanswered'}`;
            questionDiv.textContent = i + 1;
            questionDiv.addEventListener('click', () => {
                const summaryPanel = document.getElementById('quiz-summary');
                const questionCard = document.querySelector('.question-card');
                
                if (summaryPanel) summaryPanel.classList.add('hidden');
                if (questionCard) questionCard.style.display = 'block';
                this.displayQuestion(i);
            });
            summaryGrid.appendChild(questionDiv);
        }
    }

    async submitQuiz() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        const submitBtn = document.getElementById('submit-quiz');
        if (submitBtn) {
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
        }
        
        try {
            const totalTime = (this.questions.length * 60) - this.timeRemaining;
            
            // For demo purposes, simulate quiz submission
            await app.sleep(1500);
            
            // Calculate score
            let correctAnswers = 0;
            this.questions.forEach((question, index) => {
                if (this.selectedAnswers[index] === question.correctAnswer) {
                    correctAnswers++;
                }
            });
            
            const score = Math.round((correctAnswers / this.questions.length) * 100);
            
            app.showToast(`Quiz completed! Score: ${score}%`, 'success');
            app.navigateToPage('dashboard');
            
        } catch (error) {
            console.error('Quiz submission error:', error);
            app.showToast('Failed to submit quiz. Please try again.', 'error');
        } finally {
            if (submitBtn) {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
            }
        }
    }

    bindEvents() {
        // Navigation buttons
        const nextBtn = document.getElementById('next-question');
        const prevBtn = document.getElementById('prev-question');
        const submitBtn = document.getElementById('submit-quiz');
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextQuestion());
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.prevQuestion());
        }
        
        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitQuiz());
        }
    }

    destroy() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
    }
}

// DSA Practice Class
class DSAPractice {
    constructor() {
        this.currentTopic = null;
        this.problems = {};
        this.filteredProblems = {};
        this.currentDifficulty = 'all';
        this.searchQuery = '';
        this.initializeDSAProblems();
    }

    load() {
        this.filterProblems();
        this.bindEvents();
    }

    initializeDSAProblems() {
        // Sample problems data
        this.problems = {
            array: [
                { id: 1, title: "Two Sum", difficulty: "easy", tags: ["hash-table"], leetcodeSlug: "two-sum" },
                { id: 11, title: "Container With Most Water", difficulty: "medium", tags: ["two-pointers"], leetcodeSlug: "container-with-most-water" },
                { id: 15, title: "3Sum", difficulty: "medium", tags: ["two-pointers"], leetcodeSlug: "3sum" },
                { id: 26, title: "Remove Duplicates from Sorted Array", difficulty: "easy", tags: ["two-pointers"], leetcodeSlug: "remove-duplicates-from-sorted-array" },
                { id: 33, title: "Search in Rotated Sorted Array", difficulty: "medium", tags: ["binary-search"], leetcodeSlug: "search-in-rotated-sorted-array" }
            ],
            string: [
                { id: 3, title: "Longest Substring Without Repeating Characters", difficulty: "medium", tags: ["sliding-window"], leetcodeSlug: "longest-substring-without-repeating-characters" },
                { id: 5, title: "Longest Palindromic Substring", difficulty: "medium", tags: ["dynamic-programming"], leetcodeSlug: "longest-palindromic-substring" },
                { id: 20, title: "Valid Parentheses", difficulty: "easy", tags: ["stack"], leetcodeSlug: "valid-parentheses" },
                { id: 49, title: "Group Anagrams", difficulty: "medium", tags: ["hash-table"], leetcodeSlug: "group-anagrams" },
                { id: 125, title: "Valid Palindrome", difficulty: "easy", tags: ["two-pointers"], leetcodeSlug: "valid-palindrome" }
            ],
            stack: [
                { id: 20, title: "Valid Parentheses", difficulty: "easy", tags: ["string"], leetcodeSlug: "valid-parentheses" },
                { id: 84, title: "Largest Rectangle in Histogram", difficulty: "hard", tags: ["monotonic-stack"], leetcodeSlug: "largest-rerect-angle-in-histogram" },
                { id: 155, title: "Min Stack", difficulty: "medium", tags: ["design"], leetcodeSlug: "min-stack" },
                { id: 739, title: "Daily Temperatures", difficulty: "medium", tags: ["monotonic-stack"], leetcodeSlug: "daily-temperatures" },
                { id: 394, title: "Decode String", difficulty: "medium", tags: ["recursion"], leetcodeSlug: "decode-string" }
            ],
            "dynamic-programming": [
                { id: 70, title: "Climbing Stairs", difficulty: "easy", tags: ["memoization"], leetcodeSlug: "climbing-stairs" },
                { id: 198, title: "House Robber", difficulty: "medium", tags: ["linear-dp"], leetcodeSlug: "house-robber" },
                { id: 322, title: "Coin Change", difficulty: "medium", tags: ["unbounded-knapsack"], leetcodeSlug: "coin-change" },
                { id: 300, title: "Longest Increasing Subsequence", difficulty: "medium", tags: ["lis"], leetcodeSlug: "longest-increasing-subsequence" },
                { id: 72, title: "Edit Distance", difficulty: "hard", tags: ["string-dp"], leetcodeSlug: "edit-distance" }
            ]
        };
        
        this.filteredProblems = { ...this.problems };
    }

    bindEvents() {
        // Difficulty filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleFilterChange(btn));
        });

        // Search input
        const searchInput = document.getElementById('problem-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.handleSearchInput(e.target.value);
            });
        }
    }

    handleFilterChange(btn) {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentDifficulty = btn.dataset.difficulty;
        this.filterProblems();
    }

    handleSearchInput(query) {
        this.searchQuery = query.toLowerCase();
        this.filterProblems();
    }

    filterProblems() {
        this.filteredProblems = {};
        
        Object.keys(this.problems).forEach(topic => {
            this.filteredProblems[topic] = this.problems[topic].filter(problem => {
                const matchesDifficulty = this.currentDifficulty === 'all' || problem.difficulty === this.currentDifficulty;
                const matchesSearch = this.searchQuery === '' || 
                                    problem.title.toLowerCase().includes(this.searchQuery) ||
                                    problem.tags.some(tag => tag.includes(this.searchQuery));
                return matchesDifficulty && matchesSearch;
            });
        });

        // Re-render any open topics
        Object.keys(this.filteredProblems).forEach(topic => {
            const problemsList = document.getElementById(`${topic}-problems`);
            if (problemsList && !problemsList.classList.contains('hidden')) {
                this.renderProblems(topic);
            }
        });
    }

    renderProblems(topic) {
        const container = document.getElementById(`${topic}-problems`);
        if (!container) return;

        const problems = this.filteredProblems[topic] || [];
        
        if (problems.length === 0) {
            container.innerHTML = `
                <div class="empty-problems">
                    <i class="fas fa-search" style="font-size: 2rem; opacity: 0.3; margin-bottom: 1rem;"></i>
                    <p>No problems found matching current filters</p>
                </div>
            `;
            return;
        }

        container.innerHTML = problems.map(problem => `
            <div class="problem-item">
                <div class="problem-info">
                    <div class="problem-id">#${problem.id}</div>
                    <div>
                        <div class="problem-title">${problem.title}</div>
                        <div class="problem-tags">
                            ${problem.tags.map(tag => `<span class="problem-tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                </div>
                <div class="problem-actions">
                    <span class="difficulty-badge difficulty-${problem.difficulty}">${problem.difficulty}</span>
                    <button class="solve-btn" onclick="app.leetcodeIntegration.openProblem('${problem.leetcodeSlug}')">
                        <i class="fas fa-code"></i>
                        Solve Here
                    </button>
                    <a href="https://leetcode.com/problems/${problem.leetcodeSlug}/" target="_blank" class="solve-btn secondary">
                        <i class="fas fa-external-link-alt"></i>
                        LeetCode
                    </a>
                </div>
            </div>
        `).join('');
    }
}

// LeetCode Integration Class
class LeetCodeIntegration {
    constructor() {
        this.currentProblem = null;
        this.editor = null;
        this.currentProblemSlug = null;
        this.templates = {
            javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var solution = function(nums, target) {
    
};`,
            python3: `class Solution:
    def solution(self, nums: List[int], target: int) -> List[int]:
        `,
            java: `class Solution {
    public int[] solution(int[] nums, int target) {
        
    }
}`,
            cpp: `class Solution {
public:
    vector<int> solution(vector<int>& nums, int target) {
        
    }
};`
        };
    }

    async openProblem(problemSlug, problemData = null) {
        try {
            this.showLoadingModal();
            
            if (!problemData) {
                // For demo purposes, show a sample problem
                problemData = {
                    title: "Two Sum",
                    difficulty: "Easy",
                    content: `<p>Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to target.</p>

<p>You may assume that each input would have exactly one solution, and you may not use the same element twice.</p>

<p>You can return the answer in any order.</p>

<p><strong>Example 1:</strong></p>
<pre>
<strong>Input:</strong> nums = [2,7,11,15], target = 9
<strong>Output:</strong> [0,1]
<strong>Explanation:</strong> Because nums[0] + nums[1] == 9, we return [0, 1].
</pre>`,
                    titleSlug: problemSlug
                };
            }
            
            this.currentProblem = problemData;
            this.currentProblemSlug = problemSlug;
            this.showLeetCodeSolver(problemData);
            this.initializeCodeEditor();
            
        } catch (error) {
            console.error('Error opening problem:', error);
            app.showToast('Failed to load problem', 'error');
        }
    }

    showLeetCodeSolver(problemData) {
        const modal = document.getElementById('leetcode-solver-modal');
        if (!modal) return;
        
        // Update problem info
        const problemTitle = document.getElementById('problem-title');
        const difficultyBadge = document.getElementById('problem-difficulty');
        const problemDescription = document.getElementById('problem-description');
        
        if (problemTitle) problemTitle.textContent = problemData.title;
        if (difficultyBadge) {
            difficultyBadge.className = `difficulty-badge ${problemData.difficulty.toLowerCase()}`;
            difficultyBadge.textContent = problemData.difficulty;
        }
        if (problemDescription) problemDescription.innerHTML = problemData.content;
        
        modal.classList.add('show');
    }

    initializeCodeEditor() {
        const editorContainer = document.getElementById('code-editor');
        if (!editorContainer) return;

        // Create fallback editor (textarea)
        this.createFallbackEditor();

        // Language selector event
        const languageSelector = document.getElementById('language-selector');
        if (languageSelector) {
            languageSelector.addEventListener('change', (e) => {
                this.changeLanguage(e.target.value);
            });
        }
    }

    createFallbackEditor() {
        const editorContainer = document.getElementById('code-editor');
        if (!editorContainer) return;
        
        editorContainer.innerHTML = `
            <textarea 
                id="code-textarea" 
                style="width: 100%; height: 100%; border: none; padding: 1rem; 
                       font-family: 'Monaco', 'Menlo', monospace; font-size: 14px;
                       background: #1e1e1e; color: #d4d4d4; resize: none;"
                placeholder="Write your code here..."
            >${this.getInitialCode()}</textarea>
        `;
    }

    getInitialCode() {
        const languageSelector = document.getElementById('language-selector');
        const language = languageSelector?.value || 'javascript';
        return this.templates[language] || '';
    }

    changeLanguage(language) {
        const code = this.getInitialCode();
        const textarea = document.getElementById('code-textarea');
        if (textarea) {
            textarea.value = code;
        }
    }

    getCurrentCode() {
        const textarea = document.getElementById('code-textarea');
        return textarea?.value || '';
    }

    async runCode() {
        const code = this.getCurrentCode();
        const languageSelector = document.getElementById('language-selector');
        const language = languageSelector?.value || 'javascript';
        
        // Show loading in test results
        const testResults = document.getElementById('test-results');
        if (testResults) {
            testResults.innerHTML = `
                <div class="test-loading">
                    <i class="fas fa-spinner fa-spin"></i>
                    Running test cases...
                </div>
            `;
        }

        // Simulate test execution
        setTimeout(() => {
            if (testResults) {
                testResults.innerHTML = `
                    <div class="test-success">
                        <div class="result-header">
                            <i class="fas fa-check-circle"></i>
                            <span>Test Cases Passed</span>
                        </div>
                        <div class="result-output">
                            <strong>Output:</strong>
                            <pre>[0, 1]</pre>
                        </div>
                        <div class="result-stats">
                            <span>Runtime: 0.1s</span>
                            <span>Memory: 256 KB</span>
                        </div>
                    </div>
                `;
            }
        }, 2000);
    }

    submitToLeetCode() {
        const leetcodeUrl = `https://leetcode.com/problems/${this.currentProblemSlug}/`;
        
        // Copy code to clipboard
        const code = this.getCurrentCode();
        navigator.clipboard.writeText(code).then(() => {
            app.showToast('Code copied to clipboard!', 'success');
        });
        
        // Open LeetCode in new tab
        window.open(leetcodeUrl, '_blank');
    }

    closeLeetCodeSolver() {
        const modal = document.getElementById('leetcode-solver-modal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    showLoadingModal() {
        const modal = document.getElementById('leetcode-solver-modal');
        if (!modal) return;
        
        const container = modal.querySelector('.leetcode-solver-container');
        if (!container) return;
        
        container.innerHTML = `
            <div class="solver-loading">
                <div class="loading-spinner">
                    <i class="fas fa-spinner fa-spin"></i>
                </div>
                <h3>Loading Problem...</h3>
                <p>Fetching problem details from LeetCode</p>
            </div>
        `;
        
        modal.classList.add('show');
    }
}

// Global utility functions
function toggleTopic(topic) {
    const problemsList = document.getElementById(`${topic}-problems`);
    const expandBtn = document.querySelector(`[data-topic="${topic}"] .expand-btn`);
    
    if (problemsList && expandBtn) {
        if (problemsList.classList.contains('hidden')) {
            problemsList.classList.remove('hidden');
            expandBtn.classList.add('expanded');
            if (app && app.dsaPractice) {
                app.dsaPractice.renderProblems(topic);
            }
        } else {
            problemsList.classList.add('hidden');
            expandBtn.classList.remove('expanded');
        }
    }
}

// Initialize the application when DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // The circle counter will initialize the app when it completes
});

// Handle unload
window.addEventListener('beforeunload', () => {
    if (app && app.quizInterface) {
        app.quizInterface.destroy();
    }
});

// Error handling
window.addEventListener('error', (e) => {
    console.error('Application error:', e.error);
    const errorFallback = document.getElementById('error-fallback');
    if (errorFallback) {
        errorFallback.classList.remove('hidden');
    }
});