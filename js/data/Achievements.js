const Achievements = {
    allAchievements: [
        {
            id: 'first_game',
            name: '初次挑战',
            description: '完成第一次游戏',
            icon: '🎮',
            condition: function(stats) {
                return stats.totalQuestions >= 1;
            }
        },
        {
            id: 'ten_correct',
            name: '小试牛刀',
            description: '答对10道题目',
            icon: '✅',
            condition: function(stats) {
                return stats.correctAnswers >= 10;
            }
        },
        {
            id: 'hundred_correct',
            name: '算术达人',
            description: '答对100道题目',
            icon: '🏆',
            condition: function(stats) {
                return stats.correctAnswers >= 100;
            }
        },
        {
            id: 'thousand_correct',
            name: '算术大师',
            description: '答对1000道题目',
            icon: '👑',
            condition: function(stats) {
                return stats.correctAnswers >= 1000;
            }
        },
        {
            id: 'streak_5',
            name: '连续答对',
            description: '连续答对5道题',
            icon: '🔥',
            condition: function(stats) {
                return stats.maxStreak >= 5;
            }
        },
        {
            id: 'streak_10',
            name: '势如破竹',
            description: '连续答对10道题',
            icon: '⚡',
            condition: function(stats) {
                return stats.maxStreak >= 10;
            }
        },
        {
            id: 'streak_20',
            name: '无人能挡',
            description: '连续答对20道题',
            icon: '💎',
            condition: function(stats) {
                return stats.maxStreak >= 20;
            }
        },
        {
            id: 'complete_preschool',
            name: '幼儿启蒙',
            description: '完成幼儿难度关卡',
            icon: '🧒',
            condition: function(stats) {
                return stats.completedLevels && stats.completedLevels.preschool >= 1;
            }
        },
        {
            id: 'complete_elementary',
            name: '小学毕业',
            description: '完成小学难度关卡',
            icon: '👦',
            condition: function(stats) {
                return stats.completedLevels && stats.completedLevels.elementary >= 1;
            }
        },
        {
            id: 'complete_middle',
            name: '初中进阶',
            description: '完成初中难度关卡',
            icon: '🧑',
            condition: function(stats) {
                return stats.completedLevels && stats.completedLevels.middle >= 1;
            }
        },
        {
            id: 'perfect_level',
            name: '完美通关',
            description: '单关全部答对',
            icon: '⭐',
            condition: function(stats) {
                return stats.perfectLevels && stats.perfectLevels >= 1;
            }
        },
        {
            id: 'speed_demon',
            name: '闪电答题',
            description: '3秒内答对一道题',
            icon: '⚡',
            condition: function(stats) {
                return stats.fastAnswers && stats.fastAnswers >= 1;
            }
        },
        {
            id: 'daily_player',
            name: '每日练习',
            description: '连续7天完成每日任务',
            icon: '📅',
            condition: function(stats) {
                return stats.dailyStreak && stats.dailyStreak >= 7;
            }
        },
        {
            id: 'all_skins',
            name: '收集达人',
            description: '解锁所有皮肤',
            icon: '🎨',
            condition: function(stats) {
                const unlockedSkins = Storage.getUnlockedSkins();
                return unlockedSkins.length >= 5;
            }
        }
    ],

    skins: [
        {
            id: 'default',
            name: '默认皮肤',
            description: '游戏初始皮肤',
            color: '#ffd700',
            unlockCondition: null
        },
        {
            id: 'fire',
            name: '火焰皮肤',
            description: '答对50道题解锁',
            color: '#ff6b6b',
            unlockCondition: function() {
                const stats = Storage.getStats();
                return stats.correctAnswers >= 50;
            }
        },
        {
            id: 'ocean',
            name: '海洋皮肤',
            description: '答对100道题解锁',
            color: '#4ecdc4',
            unlockCondition: function() {
                const stats = Storage.getStats();
                return stats.correctAnswers >= 100;
            }
        },
        {
            id: 'galaxy',
            name: '星空皮肤',
            description: '答对200道题解锁',
            color: '#a855f7',
            unlockCondition: function() {
                const stats = Storage.getStats();
                return stats.correctAnswers >= 200;
            }
        },
        {
            id: 'golden',
            name: '黄金皮肤',
            description: '连续答对20道题解锁',
            color: '#fbbf24',
            unlockCondition: function() {
                const stats = Storage.getStats();
                return stats.maxStreak >= 20;
            }
        }
    ],

    checkAndUnlock: function() {
        const stats = Storage.getStats();
        const newlyUnlocked = [];

        this.allAchievements.forEach(achievement => {
            if (!Storage.hasAchievement(achievement.id)) {
                if (achievement.condition(stats)) {
                    Storage.unlockAchievement(achievement.id);
                    newlyUnlocked.push(achievement);
                }
            }
        });

        this.checkSkinUnlocks();

        return newlyUnlocked;
    },

    checkSkinUnlocks: function() {
        this.skins.forEach(skin => {
            if (skin.unlockCondition && !Storage.hasSkin(skin.id)) {
                if (skin.unlockCondition()) {
                    Storage.unlockSkin(skin.id);
                }
            }
        });
    },

    getUnlockedAchievements: function() {
        const unlockedIds = Storage.getAchievements();
        return this.allAchievements.filter(a => unlockedIds.includes(a.id));
    },

    getLockedAchievements: function() {
        const unlockedIds = Storage.getAchievements();
        return this.allAchievements.filter(a => !unlockedIds.includes(a.id));
    },

    getAvailableSkins: function() {
        const unlockedIds = Storage.getUnlockedSkins();
        return this.skins.filter(s => unlockedIds.includes(s.id));
    },

    getSkinById: function(skinId) {
        return this.skins.find(s => s.id === skinId);
    },

    getCurrentSkinData: function() {
        const currentSkinId = Storage.getCurrentSkin();
        return this.getSkinById(currentSkinId) || this.skins[0];
    }
};

window.Achievements = Achievements;
