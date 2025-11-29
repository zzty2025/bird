/**
 * UI管理器类
 * 负责管理游戏界面的显示和交互
 */
class UIManager {
    constructor() {
        this.elements = {};
        this.currentScreen = 'mainMenu';
        this.isTransitioning = false;
        this.transitions = {};
        
        // 初始化UI元素
        this.initializeElements();
        
        // 绑定事件监听器
        this.bindEventListeners();
    }

    /**
     * 初始化UI元素
     */
    initializeElements() {
        // 获取主要UI元素
        this.elements = {
            // 游戏容器
            gameContainer: document.getElementById('gameContainer'),
            gameCanvas: document.getElementById('gameCanvas'),
            
            // 游戏UI
            gameUI: document.getElementById('gameUI'),
            score: document.getElementById('score'),
            scoreValue: document.getElementById('scoreValue'),
            birds: document.getElementById('birds'),
            birdsValue: document.getElementById('birdsValue'),
            level: document.getElementById('level'),
            levelValue: document.getElementById('levelValue'),
            restartBtn: document.getElementById('restartBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            
            // 主菜单
            mainMenu: document.getElementById('mainMenu'),
            startBtn: document.getElementById('startBtn'),
            levelSelectBtn: document.getElementById('levelSelectBtn'),
            settingsBtn: document.getElementById('settingsBtn'),
            
            // 关卡选择
            levelSelect: document.getElementById('levelSelect'),
            levelGrid: document.getElementById('levelGrid'),
            backBtn: document.getElementById('backBtn'),
            
            // 游戏结束界面
            gameOver: document.getElementById('gameOver'),
            gameOverTitle: document.getElementById('gameOverTitle'),
            finalScore: document.getElementById('finalScore'),
            finalScoreValue: document.getElementById('finalScoreValue'),
            stars: document.getElementById('stars'),
            retryBtn: document.getElementById('retryBtn'),
            nextLevelBtn: document.getElementById('nextLevelBtn'),
            menuBtn: document.getElementById('menuBtn')
        };
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 主菜单按钮
        this.elements.startBtn.addEventListener('click', () => {
            this.showScreen('game');
            if (window.game) {
                window.game.startNewGame();
            }
        });

        this.elements.levelSelectBtn.addEventListener('click', () => {
            this.showScreen('levelSelect');
            if (window.game && window.game.levelManager) {
                this.updateLevelGrid(window.game.levelManager.getAllLevels());
            }
        });

        this.elements.settingsBtn.addEventListener('click', () => {
            this.showSettings();
        });

        // 游戏UI按钮
        this.elements.restartBtn.addEventListener('click', () => {
            if (window.game) {
                window.game.restartLevel();
            }
        });

        this.elements.pauseBtn.addEventListener('click', () => {
            if (window.game) {
                window.game.togglePause();
            }
        });

        // 关卡选择按钮
        this.elements.backBtn.addEventListener('click', () => {
            this.showScreen('mainMenu');
        });

        // 游戏结束按钮
        this.elements.retryBtn.addEventListener('click', () => {
            if (window.game) {
                window.game.restartLevel();
                this.showScreen('game');
            }
        });

        this.elements.nextLevelBtn.addEventListener('click', () => {
            if (window.game) {
                window.game.nextLevel();
                this.showScreen('game');
            }
        });

        this.elements.menuBtn.addEventListener('click', () => {
            this.showScreen('mainMenu');
            if (window.game) {
                window.game.stopGame();
            }
        });

        // 键盘快捷键
        document.addEventListener('keydown', (event) => {
            switch (event.code) {
                case 'Escape':
                    if (this.currentScreen === 'game') {
                        this.showScreen('mainMenu');
                    } else {
                        this.showScreen('game');
                    }
                    break;
                case 'Space':
                    if (this.currentScreen === 'game' && window.game) {
                        window.game.togglePause();
                    }
                    break;
                case 'KeyR':
                    if (this.currentScreen === 'game' && window.game) {
                        window.game.restartLevel();
                    }
                    break;
            }
        });
    }

    /**
     * 显示指定屏幕
     * @param {string} screenName - 屏幕名称
     */
    showScreen(screenName) {
        if (this.isTransitioning) {
            return;
        }

        // 隐藏所有屏幕
        this.hideAllScreens();

        // 显示指定屏幕
        switch (screenName) {
            case 'mainMenu':
                this.elements.mainMenu.classList.remove('hidden');
                this.elements.gameUI.classList.add('hidden');
                break;
            case 'levelSelect':
                this.elements.levelSelect.classList.remove('hidden');
                this.elements.gameUI.classList.add('hidden');
                break;
            case 'game':
                this.elements.mainMenu.classList.add('hidden');
                this.elements.levelSelect.classList.add('hidden');
                this.elements.gameOver.classList.add('hidden');
                this.elements.gameUI.classList.remove('hidden');
                break;
            case 'gameOver':
                this.elements.gameOver.classList.remove('hidden');
                break;
        }

        this.currentScreen = screenName;
    }

    /**
     * 隐藏所有屏幕
     */
    hideAllScreens() {
        this.elements.mainMenu.classList.add('hidden');
        this.elements.levelSelect.classList.add('hidden');
        this.elements.gameOver.classList.add('hidden');
        this.elements.gameUI.classList.add('hidden');
    }

    /**
     * 更新分数显示
     * @param {number} score - 分数
     */
    updateScore(score) {
        this.elements.scoreValue.textContent = score.toLocaleString();
    }

    /**
     * 更新小鸟数量显示
     * @param {number} birdCount - 小鸟数量
     */
    updateBirdCount(birdCount) {
        this.elements.birdsValue.textContent = birdCount;
    }

    /**
     * 更新关卡显示
     * @param {number} level - 关卡号
     */
    updateLevel(level) {
        this.elements.levelValue.textContent = level;
    }

    /**
     * 更新关卡网格
     * @param {Array} levels - 关卡数组
     */
    updateLevelGrid(levels) {
        const levelGrid = this.elements.levelGrid;
        levelGrid.innerHTML = '';

        levels.forEach((level, index) => {
            const levelButton = document.createElement('button');
            levelButton.className = 'level-button';
            levelButton.textContent = level.id;

            if (!level.isUnlocked) {
                levelButton.classList.add('locked');
                levelButton.disabled = true;
                levelButton.title = '未解锁';
            } else {
                levelButton.addEventListener('click', () => {
                    this.showScreen('game');
                    if (window.game) {
                        window.game.startLevel(level.id);
                    }
                });

                // 显示星数
                if (level.stars > 0) {
                    const stars = document.createElement('div');
                    stars.className = 'level-stars';
                    stars.textContent = '★'.repeat(level.stars);
                    levelButton.appendChild(stars);
                }

                levelButton.title = `${level.name}\n分数: ${level.highScore}\n星数: ${level.stars}`;
            }

            levelGrid.appendChild(levelButton);
        });
    }

    /**
     * 显示游戏结束界面
     * @param {Object} result - 游戏结果
     */
    showGameOver(result) {
        const { isVictory, score, stars, levelName } = result;

        // 设置标题
        this.elements.gameOverTitle.textContent = isVictory ? '关卡完成！' : '游戏失败';

        // 设置分数
        this.elements.finalScoreValue.textContent = score.toLocaleString();

        // 设置星数
        this.elements.stars.innerHTML = '';
        for (let i = 0; i < 3; i++) {
            const star = document.createElement('span');
            star.textContent = i < stars ? '★' : '☆';
            star.style.color = i < stars ? '#FFD700' : '#CCCCCC';
            star.style.fontSize = '24px';
            this.elements.stars.appendChild(star);
        }

        // 显示/隐藏下一关按钮
        this.elements.nextLevelBtn.style.display = isVictory ? 'inline-block' : 'none';

        // 显示游戏结束界面
        this.showScreen('gameOver');
    }

    /**
     * 显示设置界面
     */
    showSettings() {
        // 创建设置对话框
        const settingsDialog = document.createElement('div');
        settingsDialog.className = 'settings-dialog';
        settingsDialog.innerHTML = `
            <div class="settings-content">
                <h2>设置</h2>
                <div class="setting-item">
                    <label>音效音量:</label>
                    <input type="range" id="soundVolume" min="0" max="100" value="70">
                    <span id="soundVolumeValue">70%</span>
                </div>
                <div class="setting-item">
                    <label>音乐音量:</label>
                    <input type="range" id="musicVolume" min="0" max="100" value="50">
                    <span id="musicVolumeValue">50%</span>
                </div>
                <div class="setting-item">
                    <label>
                        <input type="checkbox" id="muteToggle"> 静音
                    </label>
                </div>
                <div class="setting-buttons">
                    <button id="saveSettings">保存</button>
                    <button id="cancelSettings">取消</button>
                </div>
            </div>
        `;

        // 添加样式
        settingsDialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        const settingsContent = settingsDialog.querySelector('.settings-content');
        settingsContent.style.cssText = `
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            min-width: 300px;
        `;

        // 添加到页面
        document.body.appendChild(settingsDialog);

        // 绑定事件
        const soundVolume = settingsDialog.querySelector('#soundVolume');
        const musicVolume = settingsDialog.querySelector('#musicVolume');
        const muteToggle = settingsDialog.querySelector('#muteToggle');
        const soundVolumeValue = settingsDialog.querySelector('#soundVolumeValue');
        const musicVolumeValue = settingsDialog.querySelector('#musicVolumeValue');

        // 更新音量显示
        soundVolume.addEventListener('input', () => {
            soundVolumeValue.textContent = soundVolume.value + '%';
        });

        musicVolume.addEventListener('input', () => {
            musicVolumeValue.textContent = musicVolume.value + '%';
        });

        // 保存设置
        settingsDialog.querySelector('#saveSettings').addEventListener('click', () => {
            if (window.game && window.game.audioManager) {
                window.game.audioManager.setSoundVolume(soundVolume.value / 100);
                window.game.audioManager.setMusicVolume(musicVolume.value / 100);
                window.game.audioManager.setMuted(muteToggle.checked);
            }
            document.body.removeChild(settingsDialog);
        });

        // 取消设置
        settingsDialog.querySelector('#cancelSettings').addEventListener('click', () => {
            document.body.removeChild(settingsDialog);
        });

        // 点击背景关闭
        settingsDialog.addEventListener('click', (event) => {
            if (event.target === settingsDialog) {
                document.body.removeChild(settingsDialog);
            }
        });
    }

    /**
     * 显示暂停界面
     */
    showPauseMenu() {
        const pauseDialog = document.createElement('div');
        pauseDialog.className = 'pause-dialog';
        pauseDialog.innerHTML = `
            <div class="pause-content">
                <h2>游戏暂停</h2>
                <div class="pause-buttons">
                    <button id="resumeBtn">继续游戏</button>
                    <button id="restartBtn">重新开始</button>
                    <button id="mainMenuBtn">主菜单</button>
                </div>
            </div>
        `;

        pauseDialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        const pauseContent = pauseDialog.querySelector('.pause-content');
        pauseContent.style.cssText = `
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            text-align: center;
        `;

        document.body.appendChild(pauseDialog);

        // 绑定事件
        pauseDialog.querySelector('#resumeBtn').addEventListener('click', () => {
            if (window.game) {
                window.game.resume();
            }
            document.body.removeChild(pauseDialog);
        });

        pauseDialog.querySelector('#restartBtn').addEventListener('click', () => {
            if (window.game) {
                window.game.restartLevel();
            }
            document.body.removeChild(pauseDialog);
        });

        pauseDialog.querySelector('#mainMenuBtn').addEventListener('click', () => {
            this.showScreen('mainMenu');
            if (window.game) {
                window.game.stopGame();
            }
            document.body.removeChild(pauseDialog);
        });
    }

    /**
     * 显示加载界面
     * @param {number} progress - 加载进度 (0-100)
     */
    showLoading(progress = 0) {
        let loadingDialog = document.querySelector('.loading-dialog');
        
        if (!loadingDialog) {
            loadingDialog = document.createElement('div');
            loadingDialog.className = 'loading-dialog';
            loadingDialog.innerHTML = `
                <div class="loading-content">
                    <h2>加载中...</h2>
                    <div class="progress-bar">
                        <div class="progress-fill"></div>
                    </div>
                    <div class="progress-text">0%</div>
                </div>
            `;

            loadingDialog.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.9);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 2000;
            `;

            const loadingContent = loadingDialog.querySelector('.loading-content');
            loadingContent.style.cssText = `
                background: white;
                padding: 30px;
                border-radius: 15px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                text-align: center;
                min-width: 300px;
            `;

            const progressBar = loadingDialog.querySelector('.progress-bar');
            progressBar.style.cssText = `
                width: 100%;
                height: 20px;
                background: #f0f0f0;
                border-radius: 10px;
                overflow: hidden;
                margin: 20px 0;
            `;

            const progressFill = loadingDialog.querySelector('.progress-fill');
            progressFill.style.cssText = `
                height: 100%;
                background: linear-gradient(90deg, #4CAF50, #45a049);
                width: 0%;
                transition: width 0.3s ease;
            `;

            document.body.appendChild(loadingDialog);
        }

        // 更新进度
        const progressFill = loadingDialog.querySelector('.progress-fill');
        const progressText = loadingDialog.querySelector('.progress-text');
        
        progressFill.style.width = progress + '%';
        progressText.textContent = Math.round(progress) + '%';

        // 完成加载
        if (progress >= 100) {
            setTimeout(() => {
                if (document.body.contains(loadingDialog)) {
                    document.body.removeChild(loadingDialog);
                }
            }, 500);
        }
    }

    /**
     * 隐藏加载界面
     */
    hideLoading() {
        const loadingDialog = document.querySelector('.loading-dialog');
        if (loadingDialog) {
            document.body.removeChild(loadingDialog);
        }
    }

    /**
     * 显示提示消息
     * @param {string} message - 消息内容
     * @param {number} duration - 显示时长（毫秒）
     */
    showMessage(message, duration = 3000) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'game-message';
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 18px;
            z-index: 3000;
            animation: fadeIn 0.3s ease;
        `;

        document.body.appendChild(messageDiv);

        // 自动移除
        setTimeout(() => {
            if (document.body.contains(messageDiv)) {
                messageDiv.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => {
                    document.body.removeChild(messageDiv);
                }, 300);
            }
        }, duration);
    }

    /**
     * 获取当前屏幕
     * @returns {string} 当前屏幕名称
     */
    getCurrentScreen() {
        return this.currentScreen;
    }

    /**
     * 检查是否在游戏中
     * @returns {boolean} 是否在游戏中
     */
    isInGame() {
        return this.currentScreen === 'game';
    }

    /**
     * 销毁UI管理器
     */
    destroy() {
        // 移除所有事件监听器
        // 注意：这里只是示例，实际实现中需要保存所有绑定的函数引用
        
        // 清理动态创建的元素
        const dialogs = document.querySelectorAll('.settings-dialog, .pause-dialog, .loading-dialog, .game-message');
        dialogs.forEach(dialog => {
            if (document.body.contains(dialog)) {
                document.body.removeChild(dialog);
            }
        });
    }
}