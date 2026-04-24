const UI = {
    elements: {},

    init: function() {
        this.cacheElements();
        this.bindEvents();
        this.setupGameEvents();
    },

    cacheElements: function() {
        this.elements = {
            screens: {
                start: document.getElementById('start-screen'),
                game: document.getElementById('game-screen'),
                levelComplete: document.getElementById('level-complete-screen'),
                stats: document.getElementById('stats-screen'),
                achievements: document.getElementById('achievements-screen'),
                dailyTasks: document.getElementById('daily-tasks-screen'),
                pause: document.getElementById('pause-screen')
            },
            
            difficultyButtons: document.querySelectorAll('.difficulty-btn'),
            
            startGameBtn: document.getElementById('start-game-btn'),
            statsBtn: document.getElementById('stats-btn'),
            achievementsBtn: document.getElementById('achievements-btn'),
            dailyTasksBtn: document.getElementById('daily-tasks-btn'),
            
            currentLevel: document.getElementById('current-level'),
            currentQuestion: document.getElementById('current-question'),
            currentScore: document.getElementById('current-score'),
            
            timerProgress: document.getElementById('timer-progress'),
            timerText: document.getElementById('timer-text'),
            
            questionText: document.getElementById('question-text'),
            questionType: document.getElementById('question-type'),
            
            answerInput: document.getElementById('answer-input'),
            submitBtn: document.getElementById('submit-btn'),
            
            answerArea: document.getElementById('answer-area'),
            explanationArea: document.getElementById('explanation-area'),
            correctAnswer: document.getElementById('correct-answer'),
            explanationText: document.getElementById('explanation-text'),
            nextBtn: document.getElementById('next-btn'),
            
            pauseBtn: document.getElementById('pause-btn'),
            resumeBtn: document.getElementById('resume-btn'),
            quitGameBtn: document.getElementById('quit-game-btn'),
            
            levelScore: document.getElementById('level-score'),
            levelAccuracy: document.getElementById('level-accuracy'),
            levelTime: document.getElementById('level-time'),
            unlockedContent: document.getElementById('unlocked-content'),
            unlockedItems: document.getElementById('unlocked-items'),
            nextLevelBtn: document.getElementById('next-level-btn'),
            restartLevelBtn: document.getElementById('restart-level-btn'),
            backToMenuBtn: document.getElementById('back-to-menu-btn'),
            
            totalQuestions: document.getElementById('total-questions'),
            correctAnswers: document.getElementById('correct-answers'),
            totalAccuracy: document.getElementById('total-accuracy'),
            maxStreak: document.getElementById('max-streak'),
            historyList: document.getElementById('history-list'),
            statsBackBtn: document.getElementById('stats-back-btn'),
            
            achievementsGrid: document.getElementById('achievements-grid'),
            achievementsBackBtn: document.getElementById('achievements-back-btn'),
            
            taskDate: document.getElementById('task-date'),
            taskProgressText: document.getElementById('task-progress-text'),
            tasksList: document.getElementById('tasks-list'),
            dailyTasksBackBtn: document.getElementById('daily-tasks-back-btn')
        };
    },

    bindEvents: function() {
        this.elements.difficultyButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.elements.difficultyButtons.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                Game.setDifficulty(btn.dataset.difficulty);
            });
        });
        
        this.elements.startGameBtn.addEventListener('click', () => this.startGame());
        this.elements.statsBtn.addEventListener('click', () => this.showStatsScreen());
        this.elements.achievementsBtn.addEventListener('click', () => this.showAchievementsScreen());
        this.elements.dailyTasksBtn.addEventListener('click', () => this.showDailyTasksScreen());
        
        this.elements.submitBtn.addEventListener('click', () => this.submitAnswer());
        this.elements.answerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.submitAnswer();
            }
        });
        this.elements.nextBtn.addEventListener('click', () => this.nextQuestion());
        
        this.elements.pauseBtn.addEventListener('click', () => this.pauseGame());
        this.elements.resumeBtn.addEventListener('click', () => this.resumeGame());
        this.elements.quitGameBtn.addEventListener('click', () => this.quitGame());
        
        this.elements.nextLevelBtn.addEventListener('click', () => this.nextLevel());
        this.elements.restartLevelBtn.addEventListener('click', () => this.restartLevel());
        this.elements.backToMenuBtn.addEventListener('click', () => this.showStartScreen());
        
        this.elements.statsBackBtn.addEventListener('click', () => this.showStartScreen());
        this.elements.achievementsBackBtn.addEventListener('click', () => this.showStartScreen());
        this.elements.dailyTasksBackBtn.addEventListener('click', () => this.showStartScreen());
    },

    setupGameEvents: function() {
        Game.on('onQuestionStart', (question, state) => {
            this.updateQuestionDisplay(question, state);
            this.resetAnswerArea();
            this.elements.answerInput.focus();
        });
        
        Game.on('onQuestionEnd', (result, state) => {
            this.showExplanation(result);
        });
        
        Game.on('onLevelComplete', (result, state) => {
            this.showLevelComplete(result);
        });
        
        Game.on('onTimerUpdate', (remaining, total) => {
            this.updateTimer(remaining, total);
        });
        
        Game.on('onGamePause', (state) => {
            this.showPauseScreen();
        });
        
        Game.on('onGameResume', (state) => {
            this.hidePauseScreen();
        });
    },

    showScreen: function(screenName) {
        Object.values(this.elements.screens).forEach(screen => {
            screen.classList.remove('active');
        });
        
        const targetScreen = this.elements.screens[screenName];
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    },

    showStartScreen: function() {
        this.showScreen('start');
    },

    showGameScreen: function() {
        this.showScreen('game');
    },

    showPauseScreen: function() {
        this.elements.screens.pause.classList.add('active');
    },

    hidePauseScreen: function() {
        this.elements.screens.pause.classList.remove('active');
    },

    showStatsScreen: function() {
        this.updateStatsDisplay();
        this.showScreen('stats');
    },

    showAchievementsScreen: function() {
        this.updateAchievementsDisplay();
        this.showScreen('achievements');
    },

    showDailyTasksScreen: function() {
        this.updateDailyTasksDisplay();
        this.showScreen('dailyTasks');
    },

    startGame: function() {
        this.showGameScreen();
        Game.startLevel();
    },

    pauseGame: function() {
        Game.pause();
    },

    resumeGame: function() {
        Game.resume();
    },

    quitGame: function() {
        Game.quit();
        this.showStartScreen();
    },

    nextLevel: function() {
        const currentState = Game.getCurrentState();
        Game.startLevel(currentState.currentLevel + 1);
        this.showGameScreen();
    },

    restartLevel: function() {
        const currentState = Game.getCurrentState();
        Game.startLevel(currentState.currentLevel);
        this.showGameScreen();
    },

    submitAnswer: function() {
        const answer = this.elements.answerInput.value.trim();
        if (answer === '') return;
        
        Game.submitAnswer(answer);
    },

    nextQuestion: function() {
        Game.nextQuestion();
    },

    updateQuestionDisplay: function(question, state) {
        this.elements.questionText.textContent = question.question;
        this.elements.questionType.textContent = question.typeName;
        
        this.elements.currentLevel.textContent = state.currentLevel;
        this.elements.currentQuestion.textContent = state.currentQuestionIndex + 1;
        this.elements.currentScore.textContent = state.score;
    },

    resetAnswerArea: function() {
        this.elements.answerInput.value = '';
        this.elements.answerArea.classList.remove('hidden');
        this.elements.explanationArea.classList.add('hidden');
        this.elements.answerInput.disabled = false;
        this.elements.submitBtn.disabled = false;
    },

    showExplanation: function(result) {
        this.elements.answerArea.classList.add('hidden');
        this.elements.explanationArea.classList.remove('hidden');
        
        if (result.isCorrect) {
            this.elements.correctAnswer.textContent = `✓ 正确！答案是: ${result.question.answer}`;
            this.elements.correctAnswer.className = 'correct-answer';
            Scene3D.spawnCorrectParticles();
        } else if (result.isTimeout) {
            this.elements.correctAnswer.textContent = `⏱ 时间到！正确答案是: ${result.question.answer}`;
            this.elements.correctAnswer.className = 'correct-answer wrong';
            Scene3D.spawnWrongParticles();
        } else {
            this.elements.correctAnswer.textContent = `✗ 错误！你的答案: ${result.userAnswer}，正确答案: ${result.question.answer}`;
            this.elements.correctAnswer.className = 'correct-answer wrong';
            Scene3D.spawnWrongParticles();
        }
        
        this.elements.explanationText.textContent = result.question.explanation;
        
        const state = Game.getCurrentState();
        if (state.currentQuestionIndex >= state.questions.length - 1) {
            this.elements.nextBtn.textContent = '查看结果';
        } else {
            this.elements.nextBtn.textContent = '下一题';
        }
    },

    updateTimer: function(remaining, total) {
        const percentage = (remaining / total) * 100;
        this.elements.timerProgress.style.width = `${percentage}%`;
        this.elements.timerText.textContent = `${Math.ceil(remaining)}s`;
        
        if (percentage <= 30) {
            this.elements.timerProgress.classList.add('warning');
        } else {
            this.elements.timerProgress.classList.remove('warning');
        }
    },

    showLevelComplete: function(result) {
        this.elements.levelScore.textContent = result.score;
        this.elements.levelAccuracy.textContent = `${result.accuracy}%`;
        this.elements.levelTime.textContent = Helpers.formatTime(result.time);
        
        if (result.newlyUnlocked && result.newlyUnlocked.length > 0) {
            this.elements.unlockedContent.classList.remove('hidden');
            this.elements.unlockedItems.innerHTML = result.newlyUnlocked.map(item => 
                `<div class="unlocked-item">${item.icon} ${item.name}</div>`
            ).join('');
        } else {
            this.elements.unlockedContent.classList.add('hidden');
        }
        
        this.showScreen('levelComplete');
    },

    updateStatsDisplay: function() {
        const stats = Storage.getStats();
        
        this.elements.totalQuestions.textContent = stats.totalQuestions;
        this.elements.correctAnswers.textContent = stats.correctAnswers;
        this.elements.totalAccuracy.textContent = 
            stats.totalQuestions > 0 
                ? `${Math.round((stats.correctAnswers / stats.totalQuestions) * 100)}%` 
                : '0%';
        this.elements.maxStreak.textContent = stats.maxStreak;
        
        const history = Storage.getHistory(20);
        if (history.length === 0) {
            this.elements.historyList.innerHTML = '<div class="history-item">暂无答题记录</div>';
        } else {
            this.elements.historyList.innerHTML = history.map(item => `
                <div class="history-item">
                    <div class="history-question">${item.question}</div>
                    <div class="history-answer ${item.isCorrect ? 'correct' : 'wrong'}">
                        ${item.isCorrect ? '✓ 正确' : '✗ 错误'}
                    </div>
                </div>
            `).join('');
        }
    },

    updateAchievementsDisplay: function() {
        const unlocked = Achievements.getUnlockedAchievements();
        const locked = Achievements.getLockedAchievements();
        
        const allAchievements = [...unlocked, ...locked];
        
        this.elements.achievementsGrid.innerHTML = allAchievements.map(achievement => {
            const isUnlocked = unlocked.includes(achievement);
            return `
                <div class="achievement-item ${isUnlocked ? 'unlocked' : 'locked'}">
                    <div class="achievement-icon">${achievement.icon}</div>
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                </div>
            `;
        }).join('');
    },

    updateDailyTasksDisplay: function() {
        const today = new Date();
        this.elements.taskDate.textContent = today.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        });
        
        const tasks = DailyTasks.getTodayTasks();
        const completedCount = tasks.filter(t => t.isCompleted).length;
        
        this.elements.taskProgressText.textContent = `${completedCount}/${tasks.length}`;
        
        this.elements.tasksList.innerHTML = tasks.map(task => `
            <div class="task-item ${task.isCompleted ? 'completed' : ''}">
                <div class="task-info-text">
                    <div class="task-name">${task.name}</div>
                    <div class="task-progress-text">${task.description} (${task.current}/${task.target})</div>
                </div>
                <div class="task-status ${task.isCompleted ? 'completed' : 'in-progress'}">
                    ${task.isCompleted ? '✓ 已完成' : '进行中'}
                </div>
            </div>
        `).join('');
    }
};

window.UI = UI;
