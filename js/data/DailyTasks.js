const DailyTasks = {
    taskDefinitions: [
        {
            id: 'solve_5',
            name: '热身练习',
            description: '完成5道题目',
            target: 5,
            reward: '经验值 +10',
            progressKey: 'questionsSolved'
        },
        {
            id: 'solve_15',
            name: '勤奋练习',
            description: '完成15道题目',
            target: 15,
            reward: '经验值 +25',
            progressKey: 'questionsSolved'
        },
        {
            id: 'correct_10',
            name: '正确率挑战',
            description: '答对10道题目',
            target: 10,
            reward: '经验值 +20',
            progressKey: 'correctAnswers'
        },
        {
            id: 'streak_3',
            name: '连续答对',
            description: '连续答对3道题',
            target: 3,
            reward: '经验值 +15',
            progressKey: 'maxStreakToday'
        },
        {
            id: 'complete_level',
            name: '关卡达人',
            description: '完成一个关卡',
            target: 1,
            reward: '经验值 +30',
            progressKey: 'levelsCompleted'
        }
    ],

    getTodayTasks: function() {
        const dailyData = Storage.getDailyTasks();
        
        let selectedTaskIds = dailyData.selectedTasks;
        
        if (!selectedTaskIds || selectedTaskIds.length !== 3) {
            const shuffled = Helpers.shuffleArray([...this.taskDefinitions]);
            selectedTaskIds = shuffled.slice(0, 3).map(t => t.id);
            
            const data = Storage.getData();
            data.dailyTasks.selectedTasks = selectedTaskIds;
            Storage.saveData(data);
        }
        
        const selectedTasks = selectedTaskIds.map(id => 
            this.taskDefinitions.find(t => t.id === id)
        ).filter(Boolean);
        
        if (selectedTasks.length < 3) {
            const shuffled = Helpers.shuffleArray([...this.taskDefinitions]);
            const additionalTasks = shuffled.filter(t => !selectedTaskIds.includes(t.id));
            while (selectedTasks.length < 3 && additionalTasks.length > 0) {
                selectedTasks.push(additionalTasks.shift());
            }
        }
        
        return selectedTasks.map(task => {
            const progress = dailyData.progress[task.progressKey] || 0;
            const isCompleted = dailyData.completed.includes(task.id);
            
            return {
                ...task,
                current: Math.min(progress, task.target),
                progress: Math.min(progress / task.target * 100, 100),
                isCompleted: isCompleted
            };
        });
    },

    updateProgress: function(progressKey, value = 1) {
        const dailyData = Storage.getDailyTasks();
        const currentValue = dailyData.progress[progressKey] || 0;
        const newValue = currentValue + value;
        
        Storage.updateDailyTaskProgress(progressKey, newValue);
        this.checkTaskCompletions();
        
        return newValue;
    },

    checkTaskCompletions: function() {
        const todayTasks = this.getTodayTasks();
        const newCompleted = [];
        
        todayTasks.forEach(task => {
            if (!task.isCompleted && task.current >= task.target) {
                Storage.completeDailyTask(task.id);
                newCompleted.push(task);
            }
        });
        
        return newCompleted;
    },

    recordQuestionSolved: function(isCorrect) {
        this.updateProgress('questionsSolved', 1);
        
        if (isCorrect) {
            this.updateProgress('correctAnswers', 1);
        }
    },

    updateStreak: function(currentStreak) {
        const dailyData = Storage.getDailyTasks();
        const maxStreakToday = dailyData.progress.maxStreakToday || 0;
        
        if (currentStreak > maxStreakToday) {
            Storage.updateDailyTaskProgress('maxStreakToday', currentStreak);
            this.checkTaskCompletions();
        }
    },

    recordLevelComplete: function() {
        this.updateProgress('levelsCompleted', 1);
    },

    getCompletedCount: function() {
        const dailyData = Storage.getDailyTasks();
        return dailyData.completed.length;
    },

    getTotalTaskCount: function() {
        return 3;
    }
};

window.DailyTasks = DailyTasks;
