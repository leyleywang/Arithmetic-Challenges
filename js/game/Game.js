const Game = {
    state: {
        difficulty: 'preschool',
        currentLevel: 1,
        currentQuestionIndex: 0,
        score: 0,
        correctCount: 0,
        questions: [],
        currentQuestion: null,
        timerRemaining: 0,
        timerInterval: null,
        isPaused: false,
        levelStartTime: 0,
        questionStartTime: 0
    },

    events: {
        onQuestionStart: null,
        onQuestionEnd: null,
        onLevelComplete: null,
        onTimerUpdate: null,
        onGamePause: null,
        onGameResume: null
    },

    init: function() {
        this.resetState();
    },

    resetState: function() {
        this.state = {
            difficulty: 'preschool',
            currentLevel: 1,
            currentQuestionIndex: 0,
            score: 0,
            correctCount: 0,
            questions: [],
            currentQuestion: null,
            timerRemaining: 0,
            timerInterval: null,
            isPaused: false,
            levelStartTime: 0,
            questionStartTime: 0
        };
    },

    setDifficulty: function(difficulty) {
        if (['preschool', 'elementary', 'middle'].includes(difficulty)) {
            this.state.difficulty = difficulty;
        }
    },

    getDifficulty: function() {
        return this.state.difficulty;
    },

    startLevel: function(level = null) {
        if (level) {
            this.state.currentLevel = level;
        }
        
        this.state.currentQuestionIndex = 0;
        this.state.score = 0;
        this.state.correctCount = 0;
        this.state.levelStartTime = Date.now();
        
        this.state.questions = QuestionGenerator.generateLevelQuestions(
            this.state.difficulty,
            10
        );
        
        this.startQuestion();
    },

    startQuestion: function() {
        if (this.state.currentQuestionIndex >= this.state.questions.length) {
            this.endLevel();
            return;
        }
        
        this.state.currentQuestion = this.state.questions[this.state.currentQuestionIndex];
        this.state.timerRemaining = this.state.currentQuestion.timeLimit;
        this.state.questionStartTime = Date.now();
        
        this.startTimer();
        
        if (this.events.onQuestionStart) {
            this.events.onQuestionStart(this.state.currentQuestion, this.state);
        }
    },

    startTimer: function() {
        if (this.state.timerInterval) {
            clearInterval(this.state.timerInterval);
        }
        
        this.state.timerInterval = setInterval(() => {
            if (!this.state.isPaused) {
                this.state.timerRemaining -= 0.1;
                
                if (this.events.onTimerUpdate) {
                    this.events.onTimerUpdate(this.state.timerRemaining, this.state.currentQuestion.timeLimit);
                }
                
                if (this.state.timerRemaining <= 0) {
                    this.onTimeUp();
                }
            }
        }, 100);
    },

    stopTimer: function() {
        if (this.state.timerInterval) {
            clearInterval(this.state.timerInterval);
            this.state.timerInterval = null;
        }
    },

    onTimeUp: function() {
        this.stopTimer();
        this.submitAnswer(null, true);
    },

    submitAnswer: function(userAnswer, isTimeout = false) {
        this.stopTimer();
        
        const timeSpent = (Date.now() - this.state.questionStartTime) / 1000;
        const isCorrect = !isTimeout && QuestionGenerator.validateAnswer(
            this.state.currentQuestion,
            userAnswer
        );
        
        Storage.incrementTotalQuestions();
        DailyTasks.recordQuestionSolved(isCorrect);
        
        if (isCorrect) {
            Storage.incrementCorrectAnswers();
            this.state.correctCount++;
            
            const timeBonus = Math.floor(this.state.timerRemaining * 2);
            const baseScore = this.state.currentQuestion.scorePerQuestion;
            const totalScore = baseScore + timeBonus;
            this.state.score += totalScore;
            
            const currentStreak = Storage.getStats().currentStreak;
            DailyTasks.updateStreak(currentStreak);
            
            if (timeSpent <= 3) {
                const stats = Storage.getStats();
                Storage.updateStats({ fastAnswers: (stats.fastAnswers || 0) + 1 });
            }
        } else {
            Storage.resetCurrentStreak();
        }
        
        Storage.addToHistory({
            difficulty: this.state.difficulty,
            level: this.state.currentLevel,
            question: this.state.currentQuestion.question,
            userAnswer: userAnswer,
            correctAnswer: this.state.currentQuestion.answer,
            isCorrect: isCorrect,
            timeSpent: timeSpent
        });
        
        if (this.events.onQuestionEnd) {
            this.events.onQuestionEnd({
                question: this.state.currentQuestion,
                userAnswer: userAnswer,
                isCorrect: isCorrect,
                isTimeout: isTimeout,
                timeSpent: timeSpent,
                score: this.state.score
            }, this.state);
        }
        
        const newlyUnlocked = Achievements.checkAndUnlock();
        if (newlyUnlocked.length > 0) {
            console.log('New achievements unlocked:', newlyUnlocked);
        }
    },

    nextQuestion: function() {
        this.state.currentQuestionIndex++;
        this.startQuestion();
    },

    endLevel: function() {
        this.stopTimer();
        
        const levelTime = Math.floor((Date.now() - this.state.levelStartTime) / 1000);
        const accuracy = this.state.questions.length > 0 
            ? Math.round((this.state.correctCount / this.state.questions.length) * 100) 
            : 0;
        
        DailyTasks.recordLevelComplete();
        
        const stats = Storage.getStats();
        const completedLevels = stats.completedLevels || { preschool: 0, elementary: 0, middle: 0 };
        completedLevels[this.state.difficulty] = (completedLevels[this.state.difficulty] || 0) + 1;
        
        const perfectLevels = stats.perfectLevels || 0;
        if (this.state.correctCount === this.state.questions.length) {
            Storage.updateStats({ perfectLevels: perfectLevels + 1 });
        }
        
        Storage.updateStats({ completedLevels: completedLevels });
        
        const isNewHighScore = Storage.setHighScore(this.state.difficulty, this.state.score);
        
        const newlyUnlocked = Achievements.checkAndUnlock();
        
        if (this.events.onLevelComplete) {
            this.events.onLevelComplete({
                score: this.state.score,
                correctCount: this.state.correctCount,
                totalQuestions: this.state.questions.length,
                accuracy: accuracy,
                time: levelTime,
                isNewHighScore: isNewHighScore,
                newlyUnlocked: newlyUnlocked
            }, this.state);
        }
    },

    pause: function() {
        this.state.isPaused = true;
        
        if (this.events.onGamePause) {
            this.events.onGamePause(this.state);
        }
    },

    resume: function() {
        this.state.isPaused = false;
        
        if (this.events.onGameResume) {
            this.events.onGameResume(this.state);
        }
    },

    quit: function() {
        this.stopTimer();
        this.resetState();
    },

    getCurrentState: function() {
        return { ...this.state };
    },

    on: function(eventName, callback) {
        if (this.events.hasOwnProperty(eventName)) {
            this.events[eventName] = callback;
        }
    }
};

window.Game = Game;
