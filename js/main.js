const App = {
    init: function() {
        console.log('🎮 趣味算术闯关游戏启动中...');
        
        try {
            Scene3D.init();
        } catch (e) {
            console.error('WebGL场景初始化失败:', e);
        }
        
        Game.init();
        
        UI.init();
        
        console.log('✅ 游戏初始化完成！');
        
        this.checkFirstLaunch();
    },

    checkFirstLaunch: function() {
        const data = Storage.getData();
        if (!data.hasLaunched) {
            data.hasLaunched = true;
            Storage.saveData(data);
            console.log('🎉 首次启动游戏！');
        }
    }
};

document.addEventListener('DOMContentLoaded', function() {
    App.init();
});

window.App = App;
