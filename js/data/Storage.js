const Storage = {
    STORAGE_KEY: 'arithmetic_challenges_data',
    
    defaultData: {
        stats: {
            totalQuestions: 0,
            correctAnswers: 0,
            maxStreak: 0,
            currentStreak: 0,
            totalTime: 0
        },
        history: [],
        achievements: [],
        unlockedSkins: ['default'],
        currentSkin: 'default',
        dailyTasks: {
            lastDate: null,
            completed: [],
            progress: {},
            selectedTasks: []
        },
        highScores: {
            preschool: 0,
            elementary: 0,
            middle: 0
        }
    },

    getData: function() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.error('Error reading from storage:', e);
        }
        return Helpers.deepClone(this.defaultData);
    },

    saveData: function(data) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error('Error saving to storage:', e);
        }
    },

    getStats: function() {
        const data = this.getData();
        return data.stats;
    },

    updateStats: function(updates) {
        const data = this.getData();
        data.stats = { ...data.stats, ...updates };
        this.saveData(data);
    },

    incrementTotalQuestions: function() {
        const data = this.getData();
        data.stats.totalQuestions++;
        this.saveData(data);
    },

    incrementCorrectAnswers: function() {
        const data = this.getData();
        data.stats.correctAnswers++;
        data.stats.currentStreak++;
        if (data.stats.currentStreak > data.stats.maxStreak) {
            data.stats.maxStreak = data.stats.currentStreak;
        }
        this.saveData(data);
    },

    resetCurrentStreak: function() {
        const data = this.getData();
        data.stats.currentStreak = 0;
        this.saveData(data);
    },

    addToHistory: function(questionData) {
        const data = this.getData();
        const historyItem = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            difficulty: questionData.difficulty || 'unknown',
            level: questionData.level || 1,
            question: questionData.question,
            userAnswer: questionData.userAnswer,
            correctAnswer: questionData.correctAnswer,
            isCorrect: questionData.isCorrect,
            timeSpent: questionData.timeSpent || 0
        };
        
        data.history.unshift(historyItem);
        if (data.history.length > 100) {
            data.history = data.history.slice(0, 100);
        }
        
        this.saveData(data);
    },

    getHistory: function(limit = 50) {
        const data = this.getData();
        return data.history.slice(0, limit);
    },

    getAchievements: function() {
        const data = this.getData();
        return data.achievements;
    },

    unlockAchievement: function(achievementId) {
        const data = this.getData();
        if (!data.achievements.includes(achievementId)) {
            data.achievements.push(achievementId);
            this.saveData(data);
            return true;
        }
        return false;
    },

    hasAchievement: function(achievementId) {
        const data = this.getData();
        return data.achievements.includes(achievementId);
    },

    getUnlockedSkins: function() {
        const data = this.getData();
        return data.unlockedSkins;
    },

    unlockSkin: function(skinId) {
        const data = this.getData();
        if (!data.unlockedSkins.includes(skinId)) {
            data.unlockedSkins.push(skinId);
            this.saveData(data);
            return true;
        }
        return false;
    },

    hasSkin: function(skinId) {
        const data = this.getData();
        return data.unlockedSkins.includes(skinId);
    },

    getCurrentSkin: function() {
        const data = this.getData();
        return data.currentSkin;
    },

    setCurrentSkin: function(skinId) {
        const data = this.getData();
        if (this.hasSkin(skinId)) {
            data.currentSkin = skinId;
            this.saveData(data);
            return true;
        }
        return false;
    },

    getDailyTasks: function() {
        const data = this.getData();
        const today = Helpers.formatDate(new Date());
        
        if (data.dailyTasks.lastDate !== today) {
            data.dailyTasks = {
                lastDate: today,
                completed: [],
                progress: {},
                selectedTasks: []
            };
            this.saveData(data);
        }
        
        return data.dailyTasks;
    },

    updateDailyTaskProgress: function(taskId, progress) {
        const data = this.getData();
        data.dailyTasks.progress[taskId] = progress;
        this.saveData(data);
    },

    completeDailyTask: function(taskId) {
        const data = this.getData();
        if (!data.dailyTasks.completed.includes(taskId)) {
            data.dailyTasks.completed.push(taskId);
            this.saveData(data);
            return true;
        }
        return false;
    },

    getHighScore: function(difficulty) {
        const data = this.getData();
        return data.highScores[difficulty] || 0;
    },

    setHighScore: function(difficulty, score) {
        const data = this.getData();
        if (score > (data.highScores[difficulty] || 0)) {
            data.highScores[difficulty] = score;
            this.saveData(data);
            return true;
        }
        return false;
    },

    resetAllData: function() {
        this.saveData(Helpers.deepClone(this.defaultData));
    }
};

window.Storage = Storage;
