/**
 * 游戏主类
 * 负责管理整个游戏的运行
 */
class Game {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.lastTime = 0;
        this.fps = 0;
        this.frameCount = 0;
        this.fpsUpdateTime = 0;
        
        // 游戏状态
        this.gameState = 'menu'; // menu, playing, paused, gameOver
        this.isRunning = false;
        this.isPaused = false;
        
        // 游戏对象
        this.physicsEngine = null;
        this.levelManager = null;
        this.audioManager = null;
        this.particleSystem = null;
        this.inputManager = null;
        this.uiManager = null;
        
        // 当前关卡相关
        this.currentLevel = null;
        this.birds = [];
        this.pigs = [];
        this.obstacles = [];
        this.slingshot = null;
        
        // 游戏数据
        this.score = 0;
        this.birdsUsed = 0;
        this.timeUsed = 0;
        this.levelStartTime = 0;
        this.availableBirds = [];
        this.currentBirdIndex = 0;
        
        // 摄像机
        this.camera = {
            position: Vector2D.zero(),
            zoom: 1.0,
            target: null,
            followSpeed: 0.1
        };
        
        // 初始化游戏
        this.initialize();
    }

    /**
     * 初始化游戏
     */
    async initialize() {
        try {
            // 显示加载界面
            this.uiManager = new UIManager();
            this.uiManager.showLoading(10);
            
            // 获取Canvas
            this.canvas = document.getElementById('gameCanvas');
            this.ctx = this.canvas.getContext('2d');
            
            // 设置Canvas尺寸
            this.resizeCanvas();
            window.addEventListener('resize', () => this.resizeCanvas());
            
            this.uiManager.showLoading(20);
            
            // 初始化各个系统
            this.physicsEngine = new PhysicsEngine(500);
            this.levelManager = new LevelManager();
            this.audioManager = new AudioManager();
            this.particleSystem = new ParticleSystem();
            this.inputManager = new InputManager();
            
            this.uiManager.showLoading(40);
            
            // 绑定输入事件
            this.bindInputEvents();
            
            this.uiManager.showLoading(60);
            
            // 初始化弹弓
            this.slingshot = new Slingshot(new Vector2D(200, 400));
            
            this.uiManager.showLoading(80);
            
            // 设置全局引用
            window.game = this;
            
            this.uiManager.showLoading(100);
            
            // 开始游戏循环
            this.startGameLoop();
            
            // 播放主菜单音乐
            this.audioManager.playMenuTheme();
            
        } catch (error) {
            console.error('游戏初始化失败:', error);
            this.uiManager.showMessage('游戏初始化失败！', 5000);
        }
    }

    /**
     * 调整Canvas尺寸
     */
    resizeCanvas() {
        const container = document.getElementById('gameContainer');
        const aspectRatio = 16 / 9;
        
        let width = container.clientWidth;
        let height = width / aspectRatio;
        
        if (height > container.clientHeight) {
            height = container.clientHeight;
            width = height * aspectRatio;
        }
        
        this.canvas.width = 1200;
        this.canvas.height = 600;
        
        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';
    }

    /**
     * 绑定输入事件
     */
    bindInputEvents() {
        // 鼠标事件
        this.inputManager.addEventListener('mouseDown', (data) => {
            this.handleMouseDown(data);
        });
        
        this.inputManager.addEventListener('mouseUp', (data) => {
            this.handleMouseUp(data);
        });
        
        this.inputManager.addEventListener('mouseMove', (data) => {
            this.handleMouseMove(data);
        });
        
        this.inputManager.addEventListener('mouseDrag', (data) => {
            this.handleMouseDrag(data);
        });
        
        // 键盘事件
        this.inputManager.addEventListener('keyDown', (data) => {
            this.handleKeyDown(data);
        });
    }

    /**
     * 开始游戏循环
     */
    startGameLoop() {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.gameLoop();
    }

    /**
     * 游戏主循环
     */
    gameLoop() {
        if (!this.isRunning) {
            return;
        }
        
        const currentTime = performance.now();
        const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1); // 限制最大时间步长
        this.lastTime = currentTime;
        
        // 更新FPS
        this.updateFPS(currentTime);
        
        // 更新游戏
        this.update(deltaTime);
        
        // 渲染游戏
        this.render();
        
        // 继续循环
        requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * 更新FPS
     * @param {number} currentTime - 当前时间
     */
    updateFPS(currentTime) {
        this.frameCount++;
        
        if (currentTime - this.fpsUpdateTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsUpdateTime = currentTime;
        }
    }

    /**
     * 更新游戏
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime) {
        if (this.gameState !== 'playing' || this.isPaused) {
            return;
        }
        
        // 更新游戏时间
        if (this.levelStartTime > 0) {
            this.timeUsed = (performance.now() - this.levelStartTime) / 1000;
        }
        
        // 更新物理引擎
        this.physicsEngine.update(deltaTime);
        
        // 更新粒子系统
        this.particleSystem.update(deltaTime);
        
        // 更新弹弓
        this.slingshot.update(deltaTime);
        
        // 更新游戏对象
        this.updateGameObjects(deltaTime);
        
        // 更新摄像机
        this.updateCamera();
        
        // 检查关卡完成条件
        this.checkLevelCompletion();
        
        // 清理已销毁的对象
        this.cleanupDestroyedObjects();
    }

    /**
     * 更新游戏对象
     * @param {number} deltaTime - 时间增量
     */
    updateGameObjects(deltaTime) {
        // 更新小鸟
        for (let i = this.birds.length - 1; i >= 0; i--) {
            const bird = this.birds[i];
            bird.update(deltaTime);
            
            if (bird.markedForDestruction) {
                this.removeBird(bird);
            }
        }
        
        // 更新猪
        for (let i = this.pigs.length - 1; i >= 0; i--) {
            const pig = this.pigs[i];
            pig.update(deltaTime);
            
            if (pig.markedForDestruction) {
                this.removePig(pig);
            }
        }
        
        // 更新障碍物
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            obstacle.update(deltaTime);
            
            if (obstacle.markedForDestruction) {
                this.removeObstacle(obstacle);
            }
        }
    }

    /**
     * 更新摄像机
     */
    updateCamera() {
        if (this.camera.target) {
            const targetPos = this.camera.target.clone();
            const currentPos = this.camera.position;
            
            // 平滑跟随
            this.camera.position.x = currentPos.x + (targetPos.x - currentPos.x) * this.camera.followSpeed;
            this.camera.position.y = currentPos.y + (targetPos.y - currentPos.y) * this.camera.followSpeed;
        }
    }

    /**
     * 渲染游戏
     */
    render() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 保存上下文状态
        this.ctx.save();
        
        // 应用摄像机变换
        this.ctx.translate(
            this.canvas.width / 2 - this.camera.position.x,
            this.canvas.height / 2 - this.camera.position.y
        );
        this.ctx.scale(this.camera.zoom, this.camera.zoom);
        
        // 渲染背景
        this.renderBackground();
        
        // 渲染地面
        this.renderGround();
        
        // 渲染游戏对象
        this.renderGameObjects();
        
        // 渲染弹弓
        this.slingshot.render(this.ctx);
        
        // 渲染粒子系统
        this.particleSystem.render(this.ctx);
        
        // 渲染调试信息
        if (this.inputManager.isKeyPressed('KeyD')) {
            this.renderDebugInfo();
        }
        
        // 恢复上下文状态
        this.ctx.restore();
        
        // 渲染UI
        this.renderUI();
    }

    /**
     * 渲染背景
     */
    renderBackground() {
        if (!this.currentLevel) {
            this.ctx.fillStyle = '#87CEEB';
            this.ctx.fillRect(-1000, -1000, 3000, 2000);
            return;
        }
        
        switch (this.currentLevel.background) {
            case 'sky':
                // 渐变天空背景
                const gradient = this.ctx.createLinearGradient(0, 0, 0, 600);
                gradient.addColorStop(0, '#87CEEB');
                gradient.addColorStop(1, '#98FB98');
                this.ctx.fillStyle = gradient;
                break;
            case 'night':
                // 夜空背景
                const nightGradient = this.ctx.createLinearGradient(0, 0, 0, 600);
                nightGradient.addColorStop(0, '#191970');
                nightGradient.addColorStop(1, '#483D8B');
                this.ctx.fillStyle = nightGradient;
                break;
            default:
                this.ctx.fillStyle = '#87CEEB';
        }
        
        this.ctx.fillRect(-1000, -1000, 3000, 2000);
        
        // 渲染云朵
        this.renderClouds();
    }

    /**
     * 渲染云朵
     */
    renderClouds() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        
        // 简单的云朵形状
        const clouds = [
            { x: 200, y: 100, size: 60 },
            { x: 600, y: 150, size: 80 },
            { x: 1000, y: 120, size: 70 }
        ];
        
        clouds.forEach(cloud => {
            this.ctx.beginPath();
            this.ctx.arc(cloud.x, cloud.y, cloud.size, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.size * 0.8, cloud.y, cloud.size * 0.7, 0, Math.PI * 2);
            this.ctx.arc(cloud.x - cloud.size * 0.8, cloud.y, cloud.size * 0.7, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    /**
     * 渲染地面
     */
    renderGround() {
        if (!this.currentLevel || !this.currentLevel.ground) {
            return;
        }
        
        const ground = this.currentLevel.ground;
        const groundY = ground.y;
        const groundHeight = ground.height;
        
        // 泥土
        this.ctx.fillStyle = '#8B7355';
        this.ctx.fillRect(-1000, groundY, 3000, groundHeight);
        
        // 草地
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(-1000, groundY, 3000, 10);
    }

    /**
     * 渲染游戏对象
     */
    renderGameObjects() {
        // 渲染障碍物
        this.obstacles.forEach(obstacle => obstacle.render(this.ctx));
        
        // 渲染猪
        this.pigs.forEach(pig => pig.render(this.ctx));
        
        // 渲染小鸟
        this.birds.forEach(bird => bird.render(this.ctx));
    }

    /**
     * 渲染UI
     */
    renderUI() {
        // UI由UIManager管理，这里只处理游戏内UI更新
        if (this.gameState === 'playing') {
            this.uiManager.updateScore(this.score);
            this.uiManager.updateBirdCount(this.availableBirds.length);
            this.uiManager.updateLevel(this.currentLevel ? this.currentLevel.id : 1);
        }
    }

    /**
     * 渲染调试信息
     */
    renderDebugInfo() {
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '14px monospace';
        this.ctx.textAlign = 'left';
        
        const debugInfo = [
            `FPS: ${this.fps}`,
            `小鸟: ${this.birds.length}`,
            `猪: ${this.pigs.length}`,
            `障碍物: ${this.obstacles.length}`,
            `粒子: ${this.particleSystem.getParticleCount()}`,
            `分数: ${this.score}`,
            `时间: ${this.timeUsed.toFixed(1)}s`
        ];
        
        let y = 10;
        debugInfo.forEach(info => {
            this.ctx.fillText(info, 10, y);
            y += 20;
        });
    }

    /**
     * 开始新游戏
     */
    startNewGame() {
        this.gameState = 'playing';
        this.startLevel(1);
    }

    /**
     * 开始指定关卡
     * @param {number} levelId - 关卡ID
     */
    startLevel(levelId) {
        if (!this.levelManager.startLevel(levelId)) {
            console.error(`无法开始关卡 ${levelId}`);
            return;
        }
        
        this.currentLevel = this.levelManager.getCurrentLevel();
        this.score = 0;
        this.birdsUsed = 0;
        this.timeUsed = 0;
        this.levelStartTime = performance.now();
        this.gameState = 'playing';
        
        // 创建关卡对象
        this.createLevelObjects();
        
        // 设置摄像机
        this.camera.position = new Vector2D(400, 300);
        
        // 播放关卡音乐
        this.audioManager.playLevelTheme();
    }

    /**
     * 创建关卡对象
     */
    createLevelObjects() {
        this.clearGameObjects();
        
        const objects = this.currentLevel.createGameObjects();
        
        // 创建小鸟
        this.birds = objects.birds;
        this.availableBirds = [...this.birds];
        this.currentBirdIndex = 0;
        
        // 将小鸟添加到物理引擎
        this.birds.forEach(bird => {
            this.physicsEngine.addRigidBody(bird.rigidBody);
            this.physicsEngine.addCollider(bird.collider);
        });
        
        // 创建猪
        this.pigs = objects.pigs;
        this.pigs.forEach(pig => {
            this.physicsEngine.addRigidBody(pig.rigidBody);
            this.physicsEngine.addCollider(pig.collider);
        });
        
        // 创建障碍物
        this.obstacles = objects.obstacles;
        this.obstacles.forEach(obstacle => {
            this.physicsEngine.addRigidBody(obstacle.rigidBody);
            this.physicsEngine.addCollider(obstacle.collider);
        });
        
        // 设置第一只小鸟到弹弓
        this.loadNextBird();
    }

    /**
     * 加载下一只小鸟
     */
    loadNextBird() {
        if (this.availableBirds.length > 0) {
            const nextBird = this.availableBirds.shift();
            this.slingshot.setBird(nextBird);
            this.currentBirdIndex++;
            
            // 设置摄像机跟随小鸟
            this.camera.target = this.slingshot.position;
        }
    }

    /**
     * 清理游戏对象
     */
    clearGameObjects() {
        // 清理物理引擎
        this.physicsEngine.clear();
        
        // 清理粒子系统
        this.particleSystem.clear();
        
        // 清空数组
        this.birds = [];
        this.pigs = [];
        this.obstacles = [];
        this.availableBirds = [];
        
        // 重置弹弓
        this.slingshot.setBird(null);
    }

    /**
     * 移除小鸟
     * @param {Bird} bird - 要移除的小鸟
     */
    removeBird(bird) {
        const index = this.birds.indexOf(bird);
        if (index > -1) {
            this.birds.splice(index, 1);
            this.physicsEngine.removeRigidBody(bird.rigidBody);
            this.physicsEngine.removeCollider(bird.collider);
            
            // 如果是当前弹弓上的小鸟，加载下一只
            if (this.slingshot.currentBird === bird) {
                this.loadNextBird();
            }
        }
    }

    /**
     * 移除猪
     * @param {Pig} pig - 要移除的猪
     */
    removePig(pig) {
        const index = this.pigs.indexOf(pig);
        if (index > -1) {
            this.pigs.splice(index, 1);
            this.physicsEngine.removeRigidBody(pig.rigidBody);
            this.physicsEngine.removeCollider(pig.collider);
        }
    }

    /**
     * 移除障碍物
     * @param {Obstacle} obstacle - 要移除的障碍物
     */
    removeObstacle(obstacle) {
        const index = this.obstacles.indexOf(obstacle);
        if (index > -1) {
            this.obstacles.splice(index, 1);
            this.physicsEngine.removeRigidBody(obstacle.rigidBody);
            this.physicsEngine.removeCollider(obstacle.collider);
        }
    }

    /**
     * 清理已销毁的对象
     */
    cleanupDestroyedObjects() {
        // 清理小鸟
        for (let i = this.birds.length - 1; i >= 0; i--) {
            if (this.birds[i].markedForDestruction) {
                this.removeBird(this.birds[i]);
            }
        }
        
        // 清理猪
        for (let i = this.pigs.length - 1; i >= 0; i--) {
            if (this.pigs[i].markedForDestruction) {
                this.removePig(this.pigs[i]);
            }
        }
        
        // 清理障碍物
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            if (this.obstacles[i].markedForDestruction) {
                this.removeObstacle(this.obstacles[i]);
            }
        }
    }

    /**
     * 检查关卡完成条件
     */
    checkLevelCompletion() {
        if (this.gameState !== 'playing') {
            return;
        }
        
        // 检查是否所有猪都被消灭
        const alivePigs = this.pigs.filter(pig => !pig.isDead);
        
        if (alivePigs.length === 0) {
            // 关卡完成
            this.levelComplete(true);
        } else if (this.availableBirds.length === 0) {
            // 检查是否还有飞行中的小鸟
            const flyingBirds = this.birds.filter(bird => bird.isLaunched && !bird.markedForDestruction);
            
            if (flyingBirds.length === 0) {
                // 没有可用的小鸟了，关卡失败
                this.levelComplete(false);
            }
        }
    }

    /**
     * 关卡完成
     * @param {boolean} isVictory - 是否胜利
     */
    levelComplete(isVictory) {
        this.gameState = 'gameOver';
        
        const gameState = {
            score: this.score,
            birdsUsed: this.birdsUsed,
            timeUsed: this.timeUsed,
            pigs: this.pigs
        };
        
        const completion = this.levelManager.completeLevel(gameState);
        
        // 播放完成音效
        if (isVictory) {
            this.audioManager.playLevelComplete();
        } else {
            this.audioManager.playGameOver();
        }
        
        // 显示结果界面
        this.uiManager.showGameOver({
            isVictory: isVictory,
            score: this.score,
            stars: completion.stars || 0,
            levelName: this.currentLevel.name
        });
    }

    /**
     * 处理鼠标按下
     * @param {Object} data - 鼠标数据
     */
    handleMouseDown(data) {
        if (this.gameState !== 'playing' || this.isPaused) {
            return;
        }
        
        const worldPos = this.inputManager.mouseToWorld(this.canvas);
        
        // 检查是否点击弹弓
        if (this.slingshot.hasBirdReady() && 
            worldPos.distanceTo(this.slingshot.position) < 100) {
            this.slingshot.startPull(worldPos);
        }
    }

    /**
     * 处理鼠标释放
     * @param {Object} data - 鼠标数据
     */
    handleMouseUp(data) {
        if (this.gameState !== 'playing' || this.isPaused) {
            return;
        }
        
        if (this.slingshot.isPulling) {
            const velocity = this.slingshot.endPull();
            
            if (velocity) {
                this.birdsUsed++;
                this.audioManager.playSlingshotRelease();
                
                // 设置摄像机跟随发射的小鸟
                if (this.slingshot.currentBird) {
                    this.camera.target = this.slingshot.currentBird.position;
                }
            }
        }
    }

    /**
     * 处理鼠标移动
     * @param {Object} data - 鼠标数据
     */
    handleMouseMove(data) {
        if (this.gameState !== 'playing' || this.isPaused) {
            return;
        }
        
        const worldPos = this.inputManager.mouseToWorld(this.canvas);
        
        if (this.slingshot.isPulling) {
            this.slingshot.updatePull(worldPos);
        }
    }

    /**
     * 处理鼠标拖拽
     * @param {Object} data - 拖拽数据
     */
    handleMouseDrag(data) {
        if (this.gameState !== 'playing' || this.isPaused) {
            return;
        }
        
        const worldPos = this.inputManager.mouseToWorld(this.canvas);
        
        if (this.slingshot.isPulling) {
            this.slingshot.updatePull(worldPos);
        }
    }

    /**
     * 处理键盘按下
     * @param {Object} data - 键盘数据
     */
    handleKeyDown(data) {
        switch (data.code) {
            case 'Space':
                if (this.slingshot.currentBird && this.slingshot.currentBird.isLaunched) {
                    this.slingshot.currentBird.useSpecialAbility();
                }
                break;
        }
    }

    /**
     * 暂停/继续游戏
     */
    togglePause() {
        if (this.gameState === 'playing') {
            this.isPaused = true;
            this.gameState = 'paused';
            this.uiManager.showPauseMenu();
            this.audioManager.pauseMusic();
        } else if (this.gameState === 'paused') {
            this.isPaused = false;
            this.gameState = 'playing';
            this.audioManager.resumeMusic();
        }
    }

    /**
     * 重新开始当前关卡
     */
    restartLevel() {
        if (this.currentLevel) {
            this.startLevel(this.currentLevel.id);
        }
    }

    /**
     * 下一关
     */
    nextLevel() {
        if (this.levelManager.hasNextLevel()) {
            this.levelManager.startNextLevel();
            this.currentLevel = this.levelManager.getCurrentLevel();
            this.createLevelObjects();
            this.gameState = 'playing';
        }
    }

    /**
     * 停止游戏
     */
    stopGame() {
        this.gameState = 'menu';
        this.isPaused = false;
        this.clearGameObjects();
        this.audioManager.stopMusic();
        this.audioManager.playMenuTheme();
    }

    /**
     * 添加分数
     * @param {number} points - 分数
     */
    addScore(points) {
        this.score += points;
        
        // 创建得分特效
        this.particleSystem.createStars(
            this.camera.position,
            Math.min(points / 1000, 5)
        );
    }

    /**
     * 创建分裂小鸟（蓝色小鸟特殊能力）
     * @param {Bird} originalBird - 原始小鸟
     */
    createSplitBirds(originalBird) {
        const positions = [
            new Vector2D(-20, -20),
            new Vector2D(20, -20)
        ];
        
        positions.forEach((offset, index) => {
            const newBird = new Bird(
                originalBird.position.add(offset),
                'blue'
            );
            
            const newVelocity = originalBird.rigidBody.velocity.add(
                new Vector2D(offset.x * 2, offset.y)
            );
            
            newBird.launch(newVelocity);
            newBird.specialAbilityUsed = true;
            
            this.addGameObject(newBird);
            this.birds.push(newBird);
        });
    }

    /**
     * 创建爆炸效果（黑色小鸟特殊能力）
     * @param {Vector2D} position - 爆炸位置
     * @param {number} radius - 爆炸半径
     */
    createExplosion(position, radius) {
        this.particleSystem.createExplosion(position, 30, '#FF6B35', 12);
        this.audioManager.playExplosion();
        
        // 对周围物体造成伤害
        this.dealAreaDamage(position, radius, 50);
    }

    /**
     * 创建蛋炸弹（白色小鸟特殊能力）
     * @param {Vector2D} position - 蛋的位置
     */
    createEggBomb(position) {
        const egg = {
            position: position.clone(),
            velocity: Vector2D.down().multiply(200),
            damage: 30,
            radius: 15
        };
        
        // 简化处理，直接在蛋的位置创建爆炸
        setTimeout(() => {
            this.createExplosion(egg.position, 100);
        }, 500);
    }

    /**
     * 造成范围伤害
     * @param {Vector2D} center - 伤害中心
     * @param {number} radius - 伤害半径
     * @param {number} damage - 伤害值
     */
    dealAreaDamage(center, radius, damage) {
        // 对猪造成伤害
        this.pigs.forEach(pig => {
            const distance = pig.position.distanceTo(center);
            if (distance < radius) {
                const damageMultiplier = 1 - (distance / radius);
                pig.takeDamage(damage * damageMultiplier);
            }
        });
        
        // 对障碍物造成伤害
        this.obstacles.forEach(obstacle => {
            const distance = obstacle.position.distanceTo(center);
            if (distance < radius) {
                const damageMultiplier = 1 - (distance / radius);
                obstacle.takeDamage(damage * damageMultiplier);
            }
        });
    }

    /**
     * 添加游戏对象
     * @param {GameObject} gameObject - 游戏对象
     */
    addGameObject(gameObject) {
        if (gameObject.rigidBody) {
            this.physicsEngine.addRigidBody(gameObject.rigidBody);
        }
        if (gameObject.collider) {
            this.physicsEngine.addCollider(gameObject.collider);
        }
    }

    /**
     * 显示消息
     * @param {string} message - 消息内容
     * @param {number} duration - 显示时长
     */
    showMessage(message, duration = 3000) {
        this.uiManager.showMessage(message, duration);
    }
}